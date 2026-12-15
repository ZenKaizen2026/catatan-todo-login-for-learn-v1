import { z } from 'zod';
import type { TaskPriority, TaskStatus } from '../types/api';
import { validateWithSchema, type FieldErrors } from './auth.schema';

export const taskStatusSchema = z.enum(['todo', 'doing', 'done'], {
  error: 'Status tugas harus salah satu dari: todo, doing, done.',
});

export const taskPrioritySchema = z.enum(['rendah', 'sedang', 'tinggi'], {
  error: 'Prioritas tugas harus salah satu dari: rendah, sedang, tinggi.',
});

/**
 * Mengubah ISO timestamp dari backend menjadi nilai input `datetime-local`.
 */
export function isoToLocalDateTimeInput(isoString: string | null): string {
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

/**
 * Mengubah nilai input `datetime-local` menjadi ISO timestamp (atau `null` jika kosong/tidak valid).
 */
export function localDateTimeInputToIso(inputValue: string): string | null {
  if (!inputValue.trim()) {
    return null;
  }
  const parsed = new Date(inputValue);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed.toISOString();
}

/**
 * Skema validasi form tugas yang pesannya selaras dengan `backend/src/schemas/task.schema.ts`.
 */
export const taskFormSchema = z.object({
  title: z
    .string({ error: 'Judul tugas wajib diisi (1 sampai 120 karakter).' })
    .trim()
    .min(1, 'Judul tugas wajib diisi (1 sampai 120 karakter).')
    .max(120, 'Judul tugas maksimal 120 karakter.'),
  description: z
    .string()
    .trim()
    .max(1000, 'Deskripsi tugas maksimal 1000 karakter.'),
  priority: taskPrioritySchema,
  status: taskStatusSchema,
  dueDate: z
    .string()
    .refine(
      (value) => !value.trim() || localDateTimeInputToIso(value) !== null,
      { message: 'Format tanggal tenggat tidak valid.' }
    ),
  categoryId: z.string(),
});

export type TaskFormValues = {
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  categoryId: string;
};

export type TaskFormFieldErrors = FieldErrors<TaskFormValues>;

export function validateTaskForm(values: TaskFormValues) {
  return validateWithSchema(taskFormSchema, values);
}
