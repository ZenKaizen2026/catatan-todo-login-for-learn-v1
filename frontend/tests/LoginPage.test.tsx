import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '../src/App';
import { setAccessToken } from '../src/api/client';

describe('LoginPage & Autentikasi', () => {
  it('menampilkan error validasi inline per-field jika email atau password tidak valid', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/login']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');

    await user.click(screen.getByRole('button', { name: 'Masuk' }));

    expect(emailInput).toHaveAttribute('aria-invalid', 'true');
    expect(emailInput).toHaveAccessibleDescription('Format email tidak valid.');
    expect(passwordInput).toHaveAttribute('aria-invalid', 'true');
    expect(passwordInput).toHaveAccessibleDescription('Password wajib diisi.');

    await user.type(emailInput, 'demo@ya.id');
    expect(emailInput).toHaveAttribute('aria-invalid', 'false');
    expect(
      screen.queryByText('Format email tidak valid.')
    ).not.toBeInTheDocument();
    expect(passwordInput).toHaveAttribute('aria-invalid', 'true');
  });

  it('menampilkan pesan error generik saat kredensial salah', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/login']}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText('Email'), 'demo@ya.id');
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

    expect(screen.getByText('demo@ya.id')).toBeInTheDocument();
    expect(screen.getByText('12345678')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Email'), 'demo@ya.id');
    await user.type(screen.getByLabelText('Password'), '12345678');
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

  it('dapat menampilkan dan menyembunyikan password di halaman login tanpa mengirim form', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/login']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const passwordInput = screen.getByLabelText('Password');
    expect(passwordInput).toHaveAttribute('type', 'password');

    const showButton = screen.getByRole('button', {
      name: 'Tampilkan kata sandi',
    });
    expect(showButton).toHaveAttribute('aria-pressed', 'false');

    await user.click(showButton);
    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    const hideButton = screen.getByRole('button', {
      name: 'Sembunyikan kata sandi',
    });
    expect(hideButton).toHaveAttribute('aria-pressed', 'true');

    await user.click(hideButton);
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('dapat menampilkan dan menyembunyikan password di halaman daftar', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/register']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const passwordInput = screen.getByLabelText('Password');
    expect(passwordInput).toHaveAttribute('type', 'password');

    await user.click(
      screen.getByRole('button', { name: 'Tampilkan kata sandi' })
    );
    expect(passwordInput).toHaveAttribute('type', 'text');

    await user.click(
      screen.getByRole('button', { name: 'Sembunyikan kata sandi' })
    );
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('menampilkan error validasi inline per-field pada halaman daftar dan menghapusnya saat diubah', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/register']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const nameInput = screen.getByLabelText('Nama lengkap');
    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');

    await user.click(screen.getByRole('button', { name: 'Daftar' }));

    expect(nameInput).toHaveAttribute('aria-invalid', 'true');
    expect(nameInput).toHaveAccessibleDescription(
      'Nama wajib diisi (1 sampai 100 karakter).'
    );
    expect(emailInput).toHaveAttribute('aria-invalid', 'true');
    expect(emailInput).toHaveAccessibleDescription('Format email tidak valid.');
    expect(passwordInput).toHaveAttribute('aria-invalid', 'true');
    expect(passwordInput).toHaveAccessibleDescription(
      'Password minimal 8 karakter.'
    );

    await user.type(nameInput, 'Budi Santoso');
    expect(nameInput).toHaveAttribute('aria-invalid', 'false');
    expect(
      screen.queryByText('Nama wajib diisi (1 sampai 100 karakter).')
    ).not.toBeInTheDocument();
  });
});
