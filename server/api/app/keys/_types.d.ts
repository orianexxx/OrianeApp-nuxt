interface CreateKeyRequestBody {
  name?: string;
  expires_in_days?: number;
}

interface CreateKeyResponse {
  success: boolean;
  data: {
    id: string;
    identifier: string;
    secret: string;
    name: string;
    expiresAt: Date;
    createdAt: Date;
  };
}

interface ApiKeyPublicData {
  id: string;
  identifier: string;
  name: string;
  disabled: boolean;
  revoked: boolean;
  lastUsed: string | null;
  expiresAt: string | null;
  createdAt: string;
}

interface ApiKeysResponse {
  success: boolean;
  data: ApiKeyPublicData[];
}

interface TestKeyRequestBody {
  identifier: string;
  secret: string;
}

interface TestKeyResponse {
  success: boolean;
}
