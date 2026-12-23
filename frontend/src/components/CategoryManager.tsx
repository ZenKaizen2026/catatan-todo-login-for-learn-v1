import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { getErrorMessage } from '../api/client';
import { validateCategoryForm } from '../schemas/category.schema';
import type { Category } from '../types/api';

interface CategoryManagerProps {
  categories: Category[];
  selectedCategoryId: string;
  isLoading: boolean;
  error: string | null;
  onSelectCategory: (categoryId: string) => void;
  onRetry: () => void;
  onCreate: (name: string) => Promise<void>;
  onUpdate: (id: string, name: string) => Promise<void>;
  onDeleteRequest: (category: Category) => void;
}

export function CategoryManager({
  categories,
  selectedCategoryId,
  isLoading,
  error,
  onSelectCategory,
  onRetry,
  onCreate,
  onUpdate,
  onDeleteRequest,
}: CategoryManagerProps) {
  const [newName, setNewName] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState<boolean>(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState<string>('');
  const [editError, setEditError] = useState<string | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState<boolean>(false);
  const editInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (editingId) {
      editInputRef.current?.focus();
    }
  }, [editingId]);

  async function handleCreateSubmit(
    event: FormEvent<HTMLFormElement>
  ): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const validation = validateCategoryForm(newName);
    if (!validation.success) {
      setFormError(
        validation.fieldErrors.name ??
          'Nama kategori wajib diisi (1 sampai 50 karakter).'
      );
      return;
    }

    setIsCreating(true);
    try {
      await onCreate(validation.data.name);
      setNewName('');
    } catch (err) {
      setFormError(
        getErrorMessage(err, 'Gagal menambahkan kategori. Silakan coba lagi.')
      );
    } finally {
      setIsCreating(false);
    }
  }

  function startEdit(category: Category): void {
    setEditingId(category.id);
    setEditingName(category.name);
    setEditError(null);
  }

  function cancelEdit(): void {
    setEditingId(null);
    setEditingName('');
    setEditError(null);
  }

  function handleEditKeyDown(event: KeyboardEvent<HTMLFormElement>): void {
    if (event.key === 'Escape' && !isSavingEdit) {
      event.preventDefault();
      cancelEdit();
    }
  }

  async function handleEditSubmit(
    event: FormEvent<HTMLFormElement>,
    id: string
  ): Promise<void> {
    event.preventDefault();
    setEditError(null);

    const validation = validateCategoryForm(editingName);
    if (!validation.success) {
      setEditError(
        validation.fieldErrors.name ??
          'Nama kategori wajib diisi (1 sampai 50 karakter).'
      );
      return;
    }

    setIsSavingEdit(true);
    try {
      await onUpdate(id, validation.data.name);
      cancelEdit();
    } catch (err) {
      setEditError(
        getErrorMessage(err, 'Gagal memperbarui kategori. Silakan coba lagi.')
      );
    } finally {
      setIsSavingEdit(false);
    }
  }

  return (
    <aside className="card category-panel" aria-labelledby="category-heading">
      <div className="category-panel-header">
        <span className="section-icon-badge" aria-hidden="true">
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
            <path d="M4 7a2 2 0 0 1 2-2h4.2a2 2 0 0 1 1.4.6l1.3 1.3a2 2 0 0 0 1.4.6H18a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Z" />
          </svg>
        </span>
        <h2 id="category-heading" className="section-title">
          Kategori
        </h2>
      </div>

      <div className="category-create-box">
        <form
          className="category-create-form"
          onSubmit={(event) => void handleCreateSubmit(event)}
          noValidate
        >
          <label htmlFor="new-category-name" className="sr-only">
            Nama kategori baru
          </label>
          <input
            id="new-category-name"
            type="text"
            className={
              formError
                ? 'input input-surface input-error'
                : 'input input-surface'
            }
            maxLength={50}
            placeholder="Tambah kategori baru..."
            value={newName}
            aria-invalid={Boolean(formError)}
            aria-describedby={formError ? 'new-category-error' : undefined}
            onChange={(event) => {
              setNewName(event.target.value);
              if (formError) {
                setFormError(null);
              }
            }}
            disabled={isCreating}
          />
          <button
            type="submit"
            className="btn btn-primary btn-sm btn-pill"
            disabled={isCreating}
          >
            {isCreating ? 'Menambah...' : 'Tambah'}
          </button>
        </form>

        {formError && (
          <div
            id="new-category-error"
            className="alert alert-error alert-sm"
            role="alert"
          >
            {formError}
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="category-state" role="status" aria-live="polite">
          Memuat kategori...
        </div>
      ) : error ? (
        <div className="category-state category-state-error" role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm btn-pill"
            onClick={onRetry}
          >
            Coba Lagi
          </button>
        </div>
      ) : categories.length === 0 ? (
        <div className="category-state">
          Belum ada kategori. Buat kategori seperti &ldquo;Kuliah&rdquo; atau
          &ldquo;Pribadi&rdquo; untuk mengelompokkan tugas Anda.
        </div>
      ) : (
        <ul className="category-list">
          <li>
            <button
              type="button"
              aria-pressed={selectedCategoryId === ''}
              className={`category-filter-btn ${
                selectedCategoryId === '' ? 'is-active' : ''
              }`}
              onClick={() => onSelectCategory('')}
            >
              <span className="category-name">Semua kategori</span>
            </button>
          </li>

          {categories.map((category) => {
            const isEditing = editingId === category.id;
            const isActive = selectedCategoryId === category.id;
            return (
              <li key={category.id} className="category-item">
                {isEditing ? (
                  <form
                    className="category-edit-form"
                    onSubmit={(event) =>
                      void handleEditSubmit(event, category.id)
                    }
                    onKeyDown={handleEditKeyDown}
                    noValidate
                  >
                    <label
                      htmlFor={`edit-category-${category.id}`}
                      className="sr-only"
                    >
                      Ubah nama kategori {category.name}
                    </label>
                    <input
                      ref={editInputRef}
                      id={`edit-category-${category.id}`}
                      type="text"
                      className={
                        editError ? 'input input-sm input-error' : 'input input-sm'
                      }
                      maxLength={50}
                      value={editingName}
                      aria-invalid={Boolean(editError)}
                      aria-describedby={
                        editError ? `edit-category-error-${category.id}` : undefined
                      }
                      onChange={(event) => {
                        setEditingName(event.target.value);
                        if (editError) {
                          setEditError(null);
                        }
                      }}
                      disabled={isSavingEdit}
                    />
                    {editError && (
                      <p
                        id={`edit-category-error-${category.id}`}
                        className="field-error"
                        role="alert"
                      >
                        {editError}
                      </p>
                    )}
                    <div className="category-edit-actions">
                      <button
                        type="submit"
                        className="btn btn-primary btn-sm btn-pill"
                        disabled={isSavingEdit}
                      >
                        Simpan
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm btn-pill"
                        onClick={cancelEdit}
                        disabled={isSavingEdit}
                      >
                        Batal
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="category-row">
                    <button
                      type="button"
                      aria-pressed={isActive}
                      className={`category-filter-btn ${
                        isActive ? 'is-active' : ''
                      }`}
                      onClick={() => onSelectCategory(category.id)}
                    >
                      <span className="category-name">{category.name}</span>
                      <span className="category-count tabular-nums">
                        {category.taskCount}
                      </span>
                    </button>
                    <div className="category-row-actions">
                      <button
                        type="button"
                        className="btn btn-ghost btn-xs"
                        aria-label={`Ubah kategori ${category.name}`}
                        onClick={() => startEdit(category)}
                      >
                        Ubah
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost-danger btn-xs"
                        aria-label={`Hapus kategori ${category.name}`}
                        onClick={() => onDeleteRequest(category)}
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
