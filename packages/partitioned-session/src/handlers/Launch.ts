import { cookies } from 'next/headers.js';
import { CookieCheckType, TokenName } from '../constants.js';
import { CookieJar } from '../CookieJar.js';
import { html } from '../lib/html.js';

export interface LaunchOptions {
  req: Request;
  cookieJar: CookieJar;
}

export async function Launch({ req, cookieJar }: LaunchOptions) {
  const token = new URL(req.url).searchParams.get(TokenName);
  if (token) {
    const [cookieStore, payload] = await Promise.all([
      cookies(),
      cookieJar.consumeCookies(token)
    ]);
    
    if (payload) {
      for (const cookie of payload.cookies) {
        cookieStore.set(cookie.name, cookie.value, {
          secure: true,
          httpOnly: true,
          sameSite: 'none',
          partitioned: true,
          path: '/'
        });
        return html({
          body: `<button
              onClick="window.opener.postMessage(
                  { type: '${CookieCheckType}' },
                  window.location.origin
              );
              window.close();">
              Close Window
            </button>`
        });
      }
    }
  }
  throw new Error('first party launch failed');
}
