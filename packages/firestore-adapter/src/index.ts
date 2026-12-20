import path from 'node:path';
import { Adapter } from '@auth/core/adapters';
import { CollectionOptions } from '@battis/lazy-firestore';
import { Accounts, AccountsAdapter } from './Collections/Accounts.js';
import {
  Authenticators,
  AuthenticatorsAdapter
} from './Collections/Authenticators.js';
import { Sessions, SessionsAdapter } from './Collections/Sessions.js';
import { Users, UsersAdapter } from './Collections/Users.js';
import {
  VerificationTokens,
  VerificationTokensAdapter
} from './Collections/VerificationTokens.js';

interface Options extends Omit<CollectionOptions, 'path'> {
  basePath?: string;
  usersPath?: string;
  accountsPath?: string;
  sessionsPath?: string;
  verificationTokensPath?: string;
  authenticatorsPath?: string;
  password?: string;
  salt?: string;
}

const DEFAULT = {
  basePath: '.',
  usersPath: Users.DEFAULT.path,
  accountsPath: Accounts.DEFAULT.path,
  sessionsPath: Sessions.DEFAULT.path,
  verificationTokensPath: VerificationTokens.DEFAULT.path,
  authenticatorsPath: Authenticators.DEFAULT.path
};

export function FirestoreAdapter({
  db,
  databaseId,
  firestore,
  password = process.env.AUTH_ENCRYPT_PASSWORD,
  salt = process.env.AUTH_ENCRYPT_SALT,
  basePath = DEFAULT.basePath,
  usersPath = DEFAULT.usersPath,
  accountsPath = DEFAULT.accountsPath,
  sessionsPath = DEFAULT.sessionsPath,
  verificationTokensPath = DEFAULT.verificationTokensPath,
  authenticatorsPath = DEFAULT.authenticatorsPath
}: Options = DEFAULT): Adapter {
  const users = UsersAdapter({
    db,
    databaseId,
    firestore,
    path: path.join(/*turbopackIgnore: true*/ basePath, usersPath)
  });
  return {
    ...{ ...users, db: undefined },
    ...AccountsAdapter({
      db: users.db,
      path: path.join(/*turbopackIgnore: true*/ basePath, accountsPath),
      users,
      password,
      salt
    }),
    ...SessionsAdapter({
      db: users.db,
      path: path.join(/*turbopackIgnore: true*/ basePath, sessionsPath),
      users
    }),
    ...VerificationTokensAdapter({
      db: users.db,
      path: path.join(
        /*turbopackIgnore: true*/ basePath,
        verificationTokensPath
      )
    }),
    ...AuthenticatorsAdapter({
      db: users.db,
      path: path.join(/*turbopackIgnore: true*/ basePath, authenticatorsPath)
    })
  };
}
