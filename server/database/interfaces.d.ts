interface User {
  id: string;
  organization_id: string | null;
  cognito_sub: string;
  first_name: string | null;
  last_name: string | null;
  email: string;
  created_at: Date;
}

interface Organization {
  id: string;
  name: string;
  description: string | null;
  website: string | null;
  address: string | null;
  created_at: Date;
}

interface CreditBalance {
  organization_id: string;
  balance: number;
  updated_at: Date;
}

interface ApiKey {
  id: string;
  user_id: string;
  identifier: string;
  secret_hash: string;
  disabled: boolean;
  revoked: boolean;
  name: string | null;
  expires_at: Date | null;
  last_used: Date | null;
  created_at: Date;
}

interface Chat {
  id: string;
  user_id: string | null;
  image_url: string | null;
  name: string;
  description: string | null;
  created_at: Date;
}

interface ChatResult {
  id: string;
  chat_id: string;
  video_codes: string[];
  message: string | null;
  created_at: Date;
}

interface TransactionType {
  id: string;
  name: string;
  description: string | null;
  created_at: Date;
}

interface CreditTransaction {
  id: string;
  chat_id: string | null;
  api_key_id: string | null;
  transaction_type_id: string | null;
  name: string;
  description: string | null;
  amount: number;
  auth_type: 'chat' | 'api_key';
  created_at: Date;
}
