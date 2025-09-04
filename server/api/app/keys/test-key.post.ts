import { timingSafeEqual }                         from 'crypto';
import type { H3Event }                            from 'h3';
import { defineEventHandler, getHeader, readBody } from 'h3';
import { appDbClient }                             from '~/server/database/client';
import { decrypt }                                 from '~/server/utils/crypt';

function constantTimeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export default defineEventHandler(async (event: H3Event): Promise<TestKeyResponse> => {
  if (event.context.auth?.user?.id) {
    return { success: true };
  }

  let identifier: string | undefined;
  let secret: string | undefined;

  const authHeader = getHeader(event, 'authorization');
  if (authHeader?.startsWith('ApiKey ')) {
    const parts = authHeader.slice(7).split(':');
    identifier = parts[0];
    secret = parts[1];
  }

  if (!identifier || !secret) {
    const body = await readBody<TestKeyRequestBody>(event).catch(
      () => ({}) as TestKeyRequestBody,
    );
    identifier ||= body.identifier;
    secret ||= body.secret;
  }

  if (!identifier || !secret) {
    return { success: false };
  }

  const key = await appDbClient.findOne<{
    id: string;
    user_id: string;
    secret_hash: string;
    disabled: boolean;
    revoked: boolean;
    expires_at: Date | null;
  }>('api_keys', { identifier });

  if (!key) return { success: false };
  if (key.disabled || key.revoked) return { success: false };
  if (key.expires_at && key.expires_at < new Date()) return { success: false };

  let storedSecret: string;
  try {
    storedSecret = decrypt(key.secret_hash);
  } catch (err) {
    console.error('Failed to decrypt stored API key secret:', err);
    return { success: false };
  }

  if (!constantTimeEquals(storedSecret, secret)) {
    return { success: false };
  }

  appDbClient.patch('api_keys', 'id', key.id, { last_used: new Date() }).catch(() => {});

  return { success: true };
});
