import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { getErrorMessage, isMockMode } from '../api/client';
import { useAuth } from '../hooks/useAuth';

export function LoginPage() {
  const navigate = useNavigate();
  const { user, isLoading, sessionMessage, clearSessionMessage, login } =
    useAuth();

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
    clearSessionMessage();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Masukkan alamat email yang valid.');
      return;
    }

    if (!password) {
      setError('Password wajib diisi.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ email: trimmedEmail, password });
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
        <div className="auth-header">
          <h1 className="auth-title">Masuk ke Catatan &amp; To-do</h1>
          <p className="auth-subtitle">
            Kelola tugas harian dan kategori pribadi Anda di satu tempat.
          </p>
        </div>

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
              className="input"
              autoComplete="email"
              required
              placeholder="nama@contoh.id"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={isSubmitting}
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              className="input"
              autoComplete="current-password"
              required
              placeholder="Masukkan password Anda"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={isSubmitting}
            />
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
      </main>
    </div>
  );
}
