import type { TaskFilterState } from '../hooks/useTasks';
import type { Category, TaskPriority, TaskStatus } from '../types/api';

interface TaskFiltersProps {
  filters: TaskFilterState;
  categories: Category[];
  hasActiveFilters: boolean;
  onChange: (next: Partial<TaskFilterState>) => void;
  onReset: () => void;
}

export function TaskFilters({
  filters,
  categories,
  hasActiveFilters,
  onChange,
  onReset,
}: TaskFiltersProps) {
  return (
    <section
      className="card filters-card"
      aria-label="Pencarian dan filter tugas"
    >
      <div className="filters-grid">
        <div className="form-field filters-search">
          <label htmlFor="filter-search">Cari judul tugas</label>
          <div className="input-with-icon">
            <span className="input-leading-icon" aria-hidden="true">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </span>
            <input
              id="filter-search"
              type="search"
              className="input input-has-icon"
              placeholder="Ketik kata kunci judul..."
              value={filters.q}
              onChange={(event) => onChange({ q: event.target.value })}
            />
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="filter-status">Status</label>
          <select
            id="filter-status"
            className="select"
            value={filters.status}
            onChange={(event) =>
              onChange({ status: event.target.value as TaskStatus | '' })
            }
          >
            <option value="">Semua status</option>
            <option value="todo">Belum dikerjakan (todo)</option>
            <option value="doing">Sedang dikerjakan (doing)</option>
            <option value="done">Selesai (done)</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="filter-priority">Prioritas</label>
          <select
            id="filter-priority"
            className="select"
            value={filters.priority}
            onChange={(event) =>
              onChange({ priority: event.target.value as TaskPriority | '' })
            }
          >
            <option value="">Semua prioritas</option>
            <option value="tinggi">Tinggi</option>
            <option value="sedang">Sedang</option>
            <option value="rendah">Rendah</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="filter-category">Kategori</label>
          <select
            id="filter-category"
            className="select"
            value={filters.categoryId}
            onChange={(event) => onChange({ categoryId: event.target.value })}
          >
            <option value="">Semua kategori</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="filters-footer">
          <button
            type="button"
            className="btn btn-secondary btn-sm btn-pill"
            onClick={onReset}
          >
            Reset Filter
          </button>
        </div>
      )}
    </section>
  );
}
