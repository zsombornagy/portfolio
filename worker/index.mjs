import config from './pirate-config.json' with { type: 'json' };
import { conversationMessages, validConversation, validReply } from './pirate-conversation.mjs';
import { checkVisitor } from './pirate-session.mjs';
export { PirateBudget } from './pirate-budget.mjs';

const responseFormat = {
  type: 'json_schema',
  json_schema: {
    type: 'object',
    properties: {
      reply: { type: 'string' },
      suggestions: { type: 'array', items: { type: 'string' }, minItems: 3, maxItems: 3 },
    },
    required: ['reply', 'suggestions'],
  },
};

const bodyLimit = 32 * 1024;

function json(status, data, headers = {}) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

async function readBody(request) {
  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError();
  const decoder = new TextDecoder();
  let size = 0;
  let text = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > bodyLimit) {
      await reader.cancel();
      throw new RangeError();
    }
    text += decoder.decode(value, { stream: true });
  }
  return JSON.parse(text + decoder.decode());
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/pirate') return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return json(405, {}, { Allow: 'POST' });
    const origin = request.headers.get('Origin');
    if (origin !== url.origin) return json(403, {});
    if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json') {
      return json(415, {});
    }

    let body;
    try {
      body = await readBody(request);
    } catch (error) {
      return json(error instanceof RangeError ? 413 : 400, {});
    }
    if (!validConversation(body, config)) return json(400, {});

    // A verification token works once, so even a failed reply must carry the new session.
    let headers = {};
    try {
      const { success } = await env.PIRATE_LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || 'local' });
      if (!success) return json(429, {}, { 'Retry-After': '60' });
      const visitor = await checkVisitor(request, env, body.verification);
      if (!visitor.verified) return json(403, { code: 'verification_required', sitekey: visitor.sitekey });
      if (visitor.cookie) headers = { 'Set-Cookie': visitor.cookie };
      const meter = env.PIRATE_BUDGET.get(env.PIRATE_BUDGET.idFromName('all-visitors'));
      const reservation = await meter.fetch('https://budget/reserve?limit=' + config.daily_calls);
      if (reservation.status === 429) {
        const secondsUntilReset = 86400 - Math.floor(Date.now() / 1000) % 86400;
        return json(429, { code: 'daily_limit' }, { ...headers, 'Retry-After': String(secondsUntilReset) });
      }
      if (!reservation.ok) return json(503, {}, headers);
      const messages = conversationMessages(body, config);
      const result = await env.AI.run(config.model, { messages, max_tokens: config.max_tokens, response_format: responseFormat });
      let answer = result?.response;
      if (typeof answer === 'string') {
        try {
          const fenced = answer.trim().match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
          answer = JSON.parse(fenced ? fenced[1] : answer);
        } catch {
          const dialogue = answer.trim();
          if (/^[{`\[]/.test(dialogue)) return json(502, {}, headers);
          answer = { reply: dialogue };
        }
      }
      const reply = typeof answer?.reply === 'string' && answer.reply.trim();
      const labels = Array.isArray(answer?.suggestions) ? answer.suggestions : [];
      const suggestions = [...new Set(labels.filter(label => typeof label === 'string')
        .map(label => label.trim()).filter(label => label && label.length <= 100 && !/\bask me about\b/i.test(label)))].slice(0, 3);
      if (!validReply(reply)) return json(502, {}, headers);
      return json(200, { reply, suggestions }, headers);
    } catch {
      return json(503, {}, headers);
    }
  },
};
