import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as authApi from '../src/api/auth';
import { getAccessToken, notifyUnauthorized, setAccessToken } from '../src/api/client';
import { AuthProvider, useAuth } from '../src/hooks/useAuth';
import type { User } from '../src/types/api';

vi.mock('../src/api/auth', () => ({
  getMe: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
}));

const SAMPLE_USER: User = {
  id: 'u-1',
  name: 'Budi Demo',
  email: 'demo@ya.id',
  createdAt: '2026-12-01T00:00:00.000Z',
};

function createWrapper(initialEntry = '/') {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <MemoryRouter initialEntries={[initialEntry]}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<>{children}</>} />
            <Route path="/" element={<>{children}</>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );
  };
}

describe('AuthProvider & useAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('melempar error jelas jika useAuth dipanggil di luar AuthProvider', () => {
    expect(() => renderHook(() => useAuth())).toThrow(
      'useAuth harus digunakan di dalam AuthProvider.'
    );
  });

  it('memuat user ketika token tersedia dan memverifikasi getMe berhasil', async () => {
    setAccessToken('valid-token');
    vi.mocked(authApi.getMe).mockResolvedValue({ user: SAMPLE_USER });

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.user).toEqual(SAMPLE_USER);
    expect(authApi.getMe).toHaveBeenCalledTimes(1);
  });

  it('menangani login, register, serta tetap membersihkan sesi lokal walau API logout gagal', async () => {
    vi.mocked(authApi.login).mockResolvedValue({
      user: SAMPLE_USER,
      accessToken: 'token-login',
    });
    vi.mocked(authApi.register).mockResolvedValue({
      user: { ...SAMPLE_USER, id: 'u-2', name: 'Siti' },
      accessToken: 'token-register',
    });
    vi.mocked(authApi.logout).mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper('/login'),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.user).toBeNull();

    await act(async () => {
      await result.current.login({ email: 'demo@ya.id', password: '12345678' });
    });
    expect(getAccessToken()).toBe('token-login');
    expect(result.current.user).toEqual(SAMPLE_USER);

    await act(async () => {
      await result.current.register({
        name: 'Siti',
        email: 'siti@ya.id',
        password: 'password123',
      });
    });
    expect(getAccessToken()).toBe('token-register');
    expect(result.current.user?.name).toBe('Siti');

    await act(async () => {
      await result.current.logout();
    });
    expect(getAccessToken()).toBeNull();
    expect(result.current.user).toBeNull();
  });

  it('menetapkan sessionMessage saat notifyUnauthorized dipanggil dan dapat menghapusnya', async () => {
    setAccessToken('valid-token');
    vi.mocked(authApi.getMe).mockResolvedValue({ user: SAMPLE_USER });

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper('/'),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      notifyUnauthorized('Token kedaluwarsa.');
    });

    expect(result.current.user).toBeNull();
    expect(result.current.sessionMessage).toBe('Token kedaluwarsa.');
    expect(getAccessToken()).toBeNull();

    act(() => {
      result.current.clearSessionMessage();
    });
    expect(result.current.sessionMessage).toBeNull();
  });
});
