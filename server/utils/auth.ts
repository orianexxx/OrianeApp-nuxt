import { createHmac } from 'crypto';

export interface IdTokenPayload {
  'sub': string;
  'email_verified'?: boolean;
  'iss': string;
  'cognito:username': string;
  'origin_jti'?: string;
  'aud': string;
  'event_id': string;
  'token_use': 'id';
  'auth_time': number;
  'exp': number;
  'iat': number;
  'jti'?: string;
  'email'?: string;
  [key: string]: string | number | boolean | undefined;
}

export function parseIdTokenPayload(idToken: string): IdTokenPayload | null {
  try {
    const payloadBase64 = idToken.split('.')[1];
    if (!payloadBase64) return null;
    const decoded = Buffer
      .from(payloadBase64, 'base64')
      .toString('utf-8');
    return JSON.parse(decoded) as IdTokenPayload;
  } catch {
    return null;
  }
}

export function calculateSecretHash(
  username: string,
  clientId: string,
  clientSecret: string,
): string {
  const hmac = createHmac('sha256', clientSecret);
  hmac.update(username + clientId);
  return hmac.digest('base64');
}
