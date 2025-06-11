import { dbClient } from '~/server/database/client';
import { decrypt } from '~/server/utils/encryption';
import { formatApiKey } from '~/server/utils/apiKey';
import { requireUserSession } from '~/server/middleware/auth';

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event);

  const keys = await dbClient.find<{
    id: string;
    secret: string;
    disabled: boolean;
    lastUsed: string | null;
    createdAt: string;
  }>('ApiKeys', { userId: session.user.id });

  // Decrypt and format the keys for display
  return keys.map(key => ({
    id: key.id,
    key: formatApiKey(decrypt(key.secret)),
    disabled: key.disabled,
    lastUsed: key.lastUsed,
    createdAt: key.createdAt,
  }));
});
