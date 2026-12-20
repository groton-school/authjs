import { CookieCheckType, TokenName } from '../constants.js';
import { CookieJar } from '../CookieJar.js';
import { html } from '../lib/html.js';

export interface AuthorizeOptions {
  req: Request;
  cookieJar: CookieJar;
}

export async function Authorize({ req, cookieJar }: AuthorizeOptions) {
  let token = new URL(req.url).searchParams.get(TokenName);
  if (token) {
    const { redirectTo, cookies =[] } = (await cookieJar.consumeCookies(token)) || {
      redirectTo: '/'
    };
    token= await cookieJar.saveCookies({redirectTo,cookies})
    return html({
      body: `<button id="b" onClick="window.open('launch?${TokenName}=${encodeURIComponent(token)}')">First Party Launch</button>`,
      script: `
        const b = document.getElementById('b');
        const listener = (event) => {
            console.log({event})
            if (event.origin !== window.location.origin) {
              return;
            }
            if (event.data.type === '${CookieCheckType}') {
            window.removeEventListener('message', listener);
            document.hasStorageAccess()
              .then((hasAccess) => {
                if (hasAccess) {
                    window.location.href='${redirectTo}';
                } else {
                    b.onClick = () => document.requestStorageAccess()
                      .then(() => window.location.href = '${redirectTo}')
                      .catch(error => b.outerHTML = \`<pre>\${error}</pre>\`)
                    b.innerHTML = 'Give Storage Acess';
                }
                });
            }
            window.addEventListener('message', listener);
        };
      `
    });
  } else {
    throw new Error(`Missing ${TokenName} token`);
  }
}
