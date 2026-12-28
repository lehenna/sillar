# @sillarui/preferences

Theme, contrast, motion and sound preferences, readable on the server.

```sh
npm install @sillarui/preferences
```

```ts
import { parse, attributes } from '@sillarui/preferences';

const html = attributes(parse(request.headers.get('cookie')));
```

Part of [Sillar UI](https://github.com/lehenna/sillarui). MIT license.
