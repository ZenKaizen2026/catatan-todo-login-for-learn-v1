import { describe, expect, it } from 'vitest';
import {
  loginSchema,
  registerSchema,
  validateWithSchema,
} from '../src/schemas/auth.schema';

describe('auth.schema (Zod Frontend)', () => {
  it('menormalkan email (trim & lowercase) pada loginSchema saat valid', () => {
    const result = validateWithSchema(loginSchema, {
      email: '  Budi@Contoh.ID ',
      password: 'rahasia123',
    });

    expect(result).toEqual({
      success: true,
      data: {
        email: 'budi@contoh.id',
        password: 'rahasia123',
      },
    });
  });

  it('mengembalikan error per field sekaligus pada loginSchema jika tidak valid', () => {
    const result = validateWithSchema(loginSchema, {
      email: 'bukan-email',
      password: '',
    });

    expect(result).toEqual({
      success: false,
      fieldErrors: {
        email: 'Format email tidak valid.',
        password: 'Password wajib diisi.',
      },
    });
  });

  it('mengembalikan error konsisten per field pada registerSchema', () => {
    const result = validateWithSchema(registerSchema, {
      name: '   ',
      email: 'salah',
      password: '123',
    });

    expect(result).toEqual({
      success: false,
      fieldErrors: {
        name: 'Nama wajib diisi (1 sampai 100 karakter).',
        email: 'Format email tidak valid.',
        password: 'Password minimal 8 karakter.',
      },
    });
  });
});
