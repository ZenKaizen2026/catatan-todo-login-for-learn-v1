import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ApiError,
  apiRequest,
  clearAccessToken,
  getAccessToken,
  getApiBaseUrl,
  getErrorMessage,
  isMockMode,
  registerUnauthorizedHandler,
  setAccessToken,
} from '../src/api/client';

describe('api/client utilitas', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    registerUnauthorizedHandler(null);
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

  it('menyertakan header Authorization dan Content-Type serta mengembalikan JSON pada apiRequest', async () => {
    setAccessToken('token-rahasia');
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );
    vi.stubGlobal('fetch', fetchMock);

    const data = await apiRequest<{ ok: boolean }>('/tasks', {
      method: 'POST',
      body: JSON.stringify({ title: 'Tes' }),
    });

    expect(data).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('http://localhost:3000/tasks');
    const headers = init.headers as Headers;
    expect(headers.get('Authorization')).toBe('Bearer token-rahasia');
    expect(headers.get('Content-Type')).toBe('application/json');
  });

  it('mengembalikan undefined pada respons 204 No Content', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(null, { status: 204 })
    );
    vi.stubGlobal('fetch', fetchMock);

    const data = await apiRequest<void>('/tasks/1', { method: 'DELETE' });
    expect(data).toBeUndefined();
  });

  it('memanggil handler unauthorized dan menghapus token saat respons 401 UNAUTHORIZED', async () => {
    setAccessToken('token-kedaluwarsa');
    const onUnauthorized = vi.fn();
    registerUnauthorizedHandler(onUnauthorized);

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Token kedaluwarsa.',
          },
        }),
        { status: 401 }
      )
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(apiRequest('/tasks')).rejects.toMatchObject({
      status: 401,
      code: 'UNAUTHORIZED',
      message: 'Token kedaluwarsa.',
    });

    expect(getAccessToken()).toBeNull();
    expect(onUnauthorized).toHaveBeenCalledWith('Token kedaluwarsa.');
  });

  it('melempar ApiError ramah pengguna ketika fetch gagal terhubung ke jaringan', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    vi.stubGlobal('fetch', fetchMock);

    await expect(apiRequest('/health')).rejects.toMatchObject({
      status: 0,
      code: 'INTERNAL_SERVER_ERROR',
    });
  });
});
