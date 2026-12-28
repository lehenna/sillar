# @lehenna/preferences

Theme, contrast, motion and sound preferences, readable on the server.

```sh
npm install @lehenna/preferences
```

```ts
import { parse, attributes } from '@lehenna/preferences';

const html = attributes(parse(request.headers.get('cookie')));
```

Part of [Sillar](https://github.com/lehenna/sillar). MIT license.
