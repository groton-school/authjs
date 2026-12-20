import { Authorize, AuthorizeOptions } from './Authorize.js';
import { Check, CheckOptions } from './Check.js';
import { Launch, LaunchOptions } from './Launch.js';

export interface HandlerOptions
  extends
    Omit<CheckOptions, 'req'>,
    Omit<AuthorizeOptions, 'req'>,
    Omit<LaunchOptions, 'req'> {}

interface RouteContext {
  params: Promise<{ endpoint: string }>;
}

export function handlers({ auth, cookieJar }: HandlerOptions) {
  return {
    GET: async (req: Request, ctx: RouteContext) => {
      const { endpoint } = await ctx.params;
      switch (endpoint) {
        case 'check':
          return await Check({ req, auth, cookieJar });
        case 'authorize':
          return await Authorize({ req, cookieJar });
        case 'launch':
          return await Launch({ req, cookieJar });
        default:
          return new Response('unknown endpoint');
      }
    }
  };
}
