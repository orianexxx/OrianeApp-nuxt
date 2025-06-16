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
