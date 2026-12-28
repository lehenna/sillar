# @lehenna/session

Signed cookie sessions for any server.

```sh
npm install @lehenna/session
```

```ts
import { createSessions } from '@lehenna/session';

const sessions = createSessions<{ userId: string }>({ secrets: [process.env.SESSION_SECRET!] });
```

Data is signed, not encrypted: never put secrets in it.

Part of [Sillar](https://github.com/lehenna/sillar). MIT license.
