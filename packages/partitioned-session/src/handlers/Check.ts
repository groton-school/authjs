import { NextAuthResult } from 'next-auth';
import { TokenName } from '../constants.js';
import { CookieJar } from '../CookieJar.js';
import { redirect } from '../lib/redirect.js';

export interface CheckOptions {
  req: Request;
  auth: NextAuthResult['auth'];
  cookieJar: CookieJar;
  origin?: URL | string;
}

export async function Check({ req, auth, cookieJar }: CheckOptions) {
  const token = new URL(req.url).searchParams.get(TokenName);
  if (token) {
    if (await auth()) {
      const { redirectTo } = (await cookieJar.consumeCookies(token)) || {
        redirectTo: '/'
      };

      return redirect(redirectTo);
    } else {
      if (token) {
        return redirect('authorize', { [TokenName]: token });
      }
    }
  } else {
    throw Error(`Missing ${TokenName} token`);
  }
}
