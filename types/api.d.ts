export interface ApiLoginRes {
  success: boolean;
  accessToken: string;
  idToken: string;
  refreshToken: string;
  expiresIn: number;
  user: User;
}