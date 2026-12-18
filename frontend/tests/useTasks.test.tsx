import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as tasksApi from '../src/api/tasks';
import { useTasks } from '../src/hooks/useTasks';
import type { Task } from '../src/types/api';

vi.mock('../src/api/tasks', () => ({
  getTasks: vi.fn(),
  createTask: vi.fn(),
  updateTask: vi.fn(),
  deleteTask: vi.fn(),
}));

function makeTask(id: string, title = 'Tugas 1'): Task {
  return {
    id,
    title,
    description: null,
    status: 'todo',
    priority: 'sedang',
    dueDate: null,
    categoryId: null,
    category: null,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  };
}

describe('useTasks hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('memuat daftar tugas, mereset page ke 1 saat filter berubah, dan menangani resetFilters', async () => {
    vi.mocked(tasksApi.getTasks).mockResolvedValue({
      data: [makeTask('t-1')],
      meta: { page: 1, limit: 10, totalItems: 1, totalPages: 1 },
    });

    const { result } = renderHook(() => useTasks(10));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.tasks).toHaveLength(1);
    expect(result.current.hasActiveFilters).toBe(false);

    act(() => {
      result.current.setPage(3);
    });
    await waitFor(() => expect(result.current.page).toBe(3));

    act(() => {
      result.current.setFilters({ q: 'Prisma' });
    });
    await waitFor(() => expect(result.current.page).toBe(1));
    expect(result.current.hasActiveFilters).toBe(true);

    act(() => {
      result.current.resetFilters();
    });
    await waitFor(() => expect(result.current.hasActiveFilters).toBe(false));
    expect(result.current.filters).toEqual({
      q: '',
      status: '',
      priority: '',
      categoryId: '',
    });
  });

  it('mundur ke halaman sebelumnya ketika item terakhir di halaman > 1 dihapus', async () => {
    vi.mocked(tasksApi.getTasks).mockResolvedValue({
      data: [makeTask('t-last')],
      meta: { page: 2, limit: 10, totalItems: 11, totalPages: 2 },
    });
    vi.mocked(tasksApi.deleteTask).mockResolvedValue(undefined);

    const { result } = renderHook(() => useTasks(10));
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.setPage(2);
    });
    await waitFor(() => expect(result.current.page).toBe(2));

    await act(async () => {
      await result.current.deleteTask('t-last');
    });

    expect(tasksApi.deleteTask).toHaveBeenCalledWith('t-last');
    expect(result.current.page).toBe(1);
  });

  it('menyimpan pesan error ketika pengambilan daftar tugas gagal', async () => {
    vi.mocked(tasksApi.getTasks).mockRejectedValue(
      new Error('Server tidak merespons.')
    );

    const { result } = renderHook(() => useTasks(10));
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.error).toBe('Server tidak merespons.');
    expect(result.current.tasks).toEqual([]);
  });
});
