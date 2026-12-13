import { Adapter, VerificationToken } from '@auth/core/adapters';
import { Collection, CollectionOptions } from '@battis/lazy-firestore';
import { DateConverter } from '@battis/lazy-firestore/converters/Date';
import { QueryFunction } from '@battis/lazy-firestore/predicates/QueryFunction';

type VerificationTokensAdapterImplementation = {
  createVerificationToken: NonNullable<Adapter['createVerificationToken']>;
  useVerificationToken: NonNullable<Adapter['useVerificationToken']>;
};

export class VerificationTokens extends Collection<VerificationToken> {
  public static readonly DEFAULT = { path: 'verificationTokens' };

  public constructor(
    {
      path = VerificationTokens.DEFAULT.path,
      converter = [],
      ...options
    }: CollectionOptions<VerificationToken> = VerificationTokens.DEFAULT
  ) {
    super({
      path,
      ...options,
      converter: [...converter, ['expires', DateConverter]]
    });
  }
}

export function VerificationTokensAdapter(
  {
    path = VerificationTokens.DEFAULT.path,
    ...options
  }: CollectionOptions<VerificationToken> = VerificationTokens.DEFAULT
) {
  const tokens = new VerificationTokens({ path, ...options });
  return {
    createVerificationToken: async (
      token: VerificationToken
    ): Promise<VerificationToken | null> =>
      (
        await tokens.create({
          ...identify(token),
          data: token,
          strict: false
        })
      ).data,
    useVerificationToken: async (
      token: Pick<VerificationToken, 'identifier' | 'token'>
    ): Promise<VerificationToken | null> =>
      (await tokens.delete({ ...identify(token), strict: false })).data
  } satisfies VerificationTokensAdapterImplementation;
}

function identify({
  identifier,
  token
}: Pick<VerificationToken, 'identifier' | 'token'>): {
  query: QueryFunction<VerificationToken>;
} {
  return {
    query: (ref) =>
      ref.where('identifier', '==', identifier).where('token', '==', token)
  };
}
