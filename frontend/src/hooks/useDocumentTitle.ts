import { useEffect } from 'react';

export const BASE_DOCUMENT_TITLE = 'Catatan & To-do';

const ROUTE_DOCUMENT_TITLES: Record<string, string> = {
  '/': 'Dashboard Tugas',
  '/login': 'Masuk ke Akun',
  '/register': 'Daftar Akun Baru',
};

const NOT_FOUND_PAGE_TITLE = 'Halaman Tidak Ditemukan (404)';

/**
 * Memetakan pathname URL ke judul halaman yang mudah dipahami pengguna dan screen reader.
 */
export function resolveDocumentTitle(pathname: string): string {
  return ROUTE_DOCUMENT_TITLES[pathname] ?? NOT_FOUND_PAGE_TITLE;
}

/**
 * Memperbarui `document.title` secara dinamis per halaman dan mengembalikannya saat unmount.
 */
export function useDocumentTitle(pageTitle?: string): void {
  useEffect(() => {
    const trimmed = pageTitle?.trim();
    document.title = trimmed
      ? `${trimmed} — ${BASE_DOCUMENT_TITLE}`
      : BASE_DOCUMENT_TITLE;

    return () => {
      document.title = BASE_DOCUMENT_TITLE;
    };
  }, [pageTitle]);
}
