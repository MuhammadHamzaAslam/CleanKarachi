import { apiClient } from '@/shared/api/client';
import { parseData } from '@/shared/api/parse';
import {
  sessionSchema,
  tokenPairSchema,
  userSchema,
  type LoginInput,
  type RegisterInput,
  type Session,
  type TokenPair,
  type User,
} from './schemas';

export async function login(input: LoginInput): Promise<Session> {
  return parseData(
    sessionSchema,
    await apiClient.post('/auth/login', input, { skipRefresh: true }),
  );
}

export async function register(input: RegisterInput): Promise<Session> {
  return parseData(
    sessionSchema,
    await apiClient.post('/auth/register', input, { skipRefresh: true }),
  );
}

export async function refreshTokens(refreshToken: string): Promise<TokenPair> {
  return parseData(
    tokenPairSchema,
    await apiClient.post('/auth/refresh', { refreshToken }, { skipRefresh: true }),
  );
}

const LOGOUT_TIMEOUT_MS = 5000;

export async function logout(refreshToken: string): Promise<void> {
  await apiClient.post('/auth/logout', { refreshToken }, { timeoutMs: LOGOUT_TIMEOUT_MS });
}

export async function getMe(signal?: AbortSignal): Promise<User> {
  return parseData(userSchema, await apiClient.get('/auth/me', signal ? { signal } : {}));
}
