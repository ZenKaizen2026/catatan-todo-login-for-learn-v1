import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CategoryManager } from '../src/components/CategoryManager';
import type { Category } from '../src/types/api';

const sampleCategories: Category[] = [
  {
    id: 'cat-1',
    name: 'Kuliah',
    taskCount: 3,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  },
];

describe('CategoryManager', () => {
  it('memvalidasi nama kategori kosong lalu memanggil onCreate dengan nama yang di-trim', async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn().mockResolvedValue(undefined);

    render(
      <CategoryManager
        categories={sampleCategories}
        selectedCategoryId=""
        isLoading={false}
        error={null}
        onSelectCategory={vi.fn()}
        onRetry={vi.fn()}
        onCreate={onCreate}
        onUpdate={vi.fn()}
        onDeleteRequest={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Tambah' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Nama kategori wajib diisi (1 sampai 50 karakter).'
    );
    expect(onCreate).not.toHaveBeenCalled();

    const input = screen.getByLabelText('Nama kategori baru');
    await user.type(input, '  Belanja  ');
    await user.click(screen.getByRole('button', { name: 'Tambah' }));

    expect(onCreate).toHaveBeenCalledWith('Belanja');
    expect(input).toHaveValue('');
  });

  it('mendukung ubah nama kategori secara inline dan validasi nama kosong', async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn().mockResolvedValue(undefined);

    render(
      <CategoryManager
        categories={sampleCategories}
        selectedCategoryId=""
        isLoading={false}
        error={null}
        onSelectCategory={vi.fn()}
        onRetry={vi.fn()}
        onCreate={vi.fn()}
        onUpdate={onUpdate}
        onDeleteRequest={vi.fn()}
      />
    );

    await user.click(
      screen.getByRole('button', { name: 'Ubah kategori Kuliah' })
    );

    const editInput = screen.getByLabelText('Ubah nama kategori Kuliah');
    await user.clear(editInput);
    await user.click(screen.getByRole('button', { name: 'Simpan' }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Nama kategori wajib diisi (1 sampai 50 karakter).'
    );
    expect(onUpdate).not.toHaveBeenCalled();

    await user.type(editInput, '  Tugas Akhir  ');
    await user.click(screen.getByRole('button', { name: 'Simpan' }));

    expect(onUpdate).toHaveBeenCalledWith('cat-1', 'Tugas Akhir');
    expect(
      screen.queryByLabelText('Ubah nama kategori Kuliah')
    ).not.toBeInTheDocument();
  });

  it('menampilkan state loading, empty, dan error dengan tombol Coba Lagi', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    const { rerender } = render(
      <CategoryManager
        categories={[]}
        selectedCategoryId=""
        isLoading={true}
        error={null}
        onSelectCategory={vi.fn()}
        onRetry={onRetry}
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDeleteRequest={vi.fn()}
      />
    );

    expect(screen.getByRole('status')).toHaveTextContent('Memuat kategori...');

    rerender(
      <CategoryManager
        categories={[]}
        selectedCategoryId=""
        isLoading={false}
        error="Gagal memuat kategori."
        onSelectCategory={vi.fn()}
        onRetry={onRetry}
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDeleteRequest={vi.fn()}
      />
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Gagal memuat kategori.'
    );
    await user.click(screen.getByRole('button', { name: 'Coba Lagi' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('memfokuskan input edit inline saat Ubah diklik dan membatalkan edit saat Escape ditekan', async () => {
    const user = userEvent.setup();

    render(
      <CategoryManager
        categories={sampleCategories}
        selectedCategoryId=""
        isLoading={false}
        error={null}
        onSelectCategory={vi.fn()}
        onRetry={vi.fn()}
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDeleteRequest={vi.fn()}
      />
    );

    await user.click(
      screen.getByRole('button', { name: 'Ubah kategori Kuliah' })
    );

    const editInput = screen.getByLabelText('Ubah nama kategori Kuliah');
    expect(editInput).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(
      screen.queryByLabelText('Ubah nama kategori Kuliah')
    ).not.toBeInTheDocument();
  });
});
