import { Adapter, AdapterUser } from '@auth/core/adapters';
import { Collection, CollectionOptions } from '@battis/lazy-firestore';
import { requireUnique } from '@battis/lazy-firestore/directives/requireUnique';

export type UsersAdapterImplementation = {
  createUser: NonNullable<Adapter['createUser']>;
  getUser: NonNullable<Adapter['getUser']>;
  getUserByEmail: NonNullable<Adapter['getUserByEmail']>;
  updateUser: NonNullable<Adapter['updateUser']>;
  deleteUser: NonNullable<Adapter['deleteUser']>;
};

export class Users extends Collection<AdapterUser> {
  public static readonly DEFAULT = { path: 'users' };
  public constructor({
    converter = [],
    ...options
  }: CollectionOptions<AdapterUser>) {
    super({
      ...options,
      converter: [
        ...converter,
        [
          'emailVerified',
          {
            serialize: (value: Date | null) =>
              value ? value.toISOString() : null,
            deserialize: (value: string | null) =>
              value ? new Date(value) : null
          }
        ]
      ]
    });
  }
}

export function UsersAdapter(
  {
    path = Users.DEFAULT.path,
    ...options
  }: CollectionOptions<AdapterUser> = Users.DEFAULT
) {
  const users = new Users({ path, ...options });
  return {
    createUser: async (user: AdapterUser): Promise<AdapterUser> =>
      (
        await users.create({
          data: user,
          id: user.id,
          query: (ref) => ref.where('email', '==', user.email),
          strict: true
        })
      ).data,
    getUser: async (id: string): Promise<AdapterUser | null> => {
      return (
        await users.read({
          id,
          strict: false
        })
      ).data;
    },
    getUserByEmail: async (email: string): Promise<AdapterUser | null> => {
      return requireUnique({
        list: await users.list({
          query: (ref) => ref.where('email', '==', email),
          strict: false
        }),
        strict: false
      }).data;
    },
    updateUser: async (
      user: Partial<AdapterUser> & Pick<AdapterUser, 'id'>
    ): Promise<AdapterUser> =>
      (
        await users.update({
          id: user.id,
          patch: user,
          strict: true
        })
      ).data,
    deleteUser: async (id: string): Promise<AdapterUser | null> =>
      (
        await users.delete({
          id,
          strict: false
        })
      ).data,
    db: users.db
  } satisfies UsersAdapterImplementation & {
    db: Collection<AdapterUser>['db'];
  };
}
