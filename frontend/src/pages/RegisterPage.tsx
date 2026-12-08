import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import { PasswordInput } from '../components/PasswordInput';
import { useAuth } from '../hooks/useAuth';

export function RegisterPage() {
  const navigate = useNavigate();
  const { user, isLoading, register } = useAuth();

  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isLoading && user) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    if (trimmedName.length < 1 || trimmedName.length > 100) {
      setError('Nama wajib diisi (1 sampai 100 karakter).');
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Masukkan alamat email yang valid.');
      return;
    }

    if (password.length < 8) {
      setError('Password minimal 8 karakter.');
      return;
    }

    if (password.length > 100) {
      setError('Password maksimal 100 karakter.');
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        name: trimmedName,
        email: trimmedEmail,
        password,
      });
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
                className="input"
                autoComplete="name"
                maxLength={100}
                required
                placeholder="Contoh: Budi Santoso"
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div className="form-field">
              <label htmlFor="register-email">Email</label>
              <input
                id="register-email"
                type="email"
                className="input"
                autoComplete="email"
                maxLength={255}
                required
                placeholder="nama@contoh.id"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div className="form-field">
              <label htmlFor="register-password">Password</label>
              <PasswordInput
                id="register-password"
                autoComplete="new-password"
                minLength={8}
                maxLength={100}
                required
                placeholder="Minimal 8 karakter"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={isSubmitting}
              />
              <span className="field-hint">Gunakan minimal 8 karakter.</span>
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
