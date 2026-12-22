import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TaskList } from '../src/components/TaskList';
import type { PaginationMeta, Task } from '../src/types/api';

const SAMPLE_TASKS: Task[] = [
  {
    id: '770e8400-e29b-41d4-a716-446655440102',
    title: 'Selesaikan laporan praktikum basis data',
    description: 'Tambahkan ERD dan hasil uji query index.',
    status: 'doing',
    priority: 'tinggi',
    dueDate: '2026-11-28T16:59:00.000Z',
    categoryId: '660e8400-e29b-41d4-a716-446655440010',
    category: {
      id: '660e8400-e29b-41d4-a716-446655440010',
      name: 'Kuliah',
    },
    createdAt: '2026-11-24T11:00:00.000Z',
    updatedAt: '2026-11-24T11:30:00.000Z',
  },
];

const DEFAULT_META: PaginationMeta = {
  page: 1,
  limit: 10,
  totalItems: 1,
  totalPages: 1,
};

function createBaseProps() {
  return {
    tasks: SAMPLE_TASKS,
    meta: DEFAULT_META,
    isLoading: false,
    error: null as string | null,
    hasActiveFilters: false,
    onRetry: vi.fn(),
    onCreateFirst: vi.fn(),
    onResetFilters: vi.fn(),
    onStatusChange: vi.fn(),
    onEdit: vi.fn(),
    onDeleteRequest: vi.fn(),
    onPageChange: vi.fn(),
  };
}

describe('TaskList', () => {
  it('menampilkan keadaan memuat (loading)', () => {
    const props = createBaseProps();
    render(<TaskList {...props} isLoading={true} tasks={[]} />);

    expect(screen.getByRole('status')).toHaveTextContent(
      'Memuat daftar tugas...'
    );
  });

  it('menampilkan keadaan error dan memanggil onRetry saat tombol Coba Lagi diklik', async () => {
    const user = userEvent.setup();
    const props = createBaseProps();
    render(
      <TaskList
        {...props}
        tasks={[]}
        error="Gagal terhubung ke server."
      />
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Gagal terhubung ke server.'
    );
    await user.click(screen.getByRole('button', { name: 'Coba Lagi' }));
    expect(props.onRetry).toHaveBeenCalledTimes(1);
  });

  it('menampilkan keadaan kosong dengan ajakan membuat tugas pertama', async () => {
    const user = userEvent.setup();
    const props = createBaseProps();
    render(<TaskList {...props} tasks={[]} meta={{ ...DEFAULT_META, totalItems: 0, totalPages: 0 }} />);

    expect(screen.getByText('Belum ada tugas')).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Buat Tugas Pertama' })
    );
    expect(props.onCreateFirst).toHaveBeenCalledTimes(1);
  });

  it('menampilkan keadaan kosong saat filter aktif dengan tombol Reset Filter', async () => {
    const user = userEvent.setup();
    const props = createBaseProps();
    render(
      <TaskList
        {...props}
        tasks={[]}
        hasActiveFilters={true}
        meta={{ ...DEFAULT_META, totalItems: 0, totalPages: 0 }}
      />
    );

    expect(
      screen.getByText('Tidak ada tugas yang cocok dengan filter')
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset Filter' }));
    expect(props.onResetFilters).toHaveBeenCalledTimes(1);
  });

  it('menampilkan item tugas, mendukung ubah status, edit, hapus, dan pagination', async () => {
    const user = userEvent.setup();
    const props = createBaseProps();
    const multiPageMeta: PaginationMeta = {
      page: 1,
      limit: 10,
      totalItems: 15,
      totalPages: 2,
    };

    render(<TaskList {...props} meta={multiPageMeta} />);

    expect(
      screen.getByText('Selesaikan laporan praktikum basis data')
    ).toBeInTheDocument();
    expect(screen.getByText('Kuliah')).toBeInTheDocument();

    const statusSelect = screen.getByLabelText(
      'Ubah status untuk Selesaikan laporan praktikum basis data'
    );
    await user.selectOptions(statusSelect, 'done');
    expect(props.onStatusChange).toHaveBeenCalledWith(SAMPLE_TASKS[0], 'done');

    await user.click(screen.getByRole('button', { name: 'Ubah' }));
    expect(props.onEdit).toHaveBeenCalledWith(SAMPLE_TASKS[0]);

    await user.click(screen.getByRole('button', { name: 'Hapus' }));
    expect(props.onDeleteRequest).toHaveBeenCalledWith(SAMPLE_TASKS[0]);

    expect(screen.getByText('Halaman 1 dari 2')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Berikutnya' }));
    expect(props.onPageChange).toHaveBeenCalledWith(2);
  });

  it('menjaga daftar tugas tetap tampil dengan aria-busy dan badge Memperbarui saat isRefreshing aktif', () => {
    const props = createBaseProps();
    render(<TaskList {...props} isRefreshing={true} />);

    const section = screen.getByRole('region', { name: 'Daftar tugas' });
    expect(section).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Memperbarui...');
    expect(
      screen.getByText('Selesaikan laporan praktikum basis data')
    ).toBeInTheDocument();
  });
});
