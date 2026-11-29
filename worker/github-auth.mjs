import { Buffer } from 'node:buffer';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const GITHUB_LOGIN_PATH = '/auth/github';
export const GITHUB_CALLBACK_PATH = '/auth/github/callback';

const OWNER_GITHUB_ID = 122148247;
const LOGIN_COOKIE = '__Host-networklms-github-login';
const SESSION_COOKIE = '__Host-networklms-session';
const LOGIN_SECONDS = 10 * 60;
const SESSION_SECONDS = 7 * 24 * 60 * 60;
const GEMINI_ACCESS_SECONDS = 30 * 60;
const GEMINI_ACCESS_SCOPE = 'networklms-gemini';
const COOKIE_ATTRIBUTES = '; Path=/; Secure; HttpOnly; SameSite=Lax';

export class GitHubLoginError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function githubCredentials(env) {
  const clientId = env.GITHUB_CLIENT_ID?.trim();
  const clientSecret = env.GITHUB_CLIENT_SECRET?.trim();
  const missing = [];
  if (!clientId) missing.push('GITHUB_CLIENT_ID');
  if (!clientSecret) missing.push('GITHUB_CLIENT_SECRET');
  return { clientId, clientSecret, missing };
}

const unixTime = () => Math.floor(Date.now() / 1000);
const callbackUrl = (origin) => origin + GITHUB_CALLBACK_PATH;
const equals = (a, b) => timingSafeEqual(Buffer.from(a), Buffer.from(b));

function signature(name, parts, secret) {
  return createHmac('sha256', secret).update(name + ':' + parts.join('.')).digest('hex');
}

function issueCookie(name, fields, secret, lifetime) {
  const parts = [String(unixTime() + lifetime), ...fields];
  const value = [...parts, signature(name, parts, secret)].join('.');
  return name + '=' + value + '; Max-Age=' + lifetime + COOKIE_ATTRIBUTES;
}

function readCookie(request, name, count, secret) {
  const field = request.headers.get('Cookie')?.split(';').map((value) => value.trim())
    .find((value) => value.startsWith(name + '='));
  return readSignedValue(field?.slice(name.length + 1), name, count, secret);
}

function readSignedValue(raw, name, count, secret) {
  if (!raw || raw.length > 256) return null;
  const parts = raw.split('.');
  const mac = parts.pop();
  if (parts.length !== count + 1 || !/^\d{1,12}$/.test(parts[0]) || Number(parts[0]) <= unixTime()
    || !/^[0-9a-f]{64}$/.test(mac) || !equals(mac, signature(name, parts, secret))) return null;
  return parts.slice(1);
}

function redirect(location, cookies) {
  const headers = new Headers({
    Location: location, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer',
  });
  for (const cookie of cookies) headers.append('Set-Cookie', cookie);
  return new Response(null, { status: 303, headers });
}

export function hasGithubSession(request, credentials) {
  return readCookie(request, SESSION_COOKIE, 1, credentials.clientSecret)?.[0] === String(OWNER_GITHUB_ID);
}

export function issueGeminiAccess({ clientSecret }) {
  const expires = unixTime() + GEMINI_ACCESS_SECONDS;
  const parts = [String(expires), String(OWNER_GITHUB_ID)];
  return {
    token: [...parts, signature(GEMINI_ACCESS_SCOPE, parts, clientSecret)].join('.'),
    expiresAt: expires * 1000,
  };
}

export function hasGeminiAccess(request, { clientSecret }) {
  const authorization = request.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) return false;
  return readSignedValue(authorization.slice(7), GEMINI_ACCESS_SCOPE, 1, clientSecret)?.[0] === String(OWNER_GITHUB_ID);
}

export function beginGithubLogin(origin, { clientId, clientSecret }) {
  const state = randomBytes(32).toString('hex');
  const verifier = randomBytes(32).toString('base64url');
  const query = new URLSearchParams({
    client_id: clientId,
    redirect_uri: callbackUrl(origin),
    state,
    code_challenge: createHash('sha256').update(verifier).digest('base64url'),
    code_challenge_method: 'S256',
    scope: '',
  });
  return redirect('https://github.com/login/oauth/authorize?' + query, [
    issueCookie(LOGIN_COOKIE, [state, verifier], clientSecret, LOGIN_SECONDS),
  ]);
}

export async function completeGithubLogin(request, url, { clientId, clientSecret }) {
  const pending = readCookie(request, LOGIN_COOKIE, 2, clientSecret);
  const state = url.searchParams.get('state');
  const code = url.searchParams.get('code');
  if (!pending || !/^[0-9a-f]{64}$/.test(state ?? '') || !equals(state, pending[0]) || !code || code.length > 256) {
    throw new GitHubLoginError(401, 'GitHub 로그인을 완료하지 못했습니다. 다시 로그인해 주세요.');
  }

  const exchange = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: callbackUrl(url.origin),
      code_verifier: pending[1],
    }),
    redirect: 'manual',
    signal: AbortSignal.timeout(8000),
  });
  const token = exchange.ok && (await exchange.json()).access_token;
  if (typeof token !== 'string' || !token) throw new GitHubLoginError(401, 'GitHub 로그인 승인을 확인하지 못했습니다.');

  const profile = await fetch('https://api.github.com/user', {
    headers: {
      Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json',
      'User-Agent': 'NetworkLMS', 'X-GitHub-Api-Version': '2026-03-10',
    },
    redirect: 'manual',
    signal: AbortSignal.timeout(8000),
  });
  if (!profile.ok) throw new GitHubLoginError(502, 'GitHub 계정 정보를 확인하지 못했습니다.');
  if ((await profile.json()).id !== OWNER_GITHUB_ID) {
    throw new GitHubLoginError(403, 'HoRyun 계정으로 로그인해 주세요.');
  }

  return redirect('/save', [
    issueCookie(SESSION_COOKIE, [String(OWNER_GITHUB_ID)], clientSecret, SESSION_SECONDS),
    LOGIN_COOKIE + '=; Max-Age=0' + COOKIE_ATTRIBUTES,
  ]);
}
