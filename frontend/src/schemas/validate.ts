import type { z } from 'zod';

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
