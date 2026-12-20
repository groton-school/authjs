export interface Cookie {
  name: string;
  value: string;
}

export interface CookieWrapper {
  cookies: Cookie[];
  redirectTo: string;
  expires: Date;
}

export interface CookieJar {
  saveCookies(cookieWrapper: Omit<CookieWrapper, 'expires'>): Promise<string>;
  consumeCookies(token: string): Promise<CookieWrapper | null>;
}
