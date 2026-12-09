import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/**
 * Halaman 404 untuk rute yang tidak dikenal dengan tautan kembali sesuai status sesi.
 */
export function NotFoundPage() {
  const { user, isLoading } = useAuth();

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
              <circle cx="12" cy="12" r="10" />
              <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
            </svg>
          </span>
          <div>
            <h1 className="auth-title">Halaman Tidak Ditemukan</h1>
            <p className="auth-subtitle">
              Alamat yang Anda buka tidak tersedia atau sudah dipindahkan.
            </p>
          </div>
        </div>

        <div className="auth-body">
          <span className="badge not-found-code tabular-nums">
            Kode Error 404
          </span>
          <p className="not-found-description">
            Periksa kembali alamat URL di browser Anda, atau kembali ke halaman
            utama untuk melanjutkan aktivitas.
          </p>

          {!isLoading && (
            <div className="not-found-actions">
              {user ? (
                <Link to="/" className="btn btn-primary btn-block">
                  Kembali ke Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" className="btn btn-primary">
                    Masuk ke Akun
                  </Link>
                  <Link to="/register" className="btn btn-secondary">
                    Daftar Akun
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
