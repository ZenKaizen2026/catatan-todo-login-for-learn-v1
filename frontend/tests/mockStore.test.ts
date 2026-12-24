import { describe, expect, it } from 'vitest';
import { ApiError, setAccessToken } from '../src/api/client';
import { DEMO_CATEGORY_KULIAH_ID, DEMO_USER_ID } from '../src/api/mock/data';
import {
  mockCreateCategory,
  mockCreateTask,
  mockDeleteCategory,
  mockDeleteTask,
  mockGetTaskById,
  mockGetTasks,
  mockLogin,
  mockRegister,
  mockUpdateCategory,
} from '../src/api/mock/store';

describe('Mock Store edge cases & kontrak error', () => {
  it('menolak registrasi email duplikat (409) dan login salah (401 INVALID_CREDENTIALS)', async () => {
    await expect(
      mockRegister({
        name: 'Pengguna Duplikat',
        email: 'DEMO@YA.ID',
        password: 'password123',
      })
    ).rejects.toMatchObject({
      status: 409,
      code: 'CONFLICT',
    });

    await expect(
      mockLogin({ email: 'demo@ya.id', password: 'salah-password' })
    ).rejects.toMatchObject({
      status: 401,
      code: 'INVALID_CREDENTIALS',
    });
  });

  it('memisahkan kepemilikan data antar pengguna dengan status 403 FORBIDDEN', async () => {
    const secondAuth = await mockRegister({
      name: 'User Kedua',
      email: 'kedua@ya.id',
      password: 'password123',
    });

    setAccessToken(`mock-jwt-token:${DEMO_USER_ID}`);
    const demoTasks = await mockGetTasks();
    const demoTaskId = demoTasks.data[0]?.id;
    expect(demoTaskId).toBeDefined();
    if (!demoTaskId) return;

    // Beralih ke akun kedua lalu mencoba mengakses/menghapus resource milik akun demo
    setAccessToken(secondAuth.accessToken);
    await expect(mockGetTaskById(demoTaskId)).rejects.toMatchObject({
      status: 403,
      code: 'FORBIDDEN',
    });
    await expect(
      mockUpdateCategory(DEMO_CATEGORY_KULIAH_ID, { name: 'Dibajak' })
    ).rejects.toMatchObject({
      status: 403,
      code: 'FORBIDDEN',
    });
  });

  it('menolak kategori duplikat case-insensitive (409) dan mengembalikan 404 untuk ID tidak ada', async () => {
    setAccessToken(`mock-jwt-token:${DEMO_USER_ID}`);

    await expect(mockCreateCategory({ name: 'kuliah' })).rejects.toMatchObject({
      status: 409,
      code: 'CONFLICT',
    });

    await expect(mockDeleteTask('id-tidak-ada')).rejects.toBeInstanceOf(
      ApiError
    );
    await expect(mockDeleteTask('id-tidak-ada')).rejects.toMatchObject({
      status: 404,
      code: 'NOT_FOUND',
    });
  });

  it('menjaga tugas tetap ada saat kategori dihapus (categoryId menjadi null)', async () => {
    setAccessToken(`mock-jwt-token:${DEMO_USER_ID}`);

    const created = await mockCreateTask({
      title: 'Tugas Terkait Kategori',
      categoryId: DEMO_CATEGORY_KULIAH_ID,
    });
    expect(created.data.categoryId).toBe(DEMO_CATEGORY_KULIAH_ID);

    await mockDeleteCategory(DEMO_CATEGORY_KULIAH_ID);

    const afterDelete = await mockGetTaskById(created.data.id);
    expect(afterDelete.data.categoryId).toBeNull();
    expect(afterDelete.data.category).toBeNull();
  });
});
