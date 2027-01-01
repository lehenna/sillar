/*
 * Sessions in a cookie signed with HMAC-SHA-256, on top of WebCrypto: works on
 * any server. The data is signed, not encrypted: the browser can
 * read it, so it must never carry secrets.
 */
export interface SessionOptions {
  /** The first signs; the others only verify, to rotate without closing sessions. */
  secrets: string[];
  name?: string;
  /** Lifetime in seconds. */
  maxAge?: number;
  /** Only for development without HTTPS. */
  insecure?: boolean;
  /** To close sessions before they expire. */
  revoked?: (id: string) => boolean | Promise<boolean>;
}

export interface Session<T> {
  id: string;
  data: T;
  expiresAt: Date;
}

const encoder = new TextEncoder();
const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromBase64 = (text: string) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const importKey = (secret: string) => crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

export function createSessions<T>(options: SessionOptions) {
  const { secrets, maxAge = 60 * 60 * 24 * 7, insecure = false, revoked } = options;
  // "__Host-" forces the browser to require Secure, Path=/ and no Domain.
  const name = options.name ?? (insecure ? 'session' : '__Host-session');
  if (!secrets.length || secrets.some((s) => s.length < 32)) throw new Error('Session secrets must have at least 32 characters');
  const attributes = `Path=/; HttpOnly; SameSite=Lax${insecure ? '' : '; Secure'}`;
  let keys: Promise<CryptoKey[]> | undefined;
  const keyring = () => (keys ??= Promise.all(secrets.map(importKey)));
  // The name goes into the signature: a cookie for another use does not work here.
  const signed = (payload: string) => encoder.encode(`${name}.${payload}`);

  async function verify(payload: string, signature: string) {
    for (const key of await keyring()) if (await crypto.subtle.verify('HMAC', key, fromBase64(signature), signed(payload))) return true;
    return false;
  }

  return {
    /** Set-Cookie value for a new session. */
    async create(data: T) {
      const payload = toBase64(encoder.encode(JSON.stringify({ id: crypto.randomUUID(), exp: Math.floor(Date.now() / 1000) + maxAge, data })));
      const signature = toBase64(new Uint8Array(await crypto.subtle.sign('HMAC', (await keyring())[0]!, signed(payload))));
      const cookie = `${name}=${payload}.${signature}; Max-Age=${maxAge}; ${attributes}`;
      // Browsers silently discard larger cookies.
      if (cookie.length > 4096) throw new Error('Session data is too large for a cookie');
      return cookie;
    },

    /** Reads the Cookie header. Returns null on any doubt. */
    async read(cookieHeader: string | null | undefined): Promise<Session<T> | null> {
      const value = cookieHeader?.split(';').map((c) => c.trim()).find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1);
      const [payload, signature, extra] = value?.split('.') ?? [];
      if (!payload || !signature || extra !== undefined) return null;
      try {
        if (!(await verify(payload, signature))) return null;
        const { id, exp, data } = JSON.parse(new TextDecoder().decode(fromBase64(payload)));
        if (exp * 1000 <= Date.now() || (await revoked?.(id))) return null;
        return { id, data, expiresAt: new Date(exp * 1000) };
      } catch {
        return null;
      }
    },

    /** Set-Cookie value that closes the session in this browser. */
    destroy: () => `${name}=; Max-Age=0; ${attributes}`,
  };
}

/** CSRF defense for requests that change something: they must come from the same origin. */
export function sameOrigin(request: Request) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) return true;
  const origin = request.headers.get('origin');
  return origin !== null && origin === new URL(request.url).origin;
}
