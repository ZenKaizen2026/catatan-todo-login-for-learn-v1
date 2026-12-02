import { useEffect, useState, type FormEvent } from 'react';
import { getErrorMessage } from '../api/client';
import type {
  Category,
  CreateTaskRequest,
  Task,
  TaskPriority,
  TaskStatus,
  UpdateTaskRequest,
} from '../types/api';

interface TaskFormProps {
  mode: 'create' | 'edit';
  initialTask?: Task | null;
  categories: Category[];
  onSubmitCreate: (payload: CreateTaskRequest) => Promise<void>;
  onSubmitUpdate: (id: string, payload: UpdateTaskRequest) => Promise<void>;
  onCancel: () => void;
}

function isoToLocalDateTimeInput(isoString: string | null): string {
  if (!isoString) {
    return '';
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const pad = (value: number): string => String(value).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function localDateTimeInputToIso(inputValue: string): string | null {
  if (!inputValue.trim()) {
    return null;
  }
  const parsed = new Date(inputValue);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed.toISOString();
}

export function TaskForm({
  mode,
  initialTask,
  categories,
  onSubmitCreate,
  onSubmitUpdate,
  onCancel,
}: TaskFormProps) {
  const [title, setTitle] = useState<string>(initialTask?.title ?? '');
  const [description, setDescription] = useState<string>(
    initialTask?.description ?? ''
  );
  const [priority, setPriority] = useState<TaskPriority>(
    initialTask?.priority ?? 'sedang'
  );
  const [status, setStatus] = useState<TaskStatus>(
    initialTask?.status ?? 'todo'
  );
  const [dueDate, setDueDate] = useState<string>(
    isoToLocalDateTimeInput(initialTask?.dueDate ?? null)
  );
  const [categoryId, setCategoryId] = useState<string>(
    initialTask?.categoryId ?? ''
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    setTitle(initialTask?.title ?? '');
    setDescription(initialTask?.description ?? '');
    setPriority(initialTask?.priority ?? 'sedang');
    setStatus(initialTask?.status ?? 'todo');
    setDueDate(isoToLocalDateTimeInput(initialTask?.dueDate ?? null));
    setCategoryId(initialTask?.categoryId ?? '');
    setFormError(null);
  }, [initialTask, mode]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 1 || trimmedTitle.length > 120) {
      setFormError('Judul tugas wajib diisi (1 sampai 120 karakter).');
      return;
    }

    const trimmedDescription = description.trim();
    if (trimmedDescription.length > 1000) {
      setFormError('Deskripsi maksimal 1000 karakter.');
      return;
    }

    const isoDueDate = localDateTimeInputToIso(dueDate);
    if (dueDate.trim() && !isoDueDate) {
      setFormError('Format tanggal tenggat tidak valid.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'create') {
        await onSubmitCreate({
          title: trimmedTitle,
          description: trimmedDescription ? trimmedDescription : null,
          priority,
          dueDate: isoDueDate,
          categoryId: categoryId || null,
        });
      } else if (initialTask) {
        await onSubmitUpdate(initialTask.id, {
          title: trimmedTitle,
          description: trimmedDescription ? trimmedDescription : null,
          status,
          priority,
          dueDate: isoDueDate,
          categoryId: categoryId || null,
        });
      }
    } catch (err) {
      setFormError(
        getErrorMessage(err, 'Gagal menyimpan tugas. Silakan coba lagi.')
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      className="card task-form-card"
      aria-labelledby="task-form-heading"
    >
      <div className="section-header">
        <div className="section-heading-group">
          <span className="section-icon-badge" aria-hidden="true">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 5v14" />
              <path d="M5 12h14" />
            </svg>
          </span>
          <h2 id="task-form-heading" className="section-title">
            {mode === 'create' ? 'Buat Tugas Baru' : 'Ubah Tugas'}
          </h2>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm btn-pill"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Tutup
        </button>
      </div>

      {formError && (
        <div className="alert alert-error" role="alert">
          {formError}
        </div>
      )}

      <form
        className="stack-md"
        onSubmit={(event) => void handleSubmit(event)}
        noValidate
      >
        <div className="form-field">
          <label htmlFor="task-title">
            Judul tugas <span className="required-mark">*</span>
          </label>
          <input
            id="task-title"
            type="text"
            className="input"
            maxLength={120}
            required
            placeholder="Contoh: Selesaikan laporan praktikum"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            disabled={isSubmitting}
          />
          <span className="field-hint tabular-nums">
            {title.trim().length}/120 karakter
          </span>
        </div>

        <div className="form-field">
          <label htmlFor="task-description">Deskripsi (opsional)</label>
          <textarea
            id="task-description"
            className="textarea"
            rows={3}
            maxLength={1000}
            placeholder="Tambahkan catatan atau rincian tugas..."
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            disabled={isSubmitting}
          />
          <span className="field-hint tabular-nums">
            {description.trim().length}/1000 karakter
          </span>
        </div>

        <div className="form-row">
          <div className="form-field">
            <label htmlFor="task-priority">Prioritas</label>
            <select
              id="task-priority"
              className="select"
              value={priority}
              onChange={(event) =>
                setPriority(event.target.value as TaskPriority)
              }
              disabled={isSubmitting}
            >
              <option value="rendah">Rendah</option>
              <option value="sedang">Sedang</option>
              <option value="tinggi">Tinggi</option>
            </select>
          </div>

          {mode === 'edit' && (
            <div className="form-field">
              <label htmlFor="task-status">Status</label>
              <select
                id="task-status"
                className="select"
                value={status}
                onChange={(event) => setStatus(event.target.value as TaskStatus)}
                disabled={isSubmitting}
              >
                <option value="todo">Belum dikerjakan (todo)</option>
                <option value="doing">Sedang dikerjakan (doing)</option>
                <option value="done">Selesai (done)</option>
              </select>
            </div>
          )}

          <div className="form-field">
            <label htmlFor="task-category">Kategori (opsional)</label>
            <select
              id="task-category"
              className="select"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              disabled={isSubmitting}
            >
              <option value="">Tanpa kategori</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="task-due-date">Tenggat (opsional)</label>
            <input
              id="task-due-date"
              type="datetime-local"
              className="input"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              disabled={isSubmitting}
            />
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Batal
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? 'Menyimpan...'
              : mode === 'create'
                ? 'Simpan Tugas'
                : 'Simpan Perubahan'}
          </button>
        </div>
      </form>
    </section>
  );
}
