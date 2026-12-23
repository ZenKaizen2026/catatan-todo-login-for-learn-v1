import type { ReactNode } from 'react';
import { isMockMode } from '../api/client';
import type { User } from '../types/api';

interface LayoutProps {
  user: User;
  onLogout: () => Promise<void>;
  children: ReactNode;
}

function getUserInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return 'U';
  }
  const first = parts[0]?.[0] ?? '';
  const second = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '';
  return (first + second).toUpperCase() || 'U';
}

export function Layout({ user, onLogout, children }: LayoutProps) {
  const initials = getUserInitials(user.name);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Lewati ke konten utama
      </a>
      <header className="app-header">
        <div className="app-header-inner">
          <div className="brand-group">
            <span className="brand-icon" aria-hidden="true">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="4" y="4" width="16" height="16" rx="4" />
                <path d="M9 12.2 11.2 14.4 15.5 9.8" />
              </svg>
            </span>
            <h1 className="brand-title">Catatan &amp; To-do</h1>
            {isMockMode() && (
              <span
                className="badge badge-mock"
                title="Menggunakan data mock lokal"
              >
                Mode Mock
              </span>
            )}
          </div>
          <nav className="header-actions" aria-label="Navigasi akun">
            <div className="user-profile-pill">
              <span className="user-avatar" aria-hidden="true">
                {initials}
              </span>
              <div className="user-summary">
                <span className="user-name">{user.name}</span>
                <span className="user-email">{user.email}</span>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-pill"
              onClick={() => void onLogout()}
            >
              Keluar
            </button>
          </nav>
        </div>
      </header>
      <main id="main-content" className="app-main" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
