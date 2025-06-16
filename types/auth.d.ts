interface AuthState extends Debug {
  isAuth: boolean;
  rememberMe: boolean;
  lastVerified: Date | null;
  token: AuthToken;
  user: AuthUser;
}

interface AuthUser {
  id: string;
  sub: string;
  email: string;
  lastName?: string;
  firstName?: string;
  organization?: string;
  organizationId?: string;
  createdAt: Date | null;
}

interface AuthToken {
  accessToken: string;
  idToken: string;
  refreshToken: string;
  issuedAt: Date | null;
  expiresIn: number;
  expiresAt: Date | null;
}

interface AuthLoginRes {
  success: boolean;
  message: string;
  data: {
    token: AuthToken;
    user: AuthUser;
  };
};
