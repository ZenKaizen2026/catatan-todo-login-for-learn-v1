import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ApiError,
  clearAccessToken,
  getAccessToken,
  getApiBaseUrl,
  getErrorMessage,
  isMockMode,
  setAccessToken,
} from '../src/api/client';

describe('api/client utilitas', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('mengembalikan pesan error yang tepat melalui getErrorMessage', () => {
    const apiErr = new ApiError(400, 'VALIDATION_ERROR', 'Input tidak valid.');
    expect(getErrorMessage(apiErr, 'Fallback')).toBe('Input tidak valid.');

    expect(getErrorMessage(new Error('Koneksi terputus'), 'Fallback')).toBe(
      'Koneksi terputus'
    );
    expect(getErrorMessage(new Error('   '), 'Fallback aman')).toBe(
      'Fallback aman'
    );
    expect(getErrorMessage('unknown', 'Fallback aman')).toBe('Fallback aman');
  });

  it('menyimpan, membaca, dan menghapus access token di localStorage', () => {
    expect(getAccessToken()).toBeNull();
    setAccessToken('jwt-contoh-123');
    expect(getAccessToken()).toBe('jwt-contoh-123');
    clearAccessToken();
    expect(getAccessToken()).toBeNull();
  });

  it('membaca VITE_API_BASE_URL dan menghapus trailing slash', () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.contoh.id///');
    expect(getApiBaseUrl()).toBe('https://api.contoh.id');

    vi.stubEnv('VITE_API_BASE_URL', '');
    expect(getApiBaseUrl()).toBe('http://localhost:3000');
  });

  it('mendeteksi mode mock berdasarkan VITE_USE_MOCK', () => {
    vi.stubEnv('VITE_USE_MOCK', 'true');
    expect(isMockMode()).toBe(true);

    vi.stubEnv('VITE_USE_MOCK', 'false');
    expect(isMockMode()).toBe(false);
  });
});
