# Languages and sessions

## Languages

Built-in texts come in English and Spanish: pass `locale="es"` to a component, call `setLocale('es')` in a one-language app, or add more with `addMessages`. For your own texts:

```ts
import { createI18n, matchLocale, acceptedLocales } from '@sillarui/i18n';
const locale = matchLocale(['en', 'es'], 'en', ...acceptedLocales(request.headers.get('accept-language') ?? ''));
const { t } = createI18n({ en, es }, locale, 'en');
```

## Sessions

```ts
import { createSessions, sameOrigin } from '@sillarui/session';
const sessions = createSessions<{ userId: string }>({ secrets: [process.env.SESSION_SECRET!] });
const cookie = await sessions.create({ userId });        // Set-Cookie
const session = await sessions.read(request.headers.get('cookie'));
```

Data is signed, not encrypted: never put secrets in it. To end sessions early, pass `revoked`.
