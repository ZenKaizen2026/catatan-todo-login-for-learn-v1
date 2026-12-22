import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../src/api/client';
import { TaskForm } from '../src/components/TaskForm';
import type { Category, Task } from '../src/types/api';

const sampleCategories: Category[] = [
  {
    id: 'cat-1',
    name: 'Kuliah',
    taskCount: 1,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  },
];

const sampleTask: Task = {
  id: 'task-1',
  title: 'Review PR mingguan',
  description: 'Cek semua file diff',
  status: 'todo',
  priority: 'sedang',
  dueDate: null,
  categoryId: 'cat-1',
  category: { id: 'cat-1', name: 'Kuliah' },
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
};

describe('TaskForm', () => {
  it('menampilkan error inline pada judul lalu menghapusnya saat pengguna mengetik', async () => {
    const user = userEvent.setup();
    const onSubmitCreate = vi.fn().mockResolvedValue(undefined);

    render(
      <TaskForm
        mode="create"
        categories={sampleCategories}
        onSubmitCreate={onSubmitCreate}
        onSubmitUpdate={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    const titleInput = screen.getByLabelText(/^Judul tugas/i);
    await user.click(screen.getByRole('button', { name: 'Simpan Tugas' }));

    expect(titleInput).toHaveAttribute('aria-invalid', 'true');
    expect(titleInput).toHaveAccessibleDescription(
      'Judul tugas wajib diisi (1 sampai 120 karakter).'
    );
    expect(onSubmitCreate).not.toHaveBeenCalled();

    await user.type(titleInput, 'Tugas baru');
    expect(titleInput).toHaveAttribute('aria-invalid', 'false');
    expect(
      screen.queryByText('Judul tugas wajib diisi (1 sampai 120 karakter).')
    ).not.toBeInTheDocument();
  });

  it('mengirim payload yang di-trim pada mode create', async () => {
    const user = userEvent.setup();
    const onSubmitCreate = vi.fn().mockResolvedValue(undefined);

    render(
      <TaskForm
        mode="create"
        categories={sampleCategories}
        onSubmitCreate={onSubmitCreate}
        onSubmitUpdate={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    await user.type(
      screen.getByLabelText(/^Judul tugas/i),
      '  Belajar Zod  '
    );
    await user.type(
      screen.getByLabelText('Deskripsi (opsional)'),
      '  Validasi form  '
    );
    await user.selectOptions(screen.getByLabelText('Prioritas'), 'tinggi');
    await user.selectOptions(
      screen.getByLabelText('Kategori (opsional)'),
      'cat-1'
    );
    await user.click(screen.getByRole('button', { name: 'Simpan Tugas' }));

    expect(onSubmitCreate).toHaveBeenCalledWith({
      title: 'Belajar Zod',
      description: 'Validasi form',
      priority: 'tinggi',
      dueDate: null,
      categoryId: 'cat-1',
    });
  });

  it('mengisi nilai awal dan memanggil onSubmitUpdate pada mode edit', async () => {
    const user = userEvent.setup();
    const onSubmitUpdate = vi.fn().mockResolvedValue(undefined);

    render(
      <TaskForm
        mode="edit"
        initialTask={sampleTask}
        categories={sampleCategories}
        onSubmitCreate={vi.fn()}
        onSubmitUpdate={onSubmitUpdate}
        onCancel={vi.fn()}
      />
    );

    const titleInput = screen.getByLabelText(/^Judul tugas/i);
    expect(titleInput).toHaveValue('Review PR mingguan');

    await user.clear(titleInput);
    await user.type(titleInput, 'Review PR selesai');
    await user.selectOptions(screen.getByLabelText('Status'), 'done');
    await user.click(screen.getByRole('button', { name: 'Simpan Perubahan' }));

    expect(onSubmitUpdate).toHaveBeenCalledWith('task-1', {
      title: 'Review PR selesai',
      description: 'Cek semua file diff',
      status: 'done',
      priority: 'sedang',
      dueDate: null,
      categoryId: 'cat-1',
    });
  });

  it('menampilkan alert error server ketika penyimpanan gagal', async () => {
    const user = userEvent.setup();
    const onSubmitCreate = vi
      .fn()
      .mockRejectedValue(
        new ApiError(500, 'INTERNAL_SERVER_ERROR', 'Server sedang sibuk.')
      );

    render(
      <TaskForm
        mode="create"
        categories={sampleCategories}
        onSubmitCreate={onSubmitCreate}
        onSubmitUpdate={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    await user.type(screen.getByLabelText(/^Judul tugas/i), 'Simpan gagal');
    await user.click(screen.getByRole('button', { name: 'Simpan Tugas' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Server sedang sibuk.'
    );
  });

  it('memfokuskan input judul saat form dibuka dan menutup form saat menekan Escape', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();

    render(
      <TaskForm
        mode="create"
        categories={sampleCategories}
        onSubmitCreate={vi.fn()}
        onSubmitUpdate={vi.fn()}
        onCancel={onCancel}
      />
    );

    expect(screen.getByLabelText(/^Judul tugas/i)).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
