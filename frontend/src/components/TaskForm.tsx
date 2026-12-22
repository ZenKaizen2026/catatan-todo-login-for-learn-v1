import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { getErrorMessage } from '../api/client';
import {
  isoToLocalDateTimeInput,
  localDateTimeInputToIso,
  validateTaskForm,
  type TaskFormFieldErrors,
} from '../schemas/task.schema';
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
  const [fieldErrors, setFieldErrors] = useState<TaskFormFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const titleInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setTitle(initialTask?.title ?? '');
    setDescription(initialTask?.description ?? '');
    setPriority(initialTask?.priority ?? 'sedang');
    setStatus(initialTask?.status ?? 'todo');
    setDueDate(isoToLocalDateTimeInput(initialTask?.dueDate ?? null));
    setCategoryId(initialTask?.categoryId ?? '');
    setFieldErrors({});
    setFormError(null);
    titleInputRef.current?.focus();
  }, [initialTask, mode]);

  function handleSectionKeyDown(event: KeyboardEvent<HTMLElement>): void {
    if (event.key === 'Escape' && !isSubmitting) {
      event.preventDefault();
      onCancel();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const validation = validateTaskForm({
      title,
      description,
      priority,
      status,
      dueDate,
      categoryId,
    });
    if (!validation.success) {
      setFieldErrors(validation.fieldErrors);
      return;
    }

    setFieldErrors({});
    const trimmedTitle = validation.data.title;
    const trimmedDescription = validation.data.description;
    const isoDueDate = localDateTimeInputToIso(validation.data.dueDate);

    setIsSubmitting(true);
    try {
      if (mode === 'create') {
        await onSubmitCreate({
          title: trimmedTitle,
          description: trimmedDescription ? trimmedDescription : null,
          priority: validation.data.priority,
          dueDate: isoDueDate,
          categoryId: validation.data.categoryId || null,
        });
      } else if (initialTask) {
        await onSubmitUpdate(initialTask.id, {
          title: trimmedTitle,
          description: trimmedDescription ? trimmedDescription : null,
          status: validation.data.status,
          priority: validation.data.priority,
          dueDate: isoDueDate,
          categoryId: validation.data.categoryId || null,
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
      onKeyDown={handleSectionKeyDown}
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
            ref={titleInputRef}
            id="task-title"
            type="text"
            className={fieldErrors.title ? 'input input-error' : 'input'}
            maxLength={120}
            required
            placeholder="Contoh: Selesaikan laporan praktikum"
            value={title}
            aria-invalid={Boolean(fieldErrors.title)}
            aria-describedby={
              fieldErrors.title ? 'task-title-error' : 'task-title-hint'
            }
            onChange={(event) => {
              setTitle(event.target.value);
              if (fieldErrors.title) {
                setFieldErrors((prev) => ({ ...prev, title: undefined }));
              }
            }}
            disabled={isSubmitting}
          />
          <div className="field-meta">
            {fieldErrors.title && (
              <p id="task-title-error" className="field-error" role="alert">
                {fieldErrors.title}
              </p>
            )}
            <span id="task-title-hint" className="field-hint tabular-nums">
              {title.trim().length}/120 karakter
            </span>
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="task-description">Deskripsi (opsional)</label>
          <textarea
            id="task-description"
            className={
              fieldErrors.description ? 'textarea input-error' : 'textarea'
            }
            rows={3}
            maxLength={1000}
            placeholder="Tambahkan catatan atau rincian tugas..."
            value={description}
            aria-invalid={Boolean(fieldErrors.description)}
            aria-describedby={
              fieldErrors.description
                ? 'task-description-error'
                : 'task-description-hint'
            }
            onChange={(event) => {
              setDescription(event.target.value);
              if (fieldErrors.description) {
                setFieldErrors((prev) => ({ ...prev, description: undefined }));
              }
            }}
            disabled={isSubmitting}
          />
          <div className="field-meta">
            {fieldErrors.description && (
              <p
                id="task-description-error"
                className="field-error"
                aria-live="polite"
              >
                {fieldErrors.description}
              </p>
            )}
            <span
              id="task-description-hint"
              className="field-hint tabular-nums"
            >
              {description.trim().length}/1000 karakter
            </span>
          </div>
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
              className={fieldErrors.dueDate ? 'input input-error' : 'input'}
              value={dueDate}
              aria-invalid={Boolean(fieldErrors.dueDate)}
              aria-describedby={
                fieldErrors.dueDate ? 'task-due-date-error' : undefined
              }
              onChange={(event) => {
                setDueDate(event.target.value);
                if (fieldErrors.dueDate) {
                  setFieldErrors((prev) => ({ ...prev, dueDate: undefined }));
                }
              }}
              disabled={isSubmitting}
            />
            {fieldErrors.dueDate && (
              <p
                id="task-due-date-error"
                className="field-error"
                aria-live="polite"
              >
                {fieldErrors.dueDate}
              </p>
            )}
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
