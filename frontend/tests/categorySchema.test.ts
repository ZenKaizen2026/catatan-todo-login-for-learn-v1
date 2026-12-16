import { describe, expect, it } from 'vitest';
import { validateCategoryForm } from '../src/schemas/category.schema';

describe('category.schema (Zod Frontend)', () => {
  it('merapikan spasi nama kategori yang valid', () => {
    expect(validateCategoryForm('  Kuliah Pagi  ')).toEqual({
      success: true,
      data: { name: 'Kuliah Pagi' },
    });
  });

  it('menolak nama kategori kosong atau hanya spasi', () => {
    expect(validateCategoryForm('   ')).toEqual({
      success: false,
      fieldErrors: {
        name: 'Nama kategori wajib diisi (1 sampai 50 karakter).',
      },
    });
  });

  it('menolak nama kategori lebih dari 50 karakter', () => {
    expect(validateCategoryForm('a'.repeat(51))).toEqual({
      success: false,
      fieldErrors: {
        name: 'Nama kategori maksimal 50 karakter.',
      },
    });
  });
});
