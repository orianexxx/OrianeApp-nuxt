import { z } from 'zod';

// Request schemas
export const LoginRequestSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

export const SignupRequestSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  organization: z.string().optional(),
});

export const ForgotPasswordRequestSchema = z.object({
  email: z.string().email('Invalid email format'),
});

export const ResetPasswordRequestSchema = z.object({
  email: z.string().email('Invalid email format'),
  token: z.string().min(1, 'Token is required'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
});

export const ConfirmEmailRequestSchema = z.object({
  email: z.string().email('Invalid email format'),
  confirmationCode: z.string().min(1, 'Confirmation code is required'),
});

export const ChangePasswordRequestSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
});

// Response schemas
export const TokenSchema = z.object({
  accessToken: z.string(),
  idToken: z.string(),
  refreshToken: z.string(),
  issuedAt: z.date(),
  expiresIn: z.number(),
  expiresAt: z.date(),
});

export const UserSchema = z.object({
  id: z.string(),
  sub: z.string(),
  email: z.string().email(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  organization: z.string().optional(),
  organizationId: z.string().optional(),
  createdAt: z.date().nullable(),
});

export const AuthLoginResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.object({
    token: TokenSchema,
    user: UserSchema,
  }),
});

export const AuthErrorResponseSchema = z.object({
  success: z.literal(false),
  message: z.string(),
  data: z.object({
    code: z.string(),
    session: z.string().optional(),
    email: z.string().optional(),
  }).optional(),
});

// Type inference
export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export type SignupRequest = z.infer<typeof SignupRequestSchema>;
export type ForgotPasswordRequest = z.infer<typeof ForgotPasswordRequestSchema>;
export type ResetPasswordRequest = z.infer<typeof ResetPasswordRequestSchema>;
export type ConfirmEmailRequest = z.infer<typeof ConfirmEmailRequestSchema>;
export type ChangePasswordRequest = z.infer<typeof ChangePasswordRequestSchema>;

export type Token = z.infer<typeof TokenSchema>;
export type User = z.infer<typeof UserSchema>;
export type AuthLoginResponse = z.infer<typeof AuthLoginResponseSchema>;
export type AuthErrorResponse = z.infer<typeof AuthErrorResponseSchema>;
