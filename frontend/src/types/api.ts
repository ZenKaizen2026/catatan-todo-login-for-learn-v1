export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'INVALID_CREDENTIALS'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'INTERNAL_SERVER_ERROR';

export interface ApiErrorDetail {
  code: ErrorCode;
  message: string;
}

export interface ApiErrorPayload {
  error: ApiErrorDetail;
}

export interface HealthResponse {
  status: 'ok';
  database: 'connected';
  timestamp: string;
}

export interface MessageResponse {
  message: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export interface UserResponse {
  user: User;
}

export type TaskStatus = 'todo' | 'doing' | 'done';

export type TaskPriority = 'rendah' | 'sedang' | 'tinggi';

export interface CategorySummary {
  id: string;
  name: string;
}

export interface Category {
  id: string;
  name: string;
  taskCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryRequest {
  name: string;
}

export interface CategoryResponse {
  data: Category;
}

export interface CategoryListResponse {
  data: Category[];
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  categoryId: string | null;
  category: CategorySummary | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskRequest {
  title: string;
  description?: string | null;
  priority?: TaskPriority;
  dueDate?: string | null;
  categoryId?: string | null;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
  categoryId?: string | null;
}

export interface TaskResponse {
  data: Task;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export interface TaskListResponse {
  data: Task[];
  meta: PaginationMeta;
}

export interface TaskQueryParams {
  page?: number;
  limit?: number;
  q?: string;
  status?: TaskStatus | '';
  priority?: TaskPriority | '';
  categoryId?: string;
}
