import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '../src/App';
import { setAccessToken } from '../src/api/client';
import { DEMO_USER_ID } from '../src/api/mock/data';

function renderAuthenticatedDashboard() {
  setAccessToken(`mock-jwt-token:${DEMO_USER_ID}`);
  return render(
    <MemoryRouter initialEntries={['/']}>
      <AppRoutes />
    </MemoryRouter>
  );
}

describe('Alur Dashboard (CRUD Tugas & Kategori dengan Mock)', () => {
  it('memvalidasi judul kosong lalu berhasil membuat tugas baru (US-5)', async () => {
    const user = userEvent.setup();
    renderAuthenticatedDashboard();

    await screen.findByText('Selesaikan laporan praktikum basis data');

    await user.click(screen.getByRole('button', { name: '+ Buat Tugas' }));
    await user.click(screen.getByRole('button', { name: 'Simpan Tugas' }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Judul tugas wajib diisi (1 sampai 120 karakter).'
    );

    const formSection = screen
      .getByRole('heading', { name: 'Buat Tugas Baru' })
      .closest('section');
    expect(formSection).not.toBeNull();
    if (!formSection) return;

    await user.type(
      within(formSection).getByLabelText(/^Judul tugas/i),
      'Pelajari cara kerja JWT dan bcrypt'
    );
    await user.selectOptions(
      within(formSection).getByLabelText('Prioritas'),
      'tinggi'
    );
    await user.click(
      within(formSection).getByRole('button', { name: 'Simpan Tugas' })
    );

    expect(
      await screen.findByText('Pelajari cara kerja JWT dan bcrypt')
    ).toBeInTheDocument();
  });

  it('menghapus tugas setelah konfirmasi dialog (US-8)', async () => {
    const user = userEvent.setup();
    renderAuthenticatedDashboard();

    const targetTitle = 'Beli pulsa dan bayar listrik kos';
    await screen.findByText(targetTitle);

    const taskItem = screen.getByText(targetTitle).closest('li');
    expect(taskItem).not.toBeNull();
    if (!taskItem) return;

    await user.click(within(taskItem).getByRole('button', { name: 'Hapus' }));

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('Hapus Tugas?');
    await user.click(within(dialog).getByRole('button', { name: 'Ya, Hapus' }));

    expect(screen.queryByText(targetTitle)).not.toBeInTheDocument();
  });

  it('menghapus kategori tidak menghapus tugasnya dan mengubahnya menjadi tanpa kategori (US-10)', async () => {
    const user = userEvent.setup();
    renderAuthenticatedDashboard();

    await screen.findByText('Selesaikan laporan praktikum basis data');

    await user.click(
      screen.getByRole('button', { name: 'Hapus kategori Kuliah' })
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent(
      'tidak akan ikut terhapus dan akan berubah menjadi tanpa kategori'
    );

    await user.click(within(dialog).getByRole('button', { name: 'Ya, Hapus' }));

    const taskTitle = await screen.findByText(
      'Selesaikan laporan praktikum basis data'
    );
    const taskItem = taskTitle.closest('li');
    expect(taskItem).not.toBeNull();
    if (!taskItem) return;

    expect(within(taskItem).getByText('Tanpa kategori')).toBeInTheDocument();
  });

  it('menampilkan Hero Summary Card dengan progress bar dan metrik yang terbarui saat status berubah', async () => {
    const user = userEvent.setup();
    renderAuthenticatedDashboard();

    await screen.findByText('Selesaikan laporan praktikum basis data');

    expect(screen.getByText('Halo, Budi Santoso')).toBeInTheDocument();
    const progressBar = screen.getByRole('progressbar', {
      name: 'Progres penyelesaian tugas',
    });
    expect(progressBar).toHaveAttribute('aria-valuenow', '0');

    const statusSelect = screen.getByLabelText(
      'Ubah status untuk Selesaikan laporan praktikum basis data'
    );
    await user.selectOptions(statusSelect, 'done');

    expect(
      await screen.findByRole('progressbar', {
        name: 'Progres penyelesaian tugas',
      })
    ).toHaveAttribute('aria-valuenow', '50');
  });

  it('memperbarui atribut aria-pressed saat pil kategori dipilih', async () => {
    const user = userEvent.setup();
    renderAuthenticatedDashboard();

    await screen.findByText('Selesaikan laporan praktikum basis data');

    const allCategoryBtn = screen.getByRole('button', {
      name: 'Semua kategori',
    });
    const kuliahBtn = screen.getByRole('button', { name: /^Kuliah\b/i });

    expect(allCategoryBtn).toHaveAttribute('aria-pressed', 'true');
    expect(kuliahBtn).toHaveAttribute('aria-pressed', 'false');

    await user.click(kuliahBtn);

    expect(kuliahBtn).toHaveAttribute('aria-pressed', 'true');
    expect(allCategoryBtn).toHaveAttribute('aria-pressed', 'false');
  });

  it('memfokuskan tombol Batal saat dialog hapus terbuka dan mengembalikan fokus ke pemicu saat Escape', async () => {
    const user = userEvent.setup();
    renderAuthenticatedDashboard();

    const targetTitle = 'Selesaikan laporan praktikum basis data';
    await screen.findByText(targetTitle);

    const taskItem = screen.getByText(targetTitle).closest('li');
    expect(taskItem).not.toBeNull();
    if (!taskItem) return;

    const deleteButton = within(taskItem).getByRole('button', {
      name: 'Hapus',
    });
    await user.click(deleteButton);

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('button', { name: 'Batal' })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(deleteButton).toHaveFocus();
  });
});
