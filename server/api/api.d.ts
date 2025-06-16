/* Database tables */

interface User {
  id: string;
  organizationId: string | null;
  cognitoSub: string;
  firstName: string | null;
  lastName: string | null;
  email: string;
  createdAt: Date;
}

interface Organization {
  id: string;
  name: string;
  description: string | null;
  website: string | null;
  address: string | null;
  createdAt: Date;
}

interface CreditBalance {
  organizationId: string;
  balance: number;
  updatedAt: Date;
}

interface ApiKey {
  id: string;
  userId: string;
  identifier: string;
  secretHash: string;
  disabled: boolean;
  revoked: boolean;
  name: string | null;
  expiresAt: Date | null;
  lastUsed: Date | null;
  createdAt: Date;
}

interface Chat {
  id: string;
  userId: string | null;
  imageUrl: string | null;
  name: string;
  description: string | null;
  createdAt: Date;
}

interface ChatResult {
  id: string;
  chatId: string;
  videoCodes: string[];
  message: string | null;
  createdAt: Date;
}

interface TransactionType {
  id: string;
  name: string;
  description: string | null;
  createdAt: Date;
}

interface CreditTransaction {
  id: string;
  chatId: string | null;
  apiKeyId: string | null;
  transactionTypeId: string | null;
  name: string;
  description: string | null;
  amount: number;
  authType: 'chat' | 'api_key';
  createdAt: Date;
}
