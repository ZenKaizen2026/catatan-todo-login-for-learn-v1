import type {
  CreateTaskRequest,
  TaskListResponse,
  TaskQueryParams,
  TaskResponse,
  UpdateTaskRequest,
} from '../types/api';
import { apiRequest, isMockMode } from './client';
import {
  mockCreateTask,
  mockDeleteTask,
  mockGetTaskById,
  mockGetTasks,
  mockUpdateTask,
} from './mock/store';

export function buildTaskQueryString(params: TaskQueryParams): string {
  const searchParams = new URLSearchParams();
  if (params.page !== undefined) {
    searchParams.set('page', String(params.page));
  }
  if (params.limit !== undefined) {
    searchParams.set('limit', String(params.limit));
  }
  if (params.q && params.q.trim().length > 0) {
    searchParams.set('q', params.q.trim());
  }
  if (params.status) {
    searchParams.set('status', params.status);
  }
  if (params.priority) {
    searchParams.set('priority', params.priority);
  }
  if (params.categoryId) {
    searchParams.set('categoryId', params.categoryId);
  }

  const serialized = searchParams.toString();
  return serialized ? `?${serialized}` : '';
}

export async function getTasks(
  params: TaskQueryParams = {}
): Promise<TaskListResponse> {
  if (isMockMode()) {
    return mockGetTasks(params);
  }
  const query = buildTaskQueryString(params);
  return apiRequest<TaskListResponse>(`/api/tasks${query}`, {
    method: 'GET',
  });
}

export async function getTaskById(id: string): Promise<TaskResponse> {
  if (isMockMode()) {
    return mockGetTaskById(id);
  }
  return apiRequest<TaskResponse>(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'GET',
  });
}

export async function createTask(
  payload: CreateTaskRequest
): Promise<TaskResponse> {
  if (isMockMode()) {
    return mockCreateTask(payload);
  }
  return apiRequest<TaskResponse>('/api/tasks', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateTask(
  id: string,
  payload: UpdateTaskRequest
): Promise<TaskResponse> {
  if (isMockMode()) {
    return mockUpdateTask(id, payload);
  }
  return apiRequest<TaskResponse>(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteTask(id: string): Promise<void> {
  if (isMockMode()) {
    return mockDeleteTask(id);
  }
  await apiRequest<void>(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
