import { Adapter, AdapterAccount } from '@auth/core/adapters';
import {
  HandlerOptions,
  handlers as partitionedSessionHandlers
} from '@groton/authjs-partitioned-session';
import { LTIaaS } from '@groton/ltijs-ltiaas';
import { NextAuthResult } from 'next-auth';
import { cookies } from 'next/headers.js';
import { AdapterError } from './Errors/AdapterError.js';
import { ClaimError } from './Errors/ClaimError.js';

/*
 * TODO decouple from next-auth
 * Issue URL: https://github.com/groton-school/authjs/issues/3
 */

interface RouteContext {
  params: Promise<{ endpoint: string }>;
}

interface Options extends HandlerOptions {
  auth: NextAuthResult['auth'];
  adapter: Adapter;
  ltiaas: LTIaaS;
}

export function handlers({ adapter,auth, ltiaas, cookieJar }: Options) {
  const { GET } = partitionedSessionHandlers({
    auth,
    cookieJar
  });
  return {
    GET: async (req: Request, ctx: RouteContext) => {
      const { endpoint } = await ctx.params;
      switch (endpoint) {
        case 'ltiaas':
          const { claims, redirectTo = '/' } =
            (await ltiaas.consumeNonce(req)) || {};
          if (claims) {
            let user;
            let needAccountLinking = false;
            let needUserCreation = false;
            const providerAccountId = `${claims.iss}|${claims.sub}`;
            if (adapter.getAccount) {
              let account = await adapter.getAccount(providerAccountId, 'ltiaas');
              needAccountLinking = !account;
              if (account) {
                if (adapter.getUserByAccount) {
                  user = await adapter.getUserByAccount(account);
                } else {
                  throw new AdapterError('getUserByAccount');
                }
              }
            } else {
              throw new AdapterError('getAccount');
            }

            if (!user && claims.email) {
              if (adapter.getUserByEmail) {
                user = await adapter.getUserByEmail(claims.email);
                needUserCreation = !user;
              } else {
                throw new AdapterError('getUserByEmail');
              }
            }
            if (needUserCreation) {
              if (claims.email) {
                if (adapter.createUser) {
                  user = await adapter.createUser({
                    id: crypto.randomUUID(),
                    name: claims.name,
                    email: claims.email,
                    emailVerified: null
                  });
                } else {
                  throw new AdapterError('createUser');
                }
              } else {
                throw new ClaimError('email');
              }
            }
            if (needAccountLinking && user) {
              if (adapter.linkAccount) {
                await adapter.linkAccount({
                  provider: 'ltiaas',
                  providerAccountId,
                  userId: user.id,
                  type: 'credentials/lti',
                  claims: { ...claims, nonce: undefined }
                } as unknown as AdapterAccount);
              } else {
                throw new AdapterError('linkAccount');
              }
            }
            if (user) {
              if (adapter.createSession) {
                const session = await adapter.createSession({
                  sessionToken: crypto.randomUUID(),
                  userId: user.id,
                  expires: new Date(new Date().getTime() + 7 * 24 * 60 * 60)
                });
                const cookieStore = await cookies();
                cookieStore.set(
                  '__Secure-authjs.session-token',
                  session.sessionToken,
                  {
                    httpOnly: true,
                    secure: true,
                    partitioned: true,
                    sameSite: 'none',
                    path: '/'
                  }
                );
                const nonce = await cookieJar.saveCookies({
                  cookies: cookieStore.getAll(),
                  redirectTo
                });
                return new Response(null, {
                  status: 302,
                  headers: { Location: `check?cookie-jar=${nonce}` }
                });
              } else {
                throw new AdapterError('createSession');
              }
            }
          } else {
            throw new Error(`No LTI launch available`);
          }
        default:
          return await GET(req, ctx);
      }
    }
  };
}
