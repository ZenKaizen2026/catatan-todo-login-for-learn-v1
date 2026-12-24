import type { Task } from '../types/api';

export interface TaskSummary {
  todoCount: number;
  doingCount: number;
  doneCount: number;
  totalCount: number;
  completionPercent: number;
}

/**
 * Menghitung jumlah tugas per status dan persentase penyelesaian dalam satu lintasan.
 */
export function computeTaskSummary(tasks: readonly Task[]): TaskSummary {
  let todoCount = 0;
  let doingCount = 0;
  let doneCount = 0;

  for (const task of tasks) {
    if (task.status === 'todo') {
      todoCount += 1;
    } else if (task.status === 'doing') {
      doingCount += 1;
    } else {
      doneCount += 1;
    }
  }

  const totalCount = tasks.length;
  const completionPercent =
    totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);

  return {
    todoCount,
    doingCount,
    doneCount,
    totalCount,
    completionPercent,
  };
}
