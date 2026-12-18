import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildTaskQueryString,
  createTask,
  deleteTask,
  getTasks,
  updateTask,
} from '../src/api/tasks';

describe('api/tasks layanan & query builder', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('membangun query string kosong bila tidak ada parameter aktif', () => {
    expect(buildTaskQueryString({})).toBe('');
    expect(
      buildTaskQueryString({ q: '   ', status: '', priority: '', categoryId: '' })
    ).toBe('');
  });

  it('menyusun dan men-trim parameter query tugas secara akurat', () => {
    const query = buildTaskQueryString({
      page: 2,
      limit: 10,
      q: '  basis data  ',
      status: 'doing',
      priority: 'tinggi',
      categoryId: 'cat-123',
    });

    expect(query).toBe(
      '?page=2&limit=10&q=basis+data&status=doing&priority=tinggi&categoryId=cat-123'
    );
  });

  it('memanggil endpoint REST yang benar ketika mode mock dimatikan', async () => {
    vi.stubEnv('VITE_USE_MOCK', 'false');
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            data: [],
            meta: { page: 1, limit: 10, totalItems: 0, totalPages: 0 },
          }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: { id: 't1' } }), { status: 201 })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: { id: 't1' } }), { status: 200 })
      )
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);

    await getTasks({ page: 1, q: 'cari' });
    await createTask({ title: 'Baru' });
    await updateTask('task/1', { status: 'done' });
    await deleteTask('task/1');

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      'http://localhost:3000/api/tasks?page=1&q=cari',
      expect.objectContaining({ method: 'GET' })
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      'http://localhost:3000/api/tasks',
      expect.objectContaining({ method: 'POST' })
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      'http://localhost:3000/api/tasks/task%2F1',
      expect.objectContaining({ method: 'PATCH' })
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      4,
      'http://localhost:3000/api/tasks/task%2F1',
      expect.objectContaining({ method: 'DELETE' })
    );
  });
});
