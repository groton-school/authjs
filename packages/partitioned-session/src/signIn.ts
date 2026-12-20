import { NextAuthResult } from 'next-auth';
import { cookies } from 'next/headers.js';
import { TokenName } from './constants.js';
import { CookieJar } from './CookieJar.js';
import { redirect } from './lib/redirect.js';

/*
 * TODO decouple from next-auth
 */

interface Options {
  signIn: NextAuthResult['signIn'];
  redirectTo: string;
  cookieJar: CookieJar;
}

export async function signIn({ signIn, redirectTo, cookieJar }: Options) {
  await signIn();
  const cookieStore = await cookies();
  const token = await cookieJar.saveCookies({
    cookies: cookieStore.getAll(),
    redirectTo
  });
  return redirect('check', { [TokenName]: token });
}
