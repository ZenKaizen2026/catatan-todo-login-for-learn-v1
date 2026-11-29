import type { ReactNode } from 'react';
import { isMockMode } from '../api/client';
import type { User } from '../types/api';

interface LayoutProps {
  user: User;
  onLogout: () => Promise<void>;
  children: ReactNode;
}

export function Layout({ user, onLogout, children }: LayoutProps) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="brand-group">
            <h1 className="brand-title">Catatan &amp; To-do</h1>
            {isMockMode() && (
              <span className="badge badge-info" title="Menggunakan data mock lokal">
                Mode Mock
              </span>
            )}
          </div>
          <nav className="header-actions" aria-label="Navigasi akun">
            <div className="user-summary">
              <span className="user-name">{user.name}</span>
              <span className="user-email">{user.email}</span>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => void onLogout()}
            >
              Keluar
            </button>
          </nav>
        </div>
      </header>
      <main className="app-main">{children}</main>
    </div>
  );
}
