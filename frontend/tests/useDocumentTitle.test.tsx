import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '../src/App';
import { clearAccessToken, setAccessToken } from '../src/api/client';
import { DEMO_USER_ID } from '../src/api/mock/data';
import {
  BASE_DOCUMENT_TITLE,
  resolveDocumentTitle,
  useDocumentTitle,
} from '../src/hooks/useDocumentTitle';

function TitleTester({ pageTitle }: { pageTitle?: string }) {
  useDocumentTitle(pageTitle);
  return <span>Halaman uji</span>;
}

describe('useDocumentTitle & Judul Halaman Per Rute', () => {
  afterEach(() => {
    clearAccessToken();
    document.title = BASE_DOCUMENT_TITLE;
  });

  it('memetakan pathname rute dikenal dan fallback 404 dengan konsisten', () => {
    expect(resolveDocumentTitle('/')).toBe('Dashboard Tugas');
    expect(resolveDocumentTitle('/login')).toBe('Masuk ke Akun');
    expect(resolveDocumentTitle('/register')).toBe('Daftar Akun Baru');
    expect(resolveDocumentTitle('/rute-tidak-dikenal')).toBe(
      'Halaman Tidak Ditemukan (404)'
    );
  });

  it('mengatur document.title saat mount dan memulihkan judul dasar saat unmount', () => {
    const { rerender, unmount } = render(
      <TitleTester pageTitle="Masuk ke Akun" />
    );
    expect(document.title).toBe('Masuk ke Akun — Catatan & To-do');

    rerender(<TitleTester pageTitle="   " />);
    expect(document.title).toBe('Catatan & To-do');

    unmount();
    expect(document.title).toBe('Catatan & To-do');
  });

  it('memperbarui document.title otomatis sesuai rute di AppRoutes', async () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/register']}>
        <AppRoutes />
      </MemoryRouter>
    );
    expect(document.title).toBe('Daftar Akun Baru — Catatan & To-do');
    unmount();

    setAccessToken(`mock-jwt-token:${DEMO_USER_ID}`);
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );
    expect(
      await screen.findByRole('heading', { name: 'Daftar Tugas' })
    ).toBeInTheDocument();
    expect(document.title).toBe('Dashboard Tugas — Catatan & To-do');
  });
});
