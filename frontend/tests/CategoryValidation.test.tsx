import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../src/api/client';
import { CategoryManager } from '../src/components/CategoryManager';
import type { Category } from '../src/types/api';

const sampleCategories: Category[] = [
  {
    id: 'cat-1',
    name: 'Kuliah',
    taskCount: 2,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  },
];

describe('CategoryManager validasi inline & a11y', () => {
  it('menandai aria-invalid dan aria-describedby pada form tambah lalu menghapusnya saat mengetik', async () => {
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

    const input = screen.getByLabelText('Nama kategori baru');
    expect(input).toHaveAttribute('aria-invalid', 'false');

    await user.click(screen.getByRole('button', { name: 'Tambah' }));
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveClass('input-error');
    expect(input).toHaveAccessibleDescription(
      'Nama kategori wajib diisi (1 sampai 50 karakter).'
    );
    expect(onCreate).not.toHaveBeenCalled();

    await user.type(input, 'Kerja');
    expect(input).toHaveAttribute('aria-invalid', 'false');
    expect(input).not.toHaveClass('input-error');
    expect(
      screen.queryByText('Nama kategori wajib diisi (1 sampai 50 karakter).')
    ).not.toBeInTheDocument();
  });

  it('menandai aria-invalid pada form ubah inline dan membersihkan error saat mengetik', async () => {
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

    expect(editInput).toHaveAttribute('aria-invalid', 'true');
    expect(editInput).toHaveClass('input-error');
    expect(editInput).toHaveAccessibleDescription(
      'Nama kategori wajib diisi (1 sampai 50 karakter).'
    );
    expect(onUpdate).not.toHaveBeenCalled();

    await user.type(editInput, 'Belajar');
    expect(editInput).toHaveAttribute('aria-invalid', 'false');
    expect(editInput).not.toHaveClass('input-error');
  });

  it('menampilkan error duplikat dari server dengan aria-invalid aktif pada input tambah', async () => {
    const user = userEvent.setup();
    const onCreate = vi
      .fn()
      .mockRejectedValue(
        new ApiError(409, 'CONFLICT', 'Nama kategori sudah digunakan.')
      );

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

    const input = screen.getByLabelText('Nama kategori baru');
    await user.type(input, 'Kuliah');
    await user.click(screen.getByRole('button', { name: 'Tambah' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Nama kategori sudah digunakan.'
    );
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });
});
