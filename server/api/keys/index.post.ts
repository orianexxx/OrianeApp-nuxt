import { dbClient } from '~/server/database/client';
import { encrypt } from '~/server/utils/encryption';
import { generateApiKey, formatApiKey } from '~/server/utils/apiKey';
import { requireUserSession } from '~/server/middleware/auth';

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event);

  // Generate a new API key
  const apiKey = generateApiKey();

  // Encrypt the key before storing
  const encryptedKey = encrypt(apiKey);

  // Store in database
  const key = await dbClient.insert<{
    id: string;
    userId: string;
    secret: string;
    disabled: boolean;
    createdAt: string;
  }>('ApiKeys', {
    userId: session.user.id,
    secret: encryptedKey,
    disabled: false,
  });

  // Return the formatted key (only shown once)
  return {
    id: key.id,
    key: formatApiKey(apiKey),
    createdAt: key.createdAt,
  };
});
