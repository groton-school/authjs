import { Adapter, AdapterAccount, AdapterUser } from '@auth/core/adapters';
import { Collection, CollectionOptions } from '@battis/lazy-firestore';
import { EncryptedString } from '@battis/lazy-firestore/converters/EncryptedString';
import { FirestoreDataConverter } from '@battis/lazy-firestore/converters/index';
import { requireUnique } from '@battis/lazy-firestore/directives/requireUnique';
import { QueryFunction } from '@battis/lazy-firestore/predicates/QueryFunction';
import { UsersAdapterImplementation } from './Users.js';

type AccountsAdapterImplementation = {
  linkAccount: NonNullable<Adapter['linkAccount']>;
  getAccount: NonNullable<Adapter['getAccount']>;
  getUserByAccount: NonNullable<Adapter['getUserByAccount']>;
  unlinkAccount: NonNullable<Adapter['unlinkAccount']>;
};

interface AccountsOptions extends CollectionOptions<AdapterAccount> {
  password?: string;
  salt?: string;
}

interface AdapterOptions extends AccountsOptions {
  users: UsersAdapterImplementation;
}

export class Accounts extends Collection<AdapterAccount> {
  public static readonly DEFAULT = { path: 'accounts' };
  public constructor({
    path,
    password,
    salt,
    converter = [],
    ...options
  }: AccountsOptions) {
    super({
      path,
      ...options,
      converter: [
        ...converter,
        ...((password && salt
          ? [
              ['access_token', EncryptedString({ password, salt })],
              ['refresh_token', EncryptedString({ password, salt })]
            ]
          : []) as FirestoreDataConverter.Specification<AdapterAccount>)
      ]
    });
  }
}

export function AccountsAdapter({
  users,
  path = Accounts.DEFAULT.path,
  ...options
}: AdapterOptions) {
  const accounts = new Accounts({ path, ...options });

  async function getAccount(
    providerAccountId: AdapterAccount['providerAccountId'],
    provider: AdapterAccount['provider']
  ): Promise<AdapterAccount | null> {
    return requireUnique({
      list: await accounts.list({
        ...identify({ provider, providerAccountId }),
        strict: false
      }),
      strict: false
    }).data;
  }

  return {
    linkAccount: async (
      account: AdapterAccount
    ): Promise<AdapterAccount | null> =>
      (
        await accounts.create({
          ...identify(account),
          data: account,
          strict: false
        })
      ).data,
    getAccount,
    getUserByAccount: async ({
      provider,
      providerAccountId
    }: Pick<
      AdapterAccount,
      'provider' | 'providerAccountId'
    >): Promise<AdapterUser | null> => {
      const account = await getAccount(providerAccountId, provider);
      if (account) {
        return await users.getUser(account.userId);
      }
      return null;
    },
    unlinkAccount: async (
      account: Pick<AdapterAccount, 'provider' | 'providerAccountId'>
    ): Promise<AdapterAccount | undefined> =>
      (
        await accounts.delete({
          ...identify(account),
          strict: false
        })
      ).data ?? undefined
  } satisfies AccountsAdapterImplementation;
}

function identify({
  provider,
  providerAccountId
}: Pick<AdapterAccount, 'provider' | 'providerAccountId'>): {
  query: QueryFunction<AdapterAccount>;
} {
  return {
    query: (ref) =>
      ref
        .where('provider', '==', provider)
        .where('providerAccountId', '==', providerAccountId)
  };
}
