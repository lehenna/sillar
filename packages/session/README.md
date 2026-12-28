# @sillarui/session

Signed cookie sessions for any server.

```sh
npm install @sillarui/session
```

```ts
import { createSessions } from '@sillarui/session';

const sessions = createSessions<{ userId: string }>({ secrets: [process.env.SESSION_SECRET!] });
```

Data is signed, not encrypted: never put secrets in it.

Part of [Sillar UI](https://github.com/lehenna/sillarui). MIT license.
