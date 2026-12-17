import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as categoriesApi from '../src/api/categories';
import { useCategories } from '../src/hooks/useCategories';
import type { Category } from '../src/types/api';

vi.mock('../src/api/categories', () => ({
  getCategories: vi.fn(),
  createCategory: vi.fn(),
  updateCategory: vi.fn(),
  deleteCategory: vi.fn(),
}));

const sampleCategory: Category = {
  id: 'cat-1',
  name: 'Kuliah',
  taskCount: 2,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
};

describe('useCategories hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('memuat kategori dan memuat ulang daftar setelah create, update, dan delete', async () => {
    vi.mocked(categoriesApi.getCategories).mockResolvedValue({
      data: [sampleCategory],
    });
    vi.mocked(categoriesApi.createCategory).mockResolvedValue({
      data: { ...sampleCategory, id: 'cat-2', name: 'Pribadi', taskCount: 0 },
    });
    vi.mocked(categoriesApi.updateCategory).mockResolvedValue({
      data: { ...sampleCategory, name: 'Kerja' },
    });
    vi.mocked(categoriesApi.deleteCategory).mockResolvedValue(undefined);

    const { result } = renderHook(() => useCategories());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.categories).toEqual([sampleCategory]);

    await act(async () => {
      await result.current.createCategory({ name: 'Pribadi' });
      await result.current.updateCategory('cat-1', { name: 'Kerja' });
      await result.current.deleteCategory('cat-1');
    });

    expect(categoriesApi.createCategory).toHaveBeenCalledWith({
      name: 'Pribadi',
    });
    expect(categoriesApi.updateCategory).toHaveBeenCalledWith('cat-1', {
      name: 'Kerja',
    });
    expect(categoriesApi.deleteCategory).toHaveBeenCalledWith('cat-1');
    expect(categoriesApi.getCategories).toHaveBeenCalledTimes(4);
  });

  it('menangani error muat kategori dan pulih saat refetch berhasil', async () => {
    vi.mocked(categoriesApi.getCategories)
      .mockRejectedValueOnce(new Error('Koneksi database gagal.'))
      .mockResolvedValueOnce({ data: [sampleCategory] });

    const { result } = renderHook(() => useCategories());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.error).toBe('Koneksi database gagal.');
    expect(result.current.categories).toEqual([]);

    await act(async () => {
      await result.current.refetch();
    });

    expect(result.current.error).toBeNull();
    expect(result.current.categories).toEqual([sampleCategory]);
  });
});
