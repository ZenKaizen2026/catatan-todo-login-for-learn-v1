import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '../src/App';
import { clearAccessToken, setAccessToken } from '../src/api/client';
import { DEMO_USER_ID } from '../src/api/mock/data';

describe('NotFoundPage (404)', () => {
  it('menampilkan halaman 404 dengan tautan masuk dan daftar saat belum login', async () => {
    const user = userEvent.setup();
    clearAccessToken();

    render(
      <MemoryRouter initialEntries={['/halaman-tidak-ada']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', { name: 'Halaman Tidak Ditemukan' })
    ).toBeInTheDocument();
    expect(screen.getByText('Kode Error 404')).toBeInTheDocument();

    const loginLink = await screen.findByRole('link', {
      name: 'Masuk ke Akun',
    });
    expect(loginLink).toHaveAttribute('href', '/login');
    expect(
      screen.getByRole('link', { name: 'Daftar Akun' })
    ).toHaveAttribute('href', '/register');

    await user.click(loginLink);
    expect(
      await screen.findByRole('heading', { name: /Masuk ke Catatan/i })
    ).toBeInTheDocument();
  });

  it('menampilkan tautan kembali ke dashboard saat sudah login', async () => {
    const user = userEvent.setup();
    setAccessToken(`mock-jwt-token:${DEMO_USER_ID}`);

    render(
      <MemoryRouter initialEntries={['/rute-asal-ketik']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', { name: 'Halaman Tidak Ditemukan' })
    ).toBeInTheDocument();

    const dashboardLink = await screen.findByRole('link', {
      name: 'Kembali ke Dashboard',
    });
    expect(dashboardLink).toHaveAttribute('href', '/');

    await user.click(dashboardLink);
    expect(
      await screen.findByRole('heading', { name: 'Daftar Tugas' })
    ).toBeInTheDocument();
  });
});
