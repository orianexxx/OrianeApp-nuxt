import crypto from 'crypto';

export function generateApiKey(): string {
  // Generate a random 32-byte key and convert to hex
  return crypto.randomBytes(32).toString('hex');
}

export function formatApiKey(key: string): string {
  // Format the key as: xxxx-xxxx-xxxx-xxxx
  return key.match(/.{1,4}/g)?.join('-') || key;
}
