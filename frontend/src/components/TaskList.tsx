import type { PaginationMeta, Task, TaskStatus } from '../types/api';

interface TaskListProps {
  tasks: Task[];
  meta: PaginationMeta;
  isLoading: boolean;
  error: string | null;
  hasActiveFilters: boolean;
  onRetry: () => void;
  onCreateFirst: () => void;
  onResetFilters: () => void;
  onStatusChange: (task: Task, nextStatus: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDeleteRequest: (task: Task) => void;
  onPageChange: (nextPage: number) => void;
}

const PRIORITY_LABELS: Record<Task['priority'], string> = {
  rendah: 'Rendah',
  sedang: 'Sedang',
  tinggi: 'Tinggi',
};

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'Belum dikerjakan',
  doing: 'Sedang dikerjakan',
  done: 'Selesai',
};

function formatDueDate(isoDate: string | null): string | null {
  if (!isoDate) {
    return null;
  }
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function TaskList({
  tasks,
  meta,
  isLoading,
  error,
  hasActiveFilters,
  onRetry,
  onCreateFirst,
  onResetFilters,
  onStatusChange,
  onEdit,
  onDeleteRequest,
  onPageChange,
}: TaskListProps) {
  if (isLoading) {
    return (
      <section className="card state-box" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p className="state-title">Memuat daftar tugas...</p>
        <p className="state-description">
          Mohon tunggu sebentar, kami sedang mengambil data tugas Anda.
        </p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="card state-box state-error" role="alert">
        <p className="state-title">Gagal memuat tugas</p>
        <p className="state-description">{error}</p>
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          Coba Lagi
        </button>
      </section>
    );
  }

  if (tasks.length === 0) {
    return (
      <section className="card state-box state-empty">
        <p className="state-title">
          {hasActiveFilters
            ? 'Tidak ada tugas yang cocok dengan filter'
            : 'Belum ada tugas'}
        </p>
        <p className="state-description">
          {hasActiveFilters
            ? 'Coba ubah kata kunci pencarian atau reset filter untuk melihat semua tugas Anda.'
            : 'Mulai catat rencana harian Anda dengan membuat tugas pertama sekarang.'}
        </p>
        {hasActiveFilters ? (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onResetFilters}
          >
            Reset Filter
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary"
            onClick={onCreateFirst}
          >
            Buat Tugas Pertama
          </button>
        )}
      </section>
    );
  }

  return (
    <section className="stack-md" aria-label="Daftar tugas">
      <div className="task-summary-bar">
        <span>
          Menampilkan <strong>{tasks.length}</strong> dari{' '}
          <strong>{meta.totalItems}</strong> tugas
        </span>
      </div>

      <ul className="task-list">
        {tasks.map((task) => {
          const formattedDueDate = formatDueDate(task.dueDate);
          return (
            <li
              key={task.id}
              className={`card task-item task-status-${task.status}`}
            >
              <div className="task-item-main">
                <div className="task-item-header">
                  <h3
                    className={`task-title ${
                      task.status === 'done' ? 'task-title-done' : ''
                    }`}
                  >
                    {task.title}
                  </h3>
                  <div className="task-badges">
                    <span className={`badge badge-priority-${task.priority}`}>
                      Prioritas: {PRIORITY_LABELS[task.priority]}
                    </span>
                    <span className="badge badge-category">
                      {task.category ? task.category.name : 'Tanpa kategori'}
                    </span>
                  </div>
                </div>

                {task.description && (
                  <p className="task-description">{task.description}</p>
                )}

                <div className="task-meta">
                  <span className={`status-pill status-pill-${task.status}`}>
                    {STATUS_LABELS[task.status]}
                  </span>
                  {formattedDueDate && (
                    <span className="task-due-date">
                      Tenggat: {formattedDueDate}
                    </span>
                  )}
                </div>
              </div>

              <div className="task-item-actions">
                <div className="task-status-control">
                  <label
                    htmlFor={`status-${task.id}`}
                    className="sr-only"
                  >
                    Ubah status untuk {task.title}
                  </label>
                  <select
                    id={`status-${task.id}`}
                    className="select select-sm"
                    value={task.status}
                    onChange={(event) =>
                      onStatusChange(task, event.target.value as TaskStatus)
                    }
                  >
                    <option value="todo">Todo</option>
                    <option value="doing">Doing</option>
                    <option value="done">Done</option>
                  </select>
                </div>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onEdit(task)}
                >
                  Ubah
                </button>
                <button
                  type="button"
                  className="btn btn-danger-outline btn-sm"
                  onClick={() => onDeleteRequest(task)}
                >
                  Hapus
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {meta.totalPages > 1 && (
        <nav className="pagination" aria-label="Navigasi halaman tugas">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={meta.page <= 1}
            onClick={() => onPageChange(meta.page - 1)}
          >
            Sebelumnya
          </button>
          <span className="pagination-info">
            Halaman {meta.page} dari {meta.totalPages}
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={meta.page >= meta.totalPages}
            onClick={() => onPageChange(meta.page + 1)}
          >
            Berikutnya
          </button>
        </nav>
      )}
    </section>
  );
}
