import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Layout } from '../src/components/Layout';
import type { User } from '../src/types/api';

function makeUser(name: string): User {
  return {
    id: 'user-1',
    name,
    email: 'budi@contoh.id',
    createdAt: '2026-12-01T00:00:00.000Z',
  };
}

describe('Layout', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('menghitung inisial avatar dari nama pengguna secara tepat', () => {
    const { rerender } = render(
      <Layout user={makeUser('Budi Santoso Pratama')} onLogout={vi.fn()}>
        <p>Konten</p>
      </Layout>
    );
    expect(screen.getByText('BP')).toBeInTheDocument();

    rerender(
      <Layout user={makeUser('Siti')} onLogout={vi.fn()}>
        <p>Konten</p>
      </Layout>
    );
    expect(screen.getByText('S')).toBeInTheDocument();

    rerender(
      <Layout user={makeUser('   ')} onLogout={vi.fn()}>
        <p>Konten</p>
      </Layout>
    );
    expect(screen.getByText('U')).toBeInTheDocument();
  });

  it('menampilkan badge Mode Mock sesuai env dan memanggil onLogout saat tombol Keluar diklik', async () => {
    const user = userEvent.setup();
    const onLogout = vi.fn().mockResolvedValue(undefined);
    vi.stubEnv('VITE_USE_MOCK', 'true');

    const { rerender } = render(
      <Layout user={makeUser('Budi Santoso')} onLogout={onLogout}>
        <p>Isi Dashboard</p>
      </Layout>
    );

    expect(screen.getByText('Mode Mock')).toBeInTheDocument();
    expect(screen.getByText('Isi Dashboard')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Keluar' }));
    expect(onLogout).toHaveBeenCalledTimes(1);

    vi.stubEnv('VITE_USE_MOCK', 'false');
    rerender(
      <Layout user={makeUser('Budi Santoso')} onLogout={onLogout}>
        <p>Isi Dashboard</p>
      </Layout>
    );
    expect(screen.queryByText('Mode Mock')).not.toBeInTheDocument();
  });

  it('menyediakan skip-link ke landmark main untuk navigasi keyboard', () => {
    render(
      <Layout user={makeUser('Budi Santoso')} onLogout={vi.fn()}>
        <p>Konten utama</p>
      </Layout>
    );

    const skipLink = screen.getByRole('link', {
      name: 'Lewati ke konten utama',
    });
    expect(skipLink).toHaveAttribute('href', '#main-content');

    const mainRegion = screen.getByRole('main');
    expect(mainRegion).toHaveAttribute('id', 'main-content');
    expect(mainRegion).toHaveAttribute('tabindex', '-1');
  });
});
