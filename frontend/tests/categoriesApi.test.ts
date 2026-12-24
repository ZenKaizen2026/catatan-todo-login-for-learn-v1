import { afterEach, describe, expect, it, vi } from 'vitest';
import * as categoriesApi from '../src/api/categories';
import * as client from '../src/api/client';
import * as mockStore from '../src/api/mock/store';
import { DEMO_USER_ID } from '../src/api/mock/data';
import type { Category } from '../src/types/api';

const SAMPLE_CATEGORY: Category = {
  id: 'cat-1',
  name: 'Kuliah',
  taskCount: 2,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
};

describe('API Categories (categories.ts)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('memanggil endpoint REST /api/categories dengan benar saat mode non-mock', async () => {
    vi.stubEnv('VITE_USE_MOCK', 'false');

    const apiSpy = vi
      .spyOn(client, 'apiRequest')
      .mockResolvedValueOnce({ data: [SAMPLE_CATEGORY] })
      .mockResolvedValueOnce({ data: SAMPLE_CATEGORY })
      .mockResolvedValueOnce({
        data: { ...SAMPLE_CATEGORY, name: 'Proyek' },
      })
      .mockResolvedValueOnce(undefined);

    await expect(categoriesApi.getCategories()).resolves.toEqual({
      data: [SAMPLE_CATEGORY],
    });
    expect(apiSpy).toHaveBeenNthCalledWith(1, '/api/categories', {
      method: 'GET',
    });

    await expect(
      categoriesApi.createCategory({ name: 'Kuliah' })
    ).resolves.toEqual({ data: SAMPLE_CATEGORY });
    expect(apiSpy).toHaveBeenNthCalledWith(2, '/api/categories', {
      method: 'POST',
      body: JSON.stringify({ name: 'Kuliah' }),
    });

    await expect(
      categoriesApi.updateCategory('cat/1', { name: 'Proyek' })
    ).resolves.toEqual({
      data: { ...SAMPLE_CATEGORY, name: 'Proyek' },
    });
    expect(apiSpy).toHaveBeenNthCalledWith(3, '/api/categories/cat%2F1', {
      method: 'PATCH',
      body: JSON.stringify({ name: 'Proyek' }),
    });

    await expect(categoriesApi.deleteCategory('cat/1')).resolves.toBeUndefined();
    expect(apiSpy).toHaveBeenNthCalledWith(4, '/api/categories/cat%2F1', {
      method: 'DELETE',
    });
  });

  it('mendelegasikan permintaan kategori ke mockStore saat VITE_USE_MOCK=true', async () => {
    vi.stubEnv('VITE_USE_MOCK', 'true');
    client.setAccessToken(`mock-jwt-token:${DEMO_USER_ID}`);
    const mockSpy = vi.spyOn(mockStore, 'mockGetCategories');

    const result = await categoriesApi.getCategories();

    expect(mockSpy).toHaveBeenCalledTimes(1);
    expect(result.data.length).toBeGreaterThan(0);
  });
});
