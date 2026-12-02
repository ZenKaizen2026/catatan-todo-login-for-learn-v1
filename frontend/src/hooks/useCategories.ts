import { useCallback, useEffect, useState } from 'react';
import * as categoriesApi from '../api/categories';
import { getErrorMessage } from '../api/client';
import type { Category, CategoryRequest } from '../types/api';

export interface UseCategoriesResult {
  categories: Category[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  createCategory: (payload: CategoryRequest) => Promise<Category>;
  updateCategory: (id: string, payload: CategoryRequest) => Promise<Category>;
  deleteCategory: (id: string) => Promise<void>;
}

export function useCategories(): UseCategoriesResult {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await categoriesApi.getCategories();
      setCategories(response.data);
    } catch (err) {
      setError(
        getErrorMessage(err, 'Gagal memuat daftar kategori. Silakan coba lagi.')
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  const createCategory = useCallback(
    async (payload: CategoryRequest): Promise<Category> => {
      const response = await categoriesApi.createCategory(payload);
      await fetchCategories();
      return response.data;
    },
    [fetchCategories]
  );

  const updateCategory = useCallback(
    async (id: string, payload: CategoryRequest): Promise<Category> => {
      const response = await categoriesApi.updateCategory(id, payload);
      await fetchCategories();
      return response.data;
    },
    [fetchCategories]
  );

  const deleteCategory = useCallback(
    async (id: string): Promise<void> => {
      await categoriesApi.deleteCategory(id);
      await fetchCategories();
    },
    [fetchCategories]
  );

  return {
    categories,
    isLoading,
    error,
    refetch: fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
  };
}
