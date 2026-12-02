import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../api/client';
import * as tasksApi from '../api/tasks';
import type {
  CreateTaskRequest,
  PaginationMeta,
  Task,
  TaskPriority,
  TaskQueryParams,
  TaskStatus,
  UpdateTaskRequest,
} from '../types/api';

export interface TaskFilterState {
  q: string;
  status: TaskStatus | '';
  priority: TaskPriority | '';
  categoryId: string;
}

const DEFAULT_FILTERS: TaskFilterState = {
  q: '',
  status: '',
  priority: '',
  categoryId: '',
};

const DEFAULT_META: PaginationMeta = {
  page: 1,
  limit: 10,
  totalItems: 0,
  totalPages: 0,
};

export interface UseTasksResult {
  tasks: Task[];
  meta: PaginationMeta;
  filters: TaskFilterState;
  page: number;
  isLoading: boolean;
  error: string | null;
  hasActiveFilters: boolean;
  setFilters: (next: Partial<TaskFilterState>) => void;
  resetFilters: () => void;
  setPage: (nextPage: number) => void;
  refetch: () => Promise<void>;
  createTask: (payload: CreateTaskRequest) => Promise<Task>;
  updateTask: (id: string, payload: UpdateTaskRequest) => Promise<Task>;
  deleteTask: (id: string) => Promise<void>;
}

export function useTasks(limit = 10): UseTasksResult {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ ...DEFAULT_META, limit });
  const [filters, setFiltersState] = useState<TaskFilterState>(DEFAULT_FILTERS);
  const [page, setPageState] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    const query: TaskQueryParams = {
      page,
      limit,
      q: filters.q,
      status: filters.status,
      priority: filters.priority,
      categoryId: filters.categoryId,
    };

    try {
      const response = await tasksApi.getTasks(query);
      setTasks(response.data);
      setMeta(response.meta);
    } catch (err) {
      setError(
        getErrorMessage(err, 'Gagal memuat daftar tugas. Silakan coba lagi.')
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, filters.q, filters.status, filters.priority, filters.categoryId]);

  useEffect(() => {
    void fetchTasks();
  }, [fetchTasks]);

  const setFilters = useCallback((next: Partial<TaskFilterState>) => {
    setFiltersState((prev) => ({ ...prev, ...next }));
    setPageState(1);
  }, []);

  const resetFilters = useCallback(() => {
    setFiltersState(DEFAULT_FILTERS);
    setPageState(1);
  }, []);

  const setPage = useCallback((nextPage: number) => {
    setPageState(Math.max(1, nextPage));
  }, []);

  const createTask = useCallback(
    async (payload: CreateTaskRequest): Promise<Task> => {
      const response = await tasksApi.createTask(payload);
      await fetchTasks();
      return response.data;
    },
    [fetchTasks]
  );

  const updateTask = useCallback(
    async (id: string, payload: UpdateTaskRequest): Promise<Task> => {
      const response = await tasksApi.updateTask(id, payload);
      await fetchTasks();
      return response.data;
    },
    [fetchTasks]
  );

  const deleteTask = useCallback(
    async (id: string): Promise<void> => {
      await tasksApi.deleteTask(id);
      if (tasks.length === 1 && page > 1) {
        setPageState(page - 1);
      } else {
        await fetchTasks();
      }
    },
    [fetchTasks, tasks.length, page]
  );

  const hasActiveFilters = Boolean(
    filters.q.trim() || filters.status || filters.priority || filters.categoryId
  );

  return {
    tasks,
    meta,
    filters,
    page,
    isLoading,
    error,
    hasActiveFilters,
    setFilters,
    resetFilters,
    setPage,
    refetch: fetchTasks,
    createTask,
    updateTask,
    deleteTask,
  };
}
