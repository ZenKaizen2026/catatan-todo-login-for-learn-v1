import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import { PasswordInput } from '../components/PasswordInput';
import { useAuth } from '../hooks/useAuth';
import {
  registerSchema,
  validateWithSchema,
  type FieldErrors,
  type RegisterInput,
} from '../schemas/auth.schema';

export function RegisterPage() {
  const navigate = useNavigate();
  const { user, isLoading, register } = useAuth();

  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<RegisterInput>>(
    {}
  );
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isLoading && user) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);

    const validation = validateWithSchema(registerSchema, {
      name,
      email,
      password,
    });
    if (!validation.success) {
      setFieldErrors(validation.fieldErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      await register(validation.data);
      navigate('/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Pendaftaran gagal. Silakan coba lagi.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <main className="card auth-card">
        <div className="auth-hero-banner">
          <span className="auth-hero-icon" aria-hidden="true">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="9" cy="8" r="4" />
              <path d="M2 20a7 7 0 0 1 14 0" />
              <path d="M19 8v6" />
              <path d="M16 11h6" />
            </svg>
          </span>
          <div>
            <h1 className="auth-title">Daftar Akun Baru</h1>
            <p className="auth-subtitle">
              Buat akun pribadi untuk mulai mencatat dan mengatur tugas Anda.
            </p>
          </div>
        </div>

        <div className="auth-body">
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <form
            className="stack-md"
            onSubmit={(event) => void handleSubmit(event)}
            noValidate
          >
            <div className="form-field">
              <label htmlFor="register-name">Nama lengkap</label>
              <input
                id="register-name"
                type="text"
                className={fieldErrors.name ? 'input input-error' : 'input'}
                autoComplete="name"
                maxLength={100}
                required
                placeholder="Contoh: Budi Santoso"
                value={name}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={
                  fieldErrors.name ? 'register-name-error' : undefined
                }
                onChange={(event) => {
                  setName(event.target.value);
                  if (fieldErrors.name) {
                    setFieldErrors((prev) => ({ ...prev, name: undefined }));
                  }
                }}
                disabled={isSubmitting}
              />
              {fieldErrors.name && (
                <p
                  id="register-name-error"
                  className="field-error"
                  aria-live="polite"
                >
                  {fieldErrors.name}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="register-email">Email</label>
              <input
                id="register-email"
                type="email"
                className={fieldErrors.email ? 'input input-error' : 'input'}
                autoComplete="email"
                maxLength={255}
                required
                placeholder="nama@contoh.id"
                value={email}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={
                  fieldErrors.email ? 'register-email-error' : undefined
                }
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                disabled={isSubmitting}
              />
              {fieldErrors.email && (
                <p
                  id="register-email-error"
                  className="field-error"
                  aria-live="polite"
                >
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="register-password">Password</label>
              <PasswordInput
                id="register-password"
                className={fieldErrors.password ? 'input-error' : undefined}
                autoComplete="new-password"
                minLength={8}
                maxLength={100}
                required
                placeholder="Minimal 8 karakter"
                value={password}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={
                  fieldErrors.password
                    ? 'register-password-error'
                    : 'register-password-hint'
                }
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      password: undefined,
                    }));
                  }
                }}
                disabled={isSubmitting}
              />
              {fieldErrors.password ? (
                <p
                  id="register-password-error"
                  className="field-error"
                  aria-live="polite"
                >
                  {fieldErrors.password}
                </p>
              ) : (
                <span id="register-password-hint" className="field-hint">
                  Gunakan minimal 8 karakter.
                </span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Mendaftar...' : 'Daftar'}
            </button>
          </form>

          <p className="auth-footer">
            Sudah punya akun?{' '}
            <Link to="/login" className="text-link">
              Masuk di sini
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
