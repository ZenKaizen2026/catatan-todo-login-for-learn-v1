import type {
  AuthResponse,
  LoginRequest,
  MessageResponse,
  RegisterRequest,
  UserResponse,
} from '../types/api';
import { apiRequest, isMockMode } from './client';
import { mockLogin, mockLogout, mockMe, mockRegister } from './mock/store';

export async function register(
  payload: RegisterRequest
): Promise<AuthResponse> {
  if (isMockMode()) {
    return mockRegister(payload);
  }
  return apiRequest<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function login(payload: LoginRequest): Promise<AuthResponse> {
  if (isMockMode()) {
    return mockLogin(payload);
  }
  return apiRequest<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function logout(): Promise<MessageResponse> {
  if (isMockMode()) {
    return mockLogout();
  }
  return apiRequest<MessageResponse>('/api/auth/logout', {
    method: 'POST',
  });
}

export async function getMe(): Promise<UserResponse> {
  if (isMockMode()) {
    return mockMe();
  }
  return apiRequest<UserResponse>('/api/auth/me', {
    method: 'GET',
  });
}
