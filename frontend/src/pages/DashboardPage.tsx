import { useState } from 'react';
import { getErrorMessage } from '../api/client';
import { CategoryManager } from '../components/CategoryManager';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Layout } from '../components/Layout';
import { TaskFilters } from '../components/TaskFilters';
import { TaskForm } from '../components/TaskForm';
import { TaskList } from '../components/TaskList';
import { useAuth } from '../hooks/useAuth';
import { useCategories } from '../hooks/useCategories';
import { useTasks } from '../hooks/useTasks';
import type {
  Category,
  CreateTaskRequest,
  Task,
  TaskStatus,
  UpdateTaskRequest,
} from '../types/api';

type DeleteTarget =
  | { type: 'task'; item: Task }
  | { type: 'category'; item: Category }
  | null;

export function DashboardPage() {
  const { user, logout } = useAuth();
  const tasksState = useTasks(10);
  const categoriesState = useCategories();

  const [formMode, setFormMode] = useState<'create' | 'edit' | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [actionError, setActionError] = useState<string | null>(null);

  if (!user) {
    return null;
  }

  function openCreateForm(): void {
    setEditingTask(null);
    setFormMode('create');
    setActionError(null);
  }

  function openEditForm(task: Task): void {
    setEditingTask(task);
    setFormMode('edit');
    setActionError(null);
  }

  function closeForm(): void {
    setFormMode(null);
    setEditingTask(null);
  }

  async function handleCreateTask(payload: CreateTaskRequest): Promise<void> {
    await tasksState.createTask(payload);
    await categoriesState.refetch();
    closeForm();
  }

  async function handleUpdateTask(
    id: string,
    payload: UpdateTaskRequest
  ): Promise<void> {
    await tasksState.updateTask(id, payload);
    await categoriesState.refetch();
    closeForm();
  }

  async function handleQuickStatusChange(
    task: Task,
    nextStatus: TaskStatus
  ): Promise<void> {
    setActionError(null);
    try {
      await tasksState.updateTask(task.id, { status: nextStatus });
    } catch (err) {
      setActionError(
        getErrorMessage(err, 'Gagal mengubah status tugas. Silakan coba lagi.')
      );
    }
  }

  async function handleCreateCategory(name: string): Promise<void> {
    await categoriesState.createCategory({ name });
  }

  async function handleUpdateCategory(id: string, name: string): Promise<void> {
    await categoriesState.updateCategory(id, { name });
    await tasksState.refetch();
  }

  async function handleConfirmDelete(): Promise<void> {
    if (!deleteTarget) {
      return;
    }

    setIsDeleting(true);
    setActionError(null);
    try {
      if (deleteTarget.type === 'task') {
        await tasksState.deleteTask(deleteTarget.item.id);
        await categoriesState.refetch();
      } else {
        const deletedCategoryId = deleteTarget.item.id;
        await categoriesState.deleteCategory(deletedCategoryId);
        if (tasksState.filters.categoryId === deletedCategoryId) {
          tasksState.setFilters({ categoryId: '' });
        } else {
          await tasksState.refetch();
        }
      }
      setDeleteTarget(null);
    } catch (err) {
      setActionError(
        getErrorMessage(err, 'Gagal menghapus data. Silakan coba lagi.')
      );
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <Layout user={user} onLogout={logout}>
      <div className="dashboard-grid">
        <CategoryManager
          categories={categoriesState.categories}
          selectedCategoryId={tasksState.filters.categoryId}
          isLoading={categoriesState.isLoading}
          error={categoriesState.error}
          onSelectCategory={(categoryId) =>
            tasksState.setFilters({ categoryId })
          }
          onRetry={() => void categoriesState.refetch()}
          onCreate={handleCreateCategory}
          onUpdate={handleUpdateCategory}
          onDeleteRequest={(category) =>
            setDeleteTarget({ type: 'category', item: category })
          }
        />

        <div className="dashboard-content stack-lg">
          <div className="page-header">
            <div>
              <h2 className="page-title">Daftar Tugas</h2>
              <p className="page-subtitle">
                Atur prioritas, status, dan tenggat tugas pribadi Anda.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={openCreateForm}
            >
              + Buat Tugas
            </button>
          </div>

          {actionError && (
            <div className="alert alert-error" role="alert">
              {actionError}
            </div>
          )}

          {formMode && (
            <TaskForm
              mode={formMode}
              initialTask={editingTask}
              categories={categoriesState.categories}
              onSubmitCreate={handleCreateTask}
              onSubmitUpdate={handleUpdateTask}
              onCancel={closeForm}
            />
          )}

          <TaskFilters
            filters={tasksState.filters}
            categories={categoriesState.categories}
            hasActiveFilters={tasksState.hasActiveFilters}
            onChange={tasksState.setFilters}
            onReset={tasksState.resetFilters}
          />

          <TaskList
            tasks={tasksState.tasks}
            meta={tasksState.meta}
            isLoading={tasksState.isLoading}
            error={tasksState.error}
            hasActiveFilters={tasksState.hasActiveFilters}
            onRetry={() => void tasksState.refetch()}
            onCreateFirst={openCreateForm}
            onResetFilters={tasksState.resetFilters}
            onStatusChange={(task, nextStatus) =>
              void handleQuickStatusChange(task, nextStatus)
            }
            onEdit={openEditForm}
            onDeleteRequest={(task) =>
              setDeleteTarget({ type: 'task', item: task })
            }
            onPageChange={tasksState.setPage}
          />
        </div>
      </div>

      <ConfirmDialog
        isOpen={deleteTarget !== null}
        title={
          deleteTarget?.type === 'task'
            ? 'Hapus Tugas?'
            : 'Hapus Kategori?'
        }
        message={
          deleteTarget?.type === 'task'
            ? `Apakah Anda yakin ingin menghapus tugas "${deleteTarget.item.title}"? Tindakan ini tidak dapat dibatalkan.`
            : deleteTarget?.type === 'category'
              ? `Apakah Anda yakin ingin menghapus kategori "${deleteTarget.item.name}"? Tugas yang berada di kategori ini tidak akan ikut terhapus dan akan berubah menjadi tanpa kategori.`
              : ''
        }
        confirmLabel="Ya, Hapus"
        cancelLabel="Batal"
        isSubmitting={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </Layout>
  );
}
