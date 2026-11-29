import type {
  AuthResponse,
  Category,
  CategoryListResponse,
  CategoryRequest,
  CategoryResponse,
  CreateTaskRequest,
  LoginRequest,
  MessageResponse,
  RegisterRequest,
  Task,
  TaskListResponse,
  TaskQueryParams,
  TaskResponse,
  UpdateTaskRequest,
  User,
  UserResponse,
} from '../../types/api';
import { ApiError, getAccessToken, notifyUnauthorized } from '../client';
import {
  createInitialMockCategories,
  createInitialMockTasks,
  createInitialMockUsers,
  type MockCategoryRecord,
  type MockTaskRecord,
  type MockUserRecord,
} from './data';

const TOKEN_PREFIX = 'mock-jwt-token:';
const EXPIRED_TOKEN_VALUE = 'expired-token';

let users: MockUserRecord[] = createInitialMockUsers();
let categories: MockCategoryRecord[] = createInitialMockCategories();
let tasks: MockTaskRecord[] = createInitialMockTasks();

export function resetMockStore(): void {
  users = createInitialMockUsers();
  categories = createInitialMockCategories();
  tasks = createInitialMockTasks();
}

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `mock-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

function makeMockToken(userId: string): string {
  return `${TOKEN_PREFIX}${userId}`;
}

function requireAuthenticatedUser(): User {
  const token = getAccessToken();
  if (!token || token === EXPIRED_TOKEN_VALUE || !token.startsWith(TOKEN_PREFIX)) {
    const message = 'Sesi Anda telah berakhir. Silakan login kembali.';
    notifyUnauthorized(message);
    throw new ApiError(401, 'UNAUTHORIZED', message);
  }

  const userId = token.slice(TOKEN_PREFIX.length);
  const found = users.find((record) => record.user.id === userId);
  if (!found) {
    const message = 'Sesi Anda telah berakhir. Silakan login kembali.';
    notifyUnauthorized(message);
    throw new ApiError(401, 'UNAUTHORIZED', message);
  }

  return found.user;
}

function toCategoryDto(record: MockCategoryRecord): Category {
  const taskCount = tasks.filter(
    (task) => task.userId === record.userId && task.categoryId === record.id
  ).length;
  return {
    id: record.id,
    name: record.name,
    taskCount,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

function toTaskDto(record: MockTaskRecord): Task {
  const matchedCategory = record.categoryId
    ? categories.find((cat) => cat.id === record.categoryId) ?? null
    : null;
  return {
    id: record.id,
    title: record.title,
    description: record.description,
    status: record.status,
    priority: record.priority,
    dueDate: record.dueDate,
    categoryId: matchedCategory ? matchedCategory.id : null,
    category: matchedCategory
      ? { id: matchedCategory.id, name: matchedCategory.name }
      : null,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export async function mockRegister(
  payload: RegisterRequest
): Promise<AuthResponse> {
  const name = payload.name.trim();
  const email = payload.email.trim().toLowerCase();
  const password = payload.password;

  if (name.length < 1 || name.length > 100) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      'Nama wajib diisi (1 sampai 100 karakter).'
    );
  }
  if (!email.includes('@') || email.length > 255) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Format email tidak valid.');
  }
  if (password.length < 8 || password.length > 100) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      'Password minimal 8 karakter.'
    );
  }

  const duplicate = users.some((item) => item.user.email === email);
  if (duplicate) {
    throw new ApiError(
      409,
      'CONFLICT',
      'Email sudah terdaftar. Silakan gunakan email lain atau login.'
    );
  }

  const newUser: User = {
    id: createId(),
    name,
    email,
    createdAt: new Date().toISOString(),
  };

  users.push({ user: newUser, password });

  return {
    user: newUser,
    accessToken: makeMockToken(newUser.id),
  };
}

export async function mockLogin(payload: LoginRequest): Promise<AuthResponse> {
  const email = payload.email.trim().toLowerCase();
  const password = payload.password;

  if (!email || !password) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      'Email dan password wajib diisi.'
    );
  }

  const found = users.find(
    (item) => item.user.email === email && item.password === password
  );
  if (!found) {
    throw new ApiError(
      401,
      'INVALID_CREDENTIALS',
      'Email atau password salah.'
    );
  }

  return {
    user: found.user,
    accessToken: makeMockToken(found.user.id),
  };
}

export async function mockLogout(): Promise<MessageResponse> {
  requireAuthenticatedUser();
  return {
    message: 'Anda berhasil keluar dari akun.',
  };
}

export async function mockMe(): Promise<UserResponse> {
  const user = requireAuthenticatedUser();
  return { user };
}

export async function mockGetTasks(
  params: TaskQueryParams = {}
): Promise<TaskListResponse> {
  const user = requireAuthenticatedUser();
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(50, Math.max(1, params.limit ?? 10));
  const queryText = params.q?.trim().toLowerCase() ?? '';

  const filtered = tasks
    .filter((task) => task.userId === user.id)
    .filter((task) => {
      if (queryText && !task.title.toLowerCase().includes(queryText)) {
        return false;
      }
      if (params.status && task.status !== params.status) {
        return false;
      }
      if (params.priority && task.priority !== params.priority) {
        return false;
      }
      if (params.categoryId && task.categoryId !== params.categoryId) {
        return false;
      }
      return true;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const totalItems = filtered.length;
  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / limit);
  const startIndex = (page - 1) * limit;
  const pageItems = filtered.slice(startIndex, startIndex + limit);

  return {
    data: pageItems.map(toTaskDto),
    meta: {
      page,
      limit,
      totalItems,
      totalPages,
    },
  };
}

export async function mockGetTaskById(id: string): Promise<TaskResponse> {
  const user = requireAuthenticatedUser();
  const found = tasks.find((task) => task.id === id);
  if (!found) {
    throw new ApiError(404, 'NOT_FOUND', 'Tugas tidak ditemukan.');
  }
  if (found.userId !== user.id) {
    throw new ApiError(
      403,
      'FORBIDDEN',
      'Anda tidak memiliki akses ke data ini.'
    );
  }
  return { data: toTaskDto(found) };
}

export async function mockCreateTask(
  payload: CreateTaskRequest
): Promise<TaskResponse> {
  const user = requireAuthenticatedUser();
  const title = payload.title.trim();
  if (title.length < 1 || title.length > 120) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      'Judul tugas wajib diisi (1 sampai 120 karakter).'
    );
  }

  const description =
    payload.description === undefined || payload.description === null
      ? null
      : payload.description.trim() || null;
  if (description && description.length > 1000) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      'Deskripsi maksimal 1000 karakter.'
    );
  }

  const categoryId = payload.categoryId ?? null;
  if (categoryId) {
    const category = categories.find((cat) => cat.id === categoryId);
    if (!category) {
      throw new ApiError(404, 'NOT_FOUND', 'Kategori tidak ditemukan.');
    }
    if (category.userId !== user.id) {
      throw new ApiError(
        403,
        'FORBIDDEN',
        'Anda tidak memiliki akses ke data ini.'
      );
    }
  }

  const now = new Date().toISOString();
  const record: MockTaskRecord = {
    id: createId(),
    userId: user.id,
    title,
    description,
    status: 'todo',
    priority: payload.priority ?? 'sedang',
    dueDate: payload.dueDate ?? null,
    categoryId,
    createdAt: now,
    updatedAt: now,
  };

  tasks.unshift(record);
  return { data: toTaskDto(record) };
}

export async function mockUpdateTask(
  id: string,
  payload: UpdateTaskRequest
): Promise<TaskResponse> {
  const user = requireAuthenticatedUser();
  const found = tasks.find((task) => task.id === id);
  if (!found) {
    throw new ApiError(404, 'NOT_FOUND', 'Tugas tidak ditemukan.');
  }
  if (found.userId !== user.id) {
    throw new ApiError(
      403,
      'FORBIDDEN',
      'Anda tidak memiliki akses ke data ini.'
    );
  }

  if (payload.title !== undefined) {
    const trimmed = payload.title.trim();
    if (trimmed.length < 1 || trimmed.length > 120) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        'Judul tugas wajib diisi (1 sampai 120 karakter).'
      );
    }
    found.title = trimmed;
  }

  if (payload.description !== undefined) {
    const nextDesc =
      payload.description === null ? null : payload.description.trim() || null;
    if (nextDesc && nextDesc.length > 1000) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        'Deskripsi maksimal 1000 karakter.'
      );
    }
    found.description = nextDesc;
  }

  if (payload.status !== undefined) {
    found.status = payload.status;
  }

  if (payload.priority !== undefined) {
    found.priority = payload.priority;
  }

  if (payload.dueDate !== undefined) {
    found.dueDate = payload.dueDate;
  }

  if (payload.categoryId !== undefined) {
    if (payload.categoryId === null) {
      found.categoryId = null;
    } else {
      const category = categories.find((cat) => cat.id === payload.categoryId);
      if (!category) {
        throw new ApiError(404, 'NOT_FOUND', 'Kategori tidak ditemukan.');
      }
      if (category.userId !== user.id) {
        throw new ApiError(
          403,
          'FORBIDDEN',
          'Anda tidak memiliki akses ke data ini.'
        );
      }
      found.categoryId = category.id;
    }
  }

  found.updatedAt = new Date().toISOString();
  return { data: toTaskDto(found) };
}

export async function mockDeleteTask(id: string): Promise<void> {
  const user = requireAuthenticatedUser();
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) {
    throw new ApiError(404, 'NOT_FOUND', 'Tugas tidak ditemukan.');
  }
  const found = tasks[index];
  if (found && found.userId !== user.id) {
    throw new ApiError(
      403,
      'FORBIDDEN',
      'Anda tidak memiliki akses ke data ini.'
    );
  }
  tasks.splice(index, 1);
}

export async function mockGetCategories(): Promise<CategoryListResponse> {
  const user = requireAuthenticatedUser();
  const list = categories
    .filter((cat) => cat.userId === user.id)
    .sort((a, b) => a.name.localeCompare(b.name, 'id', { sensitivity: 'base' }))
    .map(toCategoryDto);

  return { data: list };
}

export async function mockCreateCategory(
  payload: CategoryRequest
): Promise<CategoryResponse> {
  const user = requireAuthenticatedUser();
  const name = payload.name.trim();
  if (name.length < 1 || name.length > 50) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      'Nama kategori wajib diisi (1 sampai 50 karakter).'
    );
  }

  const duplicate = categories.some(
    (cat) =>
      cat.userId === user.id &&
      cat.name.toLowerCase() === name.toLowerCase()
  );
  if (duplicate) {
    throw new ApiError(
      409,
      'CONFLICT',
      'Kategori dengan nama tersebut sudah ada.'
    );
  }

  const now = new Date().toISOString();
  const record: MockCategoryRecord = {
    id: createId(),
    userId: user.id,
    name,
    createdAt: now,
    updatedAt: now,
  };
  categories.push(record);

  return { data: toCategoryDto(record) };
}

export async function mockUpdateCategory(
  id: string,
  payload: CategoryRequest
): Promise<CategoryResponse> {
  const user = requireAuthenticatedUser();
  const found = categories.find((cat) => cat.id === id);
  if (!found) {
    throw new ApiError(404, 'NOT_FOUND', 'Kategori tidak ditemukan.');
  }
  if (found.userId !== user.id) {
    throw new ApiError(
      403,
      'FORBIDDEN',
      'Anda tidak memiliki akses ke data ini.'
    );
  }

  const name = payload.name.trim();
  if (name.length < 1 || name.length > 50) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      'Nama kategori wajib diisi (1 sampai 50 karakter).'
    );
  }

  const duplicate = categories.some(
    (cat) =>
      cat.userId === user.id &&
      cat.id !== id &&
      cat.name.toLowerCase() === name.toLowerCase()
  );
  if (duplicate) {
    throw new ApiError(
      409,
      'CONFLICT',
      'Kategori dengan nama tersebut sudah ada.'
    );
  }

  found.name = name;
  found.updatedAt = new Date().toISOString();
  return { data: toCategoryDto(found) };
}

export async function mockDeleteCategory(id: string): Promise<void> {
  const user = requireAuthenticatedUser();
  const index = categories.findIndex((cat) => cat.id === id);
  if (index === -1) {
    throw new ApiError(404, 'NOT_FOUND', 'Kategori tidak ditemukan.');
  }
  const found = categories[index];
  if (found && found.userId !== user.id) {
    throw new ApiError(
      403,
      'FORBIDDEN',
      'Anda tidak memiliki akses ke data ini.'
    );
  }

  categories.splice(index, 1);

  // US-10: menghapus kategori tidak menghapus tugas; categoryId menjadi null
  const now = new Date().toISOString();
  for (const task of tasks) {
    if (task.userId === user.id && task.categoryId === id) {
      task.categoryId = null;
      task.updatedAt = now;
    }
  }
}
