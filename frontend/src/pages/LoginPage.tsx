import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { getErrorMessage, isMockMode } from '../api/client';
import { PasswordInput } from '../components/PasswordInput';
import { useAuth } from '../hooks/useAuth';
import {
  loginSchema,
  validateWithSchema,
  type FieldErrors,
  type LoginInput,
} from '../schemas/auth.schema';

export function LoginPage() {
  const navigate = useNavigate();
  const { user, isLoading, sessionMessage, clearSessionMessage, login } =
    useAuth();

  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<LoginInput>>({});
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isLoading && user) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);
    clearSessionMessage();

    const validation = validateWithSchema(loginSchema, { email, password });
    if (!validation.success) {
      setFieldErrors(validation.fieldErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      await login(validation.data);
      navigate('/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Login gagal. Silakan coba lagi.'));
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
              <rect x="4" y="11" width="16" height="10" rx="3" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
          </span>
          <div>
            <h1 className="auth-title">Masuk ke Catatan &amp; To-do</h1>
            <p className="auth-subtitle">
              Kelola tugas harian dan kategori pribadi Anda dengan tenang.
            </p>
          </div>
        </div>

        <div className="auth-body">
          {sessionMessage && (
            <div className="alert alert-warning" role="alert">
              {sessionMessage}
            </div>
          )}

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
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                className={fieldErrors.email ? 'input input-error' : 'input'}
                autoComplete="email"
                required
                placeholder="nama@contoh.id"
                value={email}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={
                  fieldErrors.email ? 'login-email-error' : undefined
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
                  id="login-email-error"
                  className="field-error"
                  aria-live="polite"
                >
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="login-password">Password</label>
              <PasswordInput
                id="login-password"
                className={fieldErrors.password ? 'input-error' : undefined}
                autoComplete="current-password"
                required
                placeholder="Masukkan password Anda"
                value={password}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={
                  fieldErrors.password ? 'login-password-error' : undefined
                }
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                disabled={isSubmitting}
              />
              {fieldErrors.password && (
                <p
                  id="login-password-error"
                  className="field-error"
                  aria-live="polite"
                >
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Memproses...' : 'Masuk'}
            </button>
          </form>

          {isMockMode() && (
            <div className="demo-hint">
              <p className="demo-hint-title">Akun Demo (Mode Mock):</p>
              <p>
                Email: <code>budi@contoh.id</code> · Password:{' '}
                <code>rahasia123</code>
              </p>
            </div>
          )}

          <p className="auth-footer">
            Belum punya akun?{' '}
            <Link to="/register" className="text-link">
              Daftar sekarang
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
