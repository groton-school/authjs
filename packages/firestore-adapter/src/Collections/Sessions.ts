import { Adapter, AdapterSession } from '@auth/core/adapters';
import { Collection, CollectionOptions } from '@battis/lazy-firestore';
import { DateConverter } from '@battis/lazy-firestore/converters/Date';
import { UsersAdapterImplementation } from './Users.js';

type SessionsAdapterImplementation = {
  createSession: NonNullable<Adapter['createSession']>;
  getSessionAndUser: NonNullable<Adapter['getSessionAndUser']>;
  updateSession: NonNullable<Adapter['updateSession']>;
  deleteSession: NonNullable<Adapter['deleteSession']>;
};

interface Options extends CollectionOptions<AdapterSession> {
  users: UsersAdapterImplementation;
}

export class Sessions extends Collection<AdapterSession> {
  public static readonly DEFAULT = { path: 'sessions' };
  public constructor(
    {
      converter = [],
      ...options
    }: CollectionOptions<AdapterSession> = Sessions.DEFAULT
  ) {
    super({
      ...options,
      converter: [...converter, ['expires', DateConverter]]
    });
  }
}

export function SessionsAdapter({
  users,
  path = Sessions.DEFAULT.path,
  ...options
}: Options) {
  const sessions = new Sessions({ path, ...options });
  return {
    createSession: async (session: AdapterSession): Promise<AdapterSession> =>
      (
        await sessions.create({
          id: session.sessionToken,
          data: session,
          strict: true
        })
      ).data,
    getSessionAndUser: async (id: string) => {
      const session = (
        await sessions.read({
          id,
          strict: false
        })
      ).data;
      if (session) {
        const user = await users.getUser(session.userId);
        if (user) {
          return { session, user };
        }
      }
      return null;
    },
    updateSession: async (
      session: Partial<AdapterSession> & Pick<AdapterSession, 'sessionToken'>
    ): Promise<AdapterSession | null> =>
      (
        await sessions.update({
          id: session.sessionToken,
          patch: session,
          strict: false
        })
      ).data,
    deleteSession: async (id: string): Promise<AdapterSession | null> =>
      (
        await sessions.delete({
          id,
          strict: false
        })
      ).data
  } satisfies SessionsAdapterImplementation;
}
