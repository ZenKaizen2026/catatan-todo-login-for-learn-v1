import { afterEach, describe, expect, it, vi } from 'vitest';
import * as authApi from '../src/api/auth';
import * as client from '../src/api/client';
import * as mockStore from '../src/api/mock/store';
import type { AuthResponse, UserResponse } from '../src/types/api';

describe('API Auth (auth.ts)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('meneruskan register, login, logout, dan getMe ke apiRequest saat mode non-mock', async () => {
    vi.stubEnv('VITE_USE_MOCK', 'false');

    const authRes: AuthResponse = {
      user: {
        id: 'u-1',
        name: 'Budi Demo',
        email: 'demo@ya.id',
        createdAt: '2026-12-01T00:00:00.000Z',
      },
      accessToken: 'jwt-123',
    };
    const meRes: UserResponse = { user: authRes.user };

    const apiSpy = vi
      .spyOn(client, 'apiRequest')
      .mockResolvedValueOnce(authRes)
      .mockResolvedValueOnce(authRes)
      .mockResolvedValueOnce({ message: 'Logout berhasil.' })
      .mockResolvedValueOnce(meRes);

    await expect(
      authApi.register({
        name: 'Budi Demo',
        email: 'demo@ya.id',
        password: '12345678',
      })
    ).resolves.toEqual(authRes);
    expect(apiSpy).toHaveBeenNthCalledWith(1, '/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Budi Demo',
        email: 'demo@ya.id',
        password: '12345678',
      }),
    });

    await expect(
      authApi.login({ email: 'demo@ya.id', password: '12345678' })
    ).resolves.toEqual(authRes);
    expect(apiSpy).toHaveBeenNthCalledWith(2, '/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'demo@ya.id', password: '12345678' }),
    });

    await expect(authApi.logout()).resolves.toEqual({
      message: 'Logout berhasil.',
    });
    expect(apiSpy).toHaveBeenNthCalledWith(3, '/api/auth/logout', {
      method: 'POST',
    });

    await expect(authApi.getMe()).resolves.toEqual(meRes);
    expect(apiSpy).toHaveBeenNthCalledWith(4, '/api/auth/me', {
      method: 'GET',
    });
  });

  it('mendelegasikan permintaan auth ke mockStore saat VITE_USE_MOCK=true', async () => {
    vi.stubEnv('VITE_USE_MOCK', 'true');
    const mockLoginSpy = vi.spyOn(mockStore, 'mockLogin');

    const result = await authApi.login({
      email: 'demo@ya.id',
      password: '12345678',
    });

    expect(mockLoginSpy).toHaveBeenCalledTimes(1);
    expect(result.user.email).toBe('demo@ya.id');
  });
});
