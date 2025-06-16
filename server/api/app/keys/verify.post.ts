import { timingSafeEqual } from 'crypto';
import { defineEventHandler, getHeader, readBody } from 'h3';
import type { H3Event } from 'h3';
import { dbClient } from '~/server/database/client';
import { decrypt } from '~/server/utils/crypt';

interface VerifyKeyRequestBody {
  identifier?: string;
  secret?: string;
}

function constantTimeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export default defineEventHandler(async (event: H3Event) => {
  // If already authenticated with JWT, simply return success true.
  if (event.context.auth?.user?.id) {
    return { success: true }; // JWT already verified elsewhere
  }

  // 1. Try Authorization header (preferred) -------------------------
  let identifier: string | undefined;
  let secret: string | undefined;

  const authHeader = getHeader(event, 'authorization');
  if (authHeader?.startsWith('ApiKey ')) {
    const parts = authHeader.slice(7).split(':');
    identifier = parts[0];
    secret = parts[1];
  }

  // 2. Fallback to JSON body (useful for testing) -------------------
  if (!identifier || !secret) {
    const body = await readBody<VerifyKeyRequestBody>(event).catch(
      () => ({}) as VerifyKeyRequestBody,
    );
    identifier ||= body.identifier;
    secret ||= body.secret;
  }

  if (!identifier || !secret) {
    return { success: false };
  }

  // 3. Fetch key record ---------------------------------------------
  const key = await dbClient.findOne<{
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

  // 4. Verify secret -------------------------------------------------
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

  // 5. Update last_used (ignore errors) -----------------------------
  dbClient.patch('api_keys', 'id', key.id, { last_used: new Date() }).catch(
    () => {},
  );

  // 6. Attach auth context (optional) -------------------------------
  event.context.auth = {
    user: { id: key.user_id, authType: 'apiKey' },
    apiKey: { id: key.id, identifier },
  };

  return { success: true };
});
