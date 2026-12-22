import type { PaginationMeta, Task, TaskStatus } from '../types/api';

interface TaskListProps {
  tasks: Task[];
  meta: PaginationMeta;
  isLoading: boolean;
  isRefreshing?: boolean;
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
  isRefreshing = false,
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
        <div className="state-icon-wrap" aria-hidden="true">
          <div className="spinner" aria-hidden="true" />
        </div>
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
        <span className="state-icon-wrap state-icon-error" aria-hidden="true">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4" />
            <path d="M12 16h.01" />
          </svg>
        </span>
        <p className="state-title">Gagal memuat tugas</p>
        <p className="state-description">{error}</p>
        <button
          type="button"
          className="btn btn-primary btn-pill"
          onClick={onRetry}
        >
          Coba Lagi
        </button>
      </section>
    );
  }

  if (tasks.length === 0) {
    return (
      <section
        className="card state-box state-empty"
        aria-busy={isRefreshing || undefined}
      >
        <span className="state-icon-wrap state-icon-empty" aria-hidden="true">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="4" y="4" width="16" height="16" rx="3" />
            <path d="M8 10h8" />
            <path d="M8 14h5" />
          </svg>
        </span>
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
            className="btn btn-secondary btn-pill"
            onClick={onResetFilters}
          >
            Reset Filter
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary btn-pill"
            onClick={onCreateFirst}
          >
            Buat Tugas Pertama
          </button>
        )}
      </section>
    );
  }

  return (
    <section
      className="stack-md"
      aria-label="Daftar tugas"
      aria-busy={isRefreshing || undefined}
    >
      <div className="task-summary-bar tabular-nums">
        <span>
          Menampilkan <strong>{tasks.length}</strong> dari{' '}
          <strong>{meta.totalItems}</strong> tugas
        </span>
        {isRefreshing && (
          <>
            {' '}
            <span
              className="badge badge-category"
              role="status"
              aria-live="polite"
            >
              Memperbarui...
            </span>
          </>
        )}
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
                <div className="task-item-top">
                  <h3
                    className={`task-title ${
                      task.status === 'done' ? 'task-title-done' : ''
                    }`}
                  >
                    {task.title}
                  </h3>
                  <span
                    className={`status-dot status-dot-${task.status}`}
                    title={STATUS_LABELS[task.status]}
                    aria-hidden="true"
                  />
                </div>

                {task.description && (
                  <p className="task-description">{task.description}</p>
                )}

                <div className="task-badges">
                  <span className={`badge badge-priority-${task.priority}`}>
                    Prioritas: {PRIORITY_LABELS[task.priority]}
                  </span>
                  <span className="badge badge-category">
                    {task.category ? task.category.name : 'Tanpa kategori'}
                  </span>
                </div>

                <div className="task-meta">
                  <span className={`status-pill status-pill-${task.status}`}>
                    {STATUS_LABELS[task.status]}
                  </span>
                  {formattedDueDate && (
                    <span className="task-due-date tabular-nums">
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="3" y="4" width="18" height="18" rx="3" />
                        <path d="M16 2v4" />
                        <path d="M8 2v4" />
                        <path d="M3 10h18" />
                      </svg>
                      <span>Tenggat: {formattedDueDate}</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="task-item-actions">
                <div className="task-status-control">
                  <label htmlFor={`status-${task.id}`} className="sr-only">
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

                <div className="task-action-buttons">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm btn-pill"
                    onClick={() => onEdit(task)}
                  >
                    Ubah
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm btn-pill"
                    onClick={() => onDeleteRequest(task)}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {meta.totalPages > 1 && (
        <nav className="pagination" aria-label="Navigasi halaman tugas">
          <button
            type="button"
            className="btn btn-secondary btn-sm btn-pill"
            disabled={meta.page <= 1}
            onClick={() => onPageChange(meta.page - 1)}
          >
            Sebelumnya
          </button>
          <span className="pagination-info tabular-nums">
            Halaman {meta.page} dari {meta.totalPages}
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm btn-pill"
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
