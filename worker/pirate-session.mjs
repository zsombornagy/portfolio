const cookieName = '__Host-pirate-session';
const sessionSeconds = 30 * 60;
const encoder = new TextEncoder();

async function signingKey(secret) {
  return crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

function signedBytes(host, ticket) {
  return encoder.encode('pirate-session-v1/' + host + '/' + ticket);
}

async function hasSession(request, secret, host) {
  const cookie = (request.headers.get('Cookie') ?? '').split(';').map(value => value.trim())
    .find(value => value.startsWith(cookieName + '='));
  if (!cookie) return false;
  const value = cookie.slice(cookieName.length + 1);
  const match = /^(\d{10})\.([0-9a-f-]{36})\.([0-9a-f]{64})$/.exec(value);
  if (!match || Number(match[1]) <= Date.now() / 1000) return false;
  const signature = Uint8Array.from(match[3].match(/../g), byte => parseInt(byte, 16));
  return crypto.subtle.verify('HMAC', await signingKey(secret), signature, signedBytes(host, match[1] + '.' + match[2]));
}

async function issueSession(secret, host) {
  const ticket = Math.floor(Date.now() / 1000) + sessionSeconds + '.' + crypto.randomUUID();
  const signature = await crypto.subtle.sign('HMAC', await signingKey(secret), signedBytes(host, ticket));
  const hex = Array.from(new Uint8Array(signature), byte => byte.toString(16).padStart(2, '0')).join('');
  return cookieName + '=' + ticket + '.' + hex + '; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=' + sessionSeconds;
}

// Both unset keeps the existing anonymous chat available during widget setup.
// A partially configured widget must never silently permit inference.
export async function checkVisitor(request, env, token) {
  const sitekey = env.TURNSTILE_SITE_KEY;
  const secret = env.TURNSTILE_SECRET_KEY;
  if (!sitekey && !secret) return { verified: true };
  if (!sitekey || !secret) throw new Error('Incomplete Turnstile configuration');
  const host = new URL(request.url).hostname;
  if (await hasSession(request, secret, host)) return { verified: true };
  if (typeof token !== 'string' || !token || token.length > 2048) return { verified: false, sitekey };
  const form = new URLSearchParams({ secret, response: token });
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip) form.set('remoteip', ip);
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST', body: form, signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error('Turnstile unavailable');
  const result = await response.json();
  if (!result.success || result.hostname !== host || result.action !== 'pirate_chat') {
    return { verified: false, sitekey };
  }
  return { verified: true, cookie: await issueSession(secret, host) };
}
