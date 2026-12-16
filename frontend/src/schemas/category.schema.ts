import { z } from 'zod';
import { validateWithSchema } from './auth.schema';

/**
 * Skema validasi kategori yang pesannya selaras dengan `backend/src/schemas/category.schema.ts`.
 */
export const categoryBodySchema = z.object({
  name: z
    .string({ error: 'Nama kategori wajib diisi.' })
    .trim()
    .min(1, 'Nama kategori wajib diisi (1 sampai 50 karakter).')
    .max(50, 'Nama kategori maksimal 50 karakter.'),
});

export type CategoryFormInput = z.infer<typeof categoryBodySchema>;

/**
 * Memvalidasi input nama kategori sebelum dikirim ke API.
 */
export function validateCategoryForm(name: string) {
  return validateWithSchema(categoryBodySchema, { name });
}
