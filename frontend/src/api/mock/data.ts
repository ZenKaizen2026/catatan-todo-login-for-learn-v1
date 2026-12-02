import type { TaskPriority, TaskStatus, User } from '../../types/api';

export interface MockUserRecord {
  user: User;
  password: string;
}

export interface MockCategoryRecord {
  id: string;
  userId: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface MockTaskRecord {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  categoryId: string | null;
  createdAt: string;
  updatedAt: string;
}

export const DEMO_USER_ID = '550e8400-e29b-41d4-a716-446655440001';
export const DEMO_CATEGORY_KULIAH_ID = '660e8400-e29b-41d4-a716-446655440010';
export const DEMO_CATEGORY_PRIBADI_ID = '660e8400-e29b-41d4-a716-446655440011';
export const DEMO_CATEGORY_PROYEK_ID = '660e8400-e29b-41d4-a716-446655440012';

export function createInitialMockUsers(): MockUserRecord[] {
  return [
    {
      user: {
        id: DEMO_USER_ID,
        name: 'Budi Santoso',
        email: 'budi@contoh.id',
        createdAt: '2026-11-24T10:05:00.000Z',
      },
      password: 'rahasia123',
    },
  ];
}

export function createInitialMockCategories(): MockCategoryRecord[] {
  return [
    {
      id: DEMO_CATEGORY_KULIAH_ID,
      userId: DEMO_USER_ID,
      name: 'Kuliah',
      createdAt: '2026-11-24T10:10:00.000Z',
      updatedAt: '2026-11-24T10:10:00.000Z',
    },
    {
      id: DEMO_CATEGORY_PRIBADI_ID,
      userId: DEMO_USER_ID,
      name: 'Pribadi',
      createdAt: '2026-11-24T10:12:00.000Z',
      updatedAt: '2026-11-24T10:12:00.000Z',
    },
    {
      id: DEMO_CATEGORY_PROYEK_ID,
      userId: DEMO_USER_ID,
      name: 'Proyek',
      createdAt: '2026-11-24T10:15:00.000Z',
      updatedAt: '2026-11-24T10:15:00.000Z',
    },
  ];
}

export function createInitialMockTasks(): MockTaskRecord[] {
  return [
    {
      id: '770e8400-e29b-41d4-a716-446655440102',
      userId: DEMO_USER_ID,
      title: 'Selesaikan laporan praktikum basis data',
      description: 'Tambahkan ERD dan hasil uji query index.',
      status: 'doing',
      priority: 'tinggi',
      dueDate: '2026-11-28T16:59:00.000Z',
      categoryId: DEMO_CATEGORY_KULIAH_ID,
      createdAt: '2026-11-24T11:00:00.000Z',
      updatedAt: '2026-11-24T11:30:00.000Z',
    },
    {
      id: '770e8400-e29b-41d4-a716-446655440101',
      userId: DEMO_USER_ID,
      title: 'Beli pulsa dan bayar listrik kos',
      description: null,
      status: 'todo',
      priority: 'sedang',
      dueDate: null,
      categoryId: null,
      createdAt: '2026-11-24T10:20:00.000Z',
      updatedAt: '2026-11-24T10:20:00.000Z',
    },
  ];
}
