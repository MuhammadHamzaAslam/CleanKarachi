import { apiClient } from '@/shared/api/client';
import { parseData } from '@/shared/api/parse';
import {
  sessionSchema,
  userSchema,
  type LoginInput,
  type RegisterInput,
  type Session,
  type User,
} from './schemas';

export async function login(input: LoginInput): Promise<Session> {
  return parseData(sessionSchema, await apiClient.post('/auth/login', input));
}

export async function register(input: RegisterInput): Promise<Session> {
  return parseData(sessionSchema, await apiClient.post('/auth/register', input));
}

export async function getMe(signal?: AbortSignal): Promise<User> {
  return parseData(userSchema, await apiClient.get('/auth/me', signal ? { signal } : {}));
}
