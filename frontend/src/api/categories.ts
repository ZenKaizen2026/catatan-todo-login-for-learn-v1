import type {
  CategoryListResponse,
  CategoryRequest,
  CategoryResponse,
} from '../types/api';
import { apiRequest, isMockMode } from './client';
import {
  mockCreateCategory,
  mockDeleteCategory,
  mockGetCategories,
  mockUpdateCategory,
} from './mock/store';

export async function getCategories(): Promise<CategoryListResponse> {
  if (isMockMode()) {
    return mockGetCategories();
  }
  return apiRequest<CategoryListResponse>('/api/categories', {
    method: 'GET',
  });
}

export async function createCategory(
  payload: CategoryRequest
): Promise<CategoryResponse> {
  if (isMockMode()) {
    return mockCreateCategory(payload);
  }
  return apiRequest<CategoryResponse>('/api/categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateCategory(
  id: string,
  payload: CategoryRequest
): Promise<CategoryResponse> {
  if (isMockMode()) {
    return mockUpdateCategory(id, payload);
  }
  return apiRequest<CategoryResponse>(
    `/api/categories/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }
  );
}

export async function deleteCategory(id: string): Promise<void> {
  if (isMockMode()) {
    return mockDeleteCategory(id);
  }
  await apiRequest<void>(`/api/categories/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
