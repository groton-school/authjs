import { Collection, CollectionOptions } from '@battis/lazy-firestore';
import { DateConverter } from '@battis/lazy-firestore/converters/Date';
import { CookieJar, CookieWrapper } from '@groton/authjs-partitioned-session';

interface Options extends CollectionOptions<CookieWrapper> {
  lifetimeInMinutes?: number;
}

export class FirestoreCookieJar
  extends Collection<CookieWrapper>
  implements CookieJar
{
  public static DEFAULT = {
    lifetimeInMinutes: 5,
    path: 'cookieJar'
  };

  private lifetimeInMinutes: number;

  public constructor(
    {
      lifetimeInMinutes = FirestoreCookieJar.DEFAULT.lifetimeInMinutes,
      path = FirestoreCookieJar.DEFAULT.path,
      converter = [],
      ...options
    }: Options = FirestoreCookieJar.DEFAULT
  ) {
    super({
      path,
      ...options,
      converter: [...converter, ['expires', DateConverter]]
    });
    this.lifetimeInMinutes = lifetimeInMinutes;
  }

  public async saveCookies(
    cookieWrapper: Omit<CookieWrapper, 'expires'>
  ): Promise<string> {
    return (
      await this.create({
        data: {
          ...cookieWrapper,
          expires: new Date(
            new Date().getTime() + this.lifetimeInMinutes * 60000
          )
        }
      })
    ).ref.id;
  }

  public async consumeCookies(id: string): Promise<CookieWrapper | null> {
    const cookieWrapper = (await this.delete({ id, strict: false })).data;
    if (cookieWrapper && cookieWrapper.expires > new Date()) {
      return cookieWrapper;
    }
    return null;
  }
}
