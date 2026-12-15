import { describe, expect, it } from 'vitest';
import {
  isoToLocalDateTimeInput,
  localDateTimeInputToIso,
  validateTaskForm,
} from '../src/schemas/task.schema';

describe('task.schema (Zod Frontend)', () => {
  it('merapikan spasi pada judul dan deskripsi saat input valid', () => {
    const result = validateTaskForm({
      title: '  Belajar Prisma ORM  ',
      description: '  Baca dokumentasi relasi  ',
      priority: 'tinggi',
      status: 'todo',
      dueDate: '',
      categoryId: '',
    });

    expect(result).toEqual({
      success: true,
      data: {
        title: 'Belajar Prisma ORM',
        description: 'Baca dokumentasi relasi',
        priority: 'tinggi',
        status: 'todo',
        dueDate: '',
        categoryId: '',
      },
    });
  });

  it('mengembalikan error per field sekaligus saat title, description, dan dueDate tidak valid', () => {
    const result = validateTaskForm({
      title: '   ',
      description: 'a'.repeat(1001),
      priority: 'sedang',
      status: 'todo',
      dueDate: 'tanggal-ngawur',
      categoryId: '',
    });

    expect(result).toEqual({
      success: false,
      fieldErrors: {
        title: 'Judul tugas wajib diisi (1 sampai 120 karakter).',
        description: 'Deskripsi tugas maksimal 1000 karakter.',
        dueDate: 'Format tanggal tenggat tidak valid.',
      },
    });
  });

  it('mengonversi format ISO dan datetime-local secara aman', () => {
    expect(isoToLocalDateTimeInput(null)).toBe('');
    expect(isoToLocalDateTimeInput('bukan-tanggal')).toBe('');
    expect(localDateTimeInputToIso('   ')).toBeNull();
    expect(localDateTimeInputToIso('invalid-date')).toBeNull();

    const iso = localDateTimeInputToIso('2026-12-20T14:30');
    expect(iso).not.toBeNull();
    expect(isoToLocalDateTimeInput(iso)).toBe('2026-12-20T14:30');
  });
});
