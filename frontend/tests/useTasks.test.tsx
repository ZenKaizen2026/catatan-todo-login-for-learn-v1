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

  it('mendebounce pencarian q dan mengabaikan respons API lama yang datang terlambat', async () => {
    let resolveSlowRequest!: (value: {
      data: Task[];
      meta: { page: number; limit: number; totalItems: number; totalPages: number };
    }) => void;
    const slowPromise = new Promise<{
      data: Task[];
      meta: { page: number; limit: number; totalItems: number; totalPages: number };
    }>((resolve) => {
      resolveSlowRequest = resolve;
    });

    vi.mocked(tasksApi.getTasks)
      .mockResolvedValueOnce({
        data: [makeTask('t-init', 'Tugas Awal')],
        meta: { page: 1, limit: 10, totalItems: 1, totalPages: 1 },
      })
      .mockReturnValueOnce(slowPromise)
      .mockResolvedValueOnce({
        data: [makeTask('t-new', 'Tugas Baru')],
        meta: { page: 1, limit: 10, totalItems: 1, totalPages: 1 },
      });

    const { result } = renderHook(() => useTasks(10));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(tasksApi.getTasks).toHaveBeenCalledTimes(1);

    vi.useFakeTimers();
    act(() => {
      result.current.setFilters({ q: 'P' });
      result.current.setFilters({ q: 'Pr' });
      result.current.setFilters({ q: 'Prisma' });
    });

    // Sebelum 250ms berlalu, belum ada request pencarian tambahan
    expect(tasksApi.getTasks).toHaveBeenCalledTimes(1);

    await act(async () => {
      vi.advanceTimersByTime(250);
      await Promise.resolve();
    });
    vi.useRealTimers();

    expect(tasksApi.getTasks).toHaveBeenCalledTimes(2);
    expect(tasksApi.getTasks).toHaveBeenLastCalledWith({
      page: 1,
      limit: 10,
      q: 'Prisma',
      status: '',
      priority: '',
      categoryId: '',
    });

    // Picu request ke-3 (lebih baru) sebelum request ke-2 selesai
    act(() => {
      result.current.setFilters({ status: 'doing' });
    });

    await waitFor(() => expect(tasksApi.getTasks).toHaveBeenCalledTimes(3));
    await waitFor(() =>
      expect(result.current.tasks[0]?.title).toBe('Tugas Baru')
    );

    // Request ke-2 yang lambat baru selesai: harus diabaikan oleh stale-response guard
    await act(async () => {
      resolveSlowRequest({
        data: [makeTask('t-stale', 'Tugas Usang')],
        meta: { page: 1, limit: 10, totalItems: 1, totalPages: 1 },
      });
      await Promise.resolve();
    });

    expect(result.current.tasks).toHaveLength(1);
    expect(result.current.tasks[0]?.title).toBe('Tugas Baru');
    expect(result.current.isRefreshing).toBe(false);
  });
});
