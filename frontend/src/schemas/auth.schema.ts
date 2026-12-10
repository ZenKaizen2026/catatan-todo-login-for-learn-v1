import { z } from 'zod';

/**
 * Skema validasi registrasi yang selaras dengan kontrak backend (`backend/src/schemas/auth.schema.ts`).
 */
export const registerSchema = z.object({
  name: z
    .string({ error: 'Nama wajib diisi.' })
    .trim()
    .min(1, 'Nama wajib diisi (1 sampai 100 karakter).')
    .max(100, 'Nama maksimal 100 karakter.'),
  email: z
    .string({ error: 'Email wajib diisi.' })
    .trim()
    .toLowerCase()
    .email('Format email tidak valid.')
    .max(255, 'Email maksimal 255 karakter.'),
  password: z
    .string({ error: 'Password wajib diisi.' })
    .min(8, 'Password minimal 8 karakter.')
    .max(100, 'Password maksimal 100 karakter.'),
});

/**
 * Skema validasi login yang selaras dengan kontrak backend (`backend/src/schemas/auth.schema.ts`).
 */
export const loginSchema = z.object({
  email: z
    .string({ error: 'Email wajib diisi.' })
    .trim()
    .toLowerCase()
    .email('Format email tidak valid.')
    .max(255, 'Email maksimal 255 karakter.'),
  password: z
    .string({ error: 'Password wajib diisi.' })
    .min(1, 'Password wajib diisi.')
    .max(100, 'Password maksimal 100 karakter.'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export type FieldErrors<T extends Record<string, unknown>> = Partial<
  Record<keyof T, string>
>;

export type ValidationResult<T extends Record<string, unknown>> =
  | { success: true; data: T }
  | { success: false; fieldErrors: FieldErrors<T> };

/**
 * Memvalidasi objek input memakai skema Zod dan mengembalikan pesan error pertama per field.
 */
export function validateWithSchema<T extends Record<string, unknown>>(
  schema: z.ZodType<T>,
  values: Record<keyof T, unknown>
): ValidationResult<T> {
  const parsed = schema.safeParse(values);
  if (parsed.success) {
    return { success: true, data: parsed.data };
  }

  const fieldErrors: FieldErrors<T> = {};
  for (const issue of parsed.error.issues) {
    const fieldName = issue.path[0];
    if (typeof fieldName === 'string' && !(fieldName in fieldErrors)) {
      fieldErrors[fieldName as keyof T] = issue.message;
    }
  }

  return { success: false, fieldErrors };
}
