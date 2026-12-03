import config from './pirate-config.json' with { type: 'json' };
import { checkVisitor } from './pirate-session.mjs';
export { PirateBudget } from './pirate-budget.mjs';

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

function validText(value, limit) {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= limit;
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
    const { pirate, greeting, message, history } = body ?? {};
    if (!config.pirates.includes(pirate) || !validText(message, 400) ||
        (greeting !== undefined && !config.greetings.includes(greeting)) ||
        !Array.isArray(history) || history.length > 4 ||
        !history.every(turn => validText(turn?.question, 400) && validText(turn?.reply, 1200))) {
      return json(400, {});
    }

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
      let instructions = config.instructions + '\nYour name is ' + pirate + '.';
      if (greeting) instructions += '\nYour opening line was: ' + greeting;
      const messages = [{ role: 'system', content: instructions }];
      for (const { question, reply } of history) {
        messages.push({ role: 'user', content: question }, { role: 'assistant', content: reply });
      }
      messages.push({ role: 'user', content: message.trim() });
      const result = await env.AI.run(config.model, { messages, max_tokens: config.max_tokens });
      const reply = result?.response?.trim();
      if (!validText(reply, 1200)) return json(502, {}, headers);
      return json(200, { reply }, headers);
    } catch {
      return json(503, {}, headers);
    }
  },
};
