import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '../src/App';
import { setAccessToken } from '../src/api/client';

describe('LoginPage & Autentikasi', () => {
  it('menampilkan error validasi sisi klien jika email atau password kosong', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/login']}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: 'Masuk' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Masukkan alamat email yang valid.'
    );

    await user.type(screen.getByLabelText('Email'), 'budi@contoh.id');
    await user.click(screen.getByRole('button', { name: 'Masuk' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Password wajib diisi.'
    );
  });

  it('menampilkan pesan error generik saat kredensial salah', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/login']}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText('Email'), 'budi@contoh.id');
    await user.type(screen.getByLabelText('Password'), 'password-salah');
    await user.click(screen.getByRole('button', { name: 'Masuk' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email atau password salah.'
    );
  });

  it('berhasil login dengan akun demo dan menampilkan dashboard tugas', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/login']}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText('Email'), 'budi@contoh.id');
    await user.type(screen.getByLabelText('Password'), 'rahasia123');
    await user.click(screen.getByRole('button', { name: 'Masuk' }));

    expect(
      await screen.findByRole('heading', { name: 'Daftar Tugas' })
    ).toBeInTheDocument();
    expect(
      await screen.findByText('Selesaikan laporan praktikum basis data')
    ).toBeInTheDocument();
  });

  it('mengarahkan ke halaman login dengan pesan jelas jika sesi kedaluwarsa (US-4)', async () => {
    setAccessToken('expired-token');

    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', { name: /Masuk ke Catatan/i })
    ).toBeInTheDocument();
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Sesi Anda telah berakhir. Silakan login kembali.'
    );
  });
});
