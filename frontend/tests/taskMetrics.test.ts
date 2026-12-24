import { describe, expect, it } from 'vitest';
import type { Task } from '../src/types/api';
import { computeTaskSummary } from '../src/utils/taskMetrics';

function makeTask(id: string, status: Task['status']): Task {
  return {
    id,
    title: `Tugas ${id}`,
    description: null,
    status,
    priority: 'sedang',
    dueDate: null,
    categoryId: null,
    category: null,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  };
}

describe('computeTaskSummary', () => {
  it('mengembalikan angka nol untuk daftar tugas kosong', () => {
    expect(computeTaskSummary([])).toEqual({
      todoCount: 0,
      doingCount: 0,
      doneCount: 0,
      totalCount: 0,
      completionPercent: 0,
    });
  });

  it('menghitung jumlah tiap status dan membulatkan persentase penyelesaian', () => {
    const tasks: Task[] = [
      makeTask('1', 'todo'),
      makeTask('2', 'doing'),
      makeTask('3', 'done'),
    ];

    expect(computeTaskSummary(tasks)).toEqual({
      todoCount: 1,
      doingCount: 1,
      doneCount: 1,
      totalCount: 3,
      completionPercent: 33,
    });
  });

  it('mengembalikan 100% saat seluruh tugas berstatus done', () => {
    const tasks: Task[] = [makeTask('1', 'done'), makeTask('2', 'done')];

    expect(computeTaskSummary(tasks)).toEqual({
      todoCount: 0,
      doingCount: 0,
      doneCount: 2,
      totalCount: 2,
      completionPercent: 100,
    });
  });
});
