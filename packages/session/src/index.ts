/*
 * Sesiones en una cookie firmada con HMAC-SHA-256, sobre WebCrypto: sirve en
 * cualquier servidor. Los datos van firmados, no cifrados: el navegador puede
 * leerlos, así que nunca deben llevar secretos.
 */
export interface SessionOptions {
  /** El primero firma; los demás solo verifican, para rotar sin cerrar sesiones. */
  secrets: string[];
  name?: string;
  /** Segundos de vida. */
  maxAge?: number;
  /** Solo para desarrollo sin HTTPS. */
  insecure?: boolean;
  /** Para cerrar sesiones antes de que caduquen. */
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
  // "__Host-" obliga al navegador a exigir Secure, Path=/ y ningún Domain.
  const name = options.name ?? (insecure ? 'session' : '__Host-session');
  if (!secrets.length || secrets.some((s) => s.length < 32)) throw new Error('Session secrets must have at least 32 characters');
  const attributes = `Path=/; HttpOnly; SameSite=Lax${insecure ? '' : '; Secure'}`;
  let keys: Promise<CryptoKey[]> | undefined;
  const keyring = () => (keys ??= Promise.all(secrets.map(importKey)));
  // El nombre entra en la firma: una cookie de otro uso no sirve aquí.
  const signed = (payload: string) => encoder.encode(`${name}.${payload}`);

  async function verify(payload: string, signature: string) {
    for (const key of await keyring()) if (await crypto.subtle.verify('HMAC', key, fromBase64(signature), signed(payload))) return true;
    return false;
  }

  return {
    /** Valor para Set-Cookie de una sesión nueva. */
    async create(data: T) {
      const payload = toBase64(encoder.encode(JSON.stringify({ id: crypto.randomUUID(), exp: Math.floor(Date.now() / 1000) + maxAge, data })));
      const signature = toBase64(new Uint8Array(await crypto.subtle.sign('HMAC', (await keyring())[0]!, signed(payload))));
      const cookie = `${name}=${payload}.${signature}; Max-Age=${maxAge}; ${attributes}`;
      // Los navegadores descartan en silencio las cookies mayores.
      if (cookie.length > 4096) throw new Error('Session data is too large for a cookie');
      return cookie;
    },

    /** Lee la cabecera Cookie. Devuelve null ante cualquier duda. */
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

    /** Valor para Set-Cookie que cierra la sesión en este navegador. */
    destroy: () => `${name}=; Max-Age=0; ${attributes}`,
  };
}

/** Defensa CSRF para peticiones que cambian algo: deben venir del mismo origen. */
export function sameOrigin(request: Request) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) return true;
  const origin = request.headers.get('origin');
  return origin !== null && origin === new URL(request.url).origin;
}
