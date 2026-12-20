# @groton/authjs-default-signin

Transparently direct users to a default Auth.js provider

[![npm version](https://badge.fury.io/js/@groton%2Fauthjs-default-signin.svg)](https://npmjs.com/package/@groton/authjs-default-signin)
[![Module type: ESM](https://img.shields.io/badge/module%20type-esm-brightgreen)](https://nodejs.org/api/esm.html)

## Install

```bash
pnpm create next-app path/to/project
cd path/to/project
pnpm install next-auth@beta @groton/authjs-default-signin
```

## Use

### `app/path/to/endpoint/route.ts`

```ts
import { signIn } from '@/auth';
import { handlers } from '@groton/authjs-default-signin';

// replace <provider-id> with the desired default (e.g. 'google')
export const { GET } = handlers({ signIn, providerId: '<provider-id>' });
```

### `proxy.ts`

```ts
import { auth } from '@/auth';
import { proxy } from '@groton/authjs-default-signin';

// wrap the default-signin proxy in the auth session
export default auth(proxy('/path/to/endpoint'));
å;

// default matches for authenticated paths
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)']
};
```
