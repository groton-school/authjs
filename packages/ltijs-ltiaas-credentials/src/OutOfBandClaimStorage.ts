import crypto from 'node:crypto';
import type { IdTokenClaims } from 'ltijs';

const storage: Record<string, IdTokenClaims> = {};

export function saveClaims(claims: IdTokenClaims): string {
  let key: string;
  do {
    key = crypto.randomUUID();
  } while (key in claims);
  claims[key] = claims;
  expire(key, 1000);
  return key;
}

export function consumeKey(key: string): IdTokenClaims | undefined {
  if (key in storage) {
    const claims = storage[key];
    delete storage[key];
    return claims;
  }
  return undefined;
}

function expire(key: string, delay: number) {
  setTimeout(() => consumeKey(key), delay);
}
