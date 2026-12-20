# @groton/authjs-firestore-adapter

A non-Firebase Firestore adapter for Auth.js with atomic operations

[![npm version](https://badge.fury.io/js/@groton%2Fauthjs-firestore-adapater.svg)](https://npmjs.com/package/@groton/authjs-firestore-adapter)
[![Module type: ESM](https://img.shields.io/badge/module%20type-esm-brightgreen)](https://nodejs.org/api/esm.html)

## Install

```sh
npm install @groton/authjs-firestore-adapter
```

## Use

### `auth.ts`

```ts
import { FirestoreAdapter } from '@groton/authjs-firestore-adapter';
import Google from 'next-auth/providers/google';

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [Google],
  adapter: FirestoreAdapter()
});
```

### Configuration

In addition to standard adapter options, the adapter provides some Firestore-specific configuration choices.

_Note that encrypting access and refresh tokens in the Firestore database is advised, but will not be done unlesss `password` and `salt` are provided explicitly or as environment variables._

| Property                 | Default                | Notes                                                                                                                                                                                                                                                                                 |
| ------------------------ | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `db`                     | `undefined`            | An existing Firestore instance                                                                                                                                                                                                                                                        |
| `databaseId`             | `undefined`            | The database ID for a Firestore database. Falls back to `FIRESTORE_DATABASE_ID` value if it is present in the environment (and then implicitly to Firestore's default `(default)` database)                                                                                           |
| `firestore`              | `undefined`            | Configuration settings for a new Firestore instance                                                                                                                                                                                                                                   |
| `basePath`               | `"."`                  | The base path for the Auth.js adapter collections. Note that, if building a hierarchy of documents, Firestore enforces a collection/document/collection path structure, and the `basePath` must be a either the root _or a document path_ since it will contain multiple collections. |
| `usersPath`              | `"users"`              | Relative ath from the `basePath` to the collection of Users                                                                                                                                                                                                                           |
| `accountsPath`           | `"accounts"`           | Relative path from the `basePath` to the collection of Accounts                                                                                                                                                                                                                       |
| `sessionsPath`           | `"sessions"`           | Relative path from the `basePath` to the collection of Sessions                                                                                                                                                                                                                       |
| `verificationTokensPath` | `"verificationTokens"` | Relative path from the `basePath` to the collection of VerificationTokens                                                                                                                                                                                                             |
| `authenticatorsPath`     | `"authenticators"`     | Relative path from the `basePath` to the collection Authenticators                                                                                                                                                                                                                    |
| `password`               | `undefined`            | Password with which to encrypt access and refresh token stored in the database. Falls back to the `AUTH_ENCRYPT_PASSWORD` value in the environment, if present                                                                                                                        |
| `salt`                   | `undefined`            | Salt to use for encrupting access and refreesh tokens stored in the database. Falls back to the `AUTH_ENCRYPT_SALT` value in the environment, if present.                                                                                                                             |
