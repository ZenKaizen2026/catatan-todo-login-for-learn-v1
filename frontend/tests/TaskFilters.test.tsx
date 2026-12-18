import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TaskFilters } from '../src/components/TaskFilters';
import type { Category } from '../src/types/api';

const sampleCategories: Category[] = [
  {
    id: 'cat-1',
    name: 'Kuliah',
    taskCount: 2,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  },
];

describe('TaskFilters', () => {
  it('memanggil onChange saat pengguna mengetik pencarian dan memilih filter', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <TaskFilters
        filters={{ q: '', status: '', priority: '', categoryId: '' }}
        categories={sampleCategories}
        hasActiveFilters={false}
        onChange={onChange}
        onReset={vi.fn()}
      />
    );

    expect(
      screen.queryByRole('button', { name: 'Reset Filter' })
    ).not.toBeInTheDocument();

    await user.type(screen.getByLabelText('Cari judul tugas'), 'API');
    expect(onChange).toHaveBeenCalledWith({ q: 'A' });

    await user.selectOptions(screen.getByLabelText('Status'), 'doing');
    expect(onChange).toHaveBeenCalledWith({ status: 'doing' });

    await user.selectOptions(screen.getByLabelText('Prioritas'), 'tinggi');
    expect(onChange).toHaveBeenCalledWith({ priority: 'tinggi' });

    await user.selectOptions(screen.getByLabelText('Kategori'), 'cat-1');
    expect(onChange).toHaveBeenCalledWith({ categoryId: 'cat-1' });
  });

  it('menampilkan dan menjalankan tombol Reset Filter ketika ada filter aktif', async () => {
    const user = userEvent.setup();
    const onReset = vi.fn();

    render(
      <TaskFilters
        filters={{ q: 'React', status: 'todo', priority: '', categoryId: '' }}
        categories={sampleCategories}
        hasActiveFilters={true}
        onChange={vi.fn()}
        onReset={onReset}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Reset Filter' }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});
