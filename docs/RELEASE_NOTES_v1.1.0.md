# Catatan Rilis `v1.1.0` — 27 Desember 2026

> Rilis minor pertama pasca-deploy `v1.0.0` (2 Desember 2026) yang merangkum seluruh penguatan fondasi repositori, validasi form menyeluruh, aksesibilitas keyboard, optimasi Lighthouse `100/100`, serta perluasan tes otomatis dan catatan belajar (PR #1–#23).

---

## Ringkasan Perubahan (Sudah Masuk di `main`)

### Added
- **Fondasi Repositori (PR #1–#4):**
  - `CONTRIBUTING.md`, template Issue (`bug_report.md`, `feature_request.md`), dan template Pull Request.
  - Badge status GitHub Actions CI, badge lisensi MIT, dan tautan *Live Demo* di `README.md`.
  - File `LICENSE` (MIT) dan `CHANGELOG.md` (format Keep a Changelog 1.1.0).
- **Toggle Tampilkan/Sembunyikan Kata Sandi (PR #5):**
  - Komponen reusable `PasswordInput.tsx` dengan ikon SVG dan atribut aksesibilitas (`aria-label`, `aria-pressed`) pada halaman `/login` dan `/register`.
- **Halaman 404 Ramah Pengguna (PR #6):**
  - Halaman `NotFoundPage.tsx` untuk rute tidak dikenal (`*`) dengan tautan navigasi sesuai status login pengguna.
- **Validasi Zod Inline Per-Field Menyeluruh (PR #7, #12, #14):**
  - Pemasangan `zod` di `frontend/` dengan skema `auth.schema.ts`, `task.schema.ts`, dan `category.schema.ts` yang pesannya selaras dengan backend, lengkap dengan `aria-invalid` dan `aria-describedby`.
- **Aksesibilitas Dialog, Form & Navigasi Keyboard (PR #13, #18, #20):**
  - Hook `useModalFocusTrap` (*Tab focus trap*, *body scroll lock*, `Escape`, pemulihan fokus) dan `aria-busy` pada `ConfirmDialog`.
  - Tautan *skip-link* (`Lewati ke konten utama`) + landmark `#main-content` di `Layout`, judul tab browser dinamis per rute (`useDocumentTitle`), serta auto-fokus dan shortcut `Escape` di `TaskForm` dan edit kategori `CategoryManager`.
- **Aset Publik, Metadata SEO & Audit Lighthouse `100/100` (PR #18, #21):**
  - Menambahkan `<meta name="description">`, `theme-color`, ikon `frontend/public/favicon.svg`, dan `frontend/public/robots.txt`, serta mencatat skor Lighthouse (`Performance 100`, `Accessibility 100`, `Best Practices 100`, `SEO 100`) di `README.md` dan `docs/CHECKLIST_A11Y_LIGHTHOUSE.md`.
- **Dokumentasi, Checklist & Catatan Belajar (PR #9, #10, #11, #16, #17, #21):**
  - Catatan belajar `docs/BELAJAR_AUTH_ZOD.md`, `docs/BELAJAR_CRUD_DATABASE.md`, dan `docs/BELAJAR_TESTING_A11Y_OPTIMASI.md`, checklist `docs/CHECKLIST_GITHUB_FASE1.md` & `docs/CHECKLIST_A11Y_LIGHTHOUSE.md`, draf rilis & refleksi mingguan, serta pembaruan `README.md` (prasyarat Node `>= 22`, Fitur Utama, Struktur Repositori, progres pasca-deploy, dan akun demo seragam).

### Changed & Tested
- **Refactor Validasi, Metrik & Perluasan Cakupan Tes Frontend (PR #8, #13, #15, #20, #21, #22):**
  - Ekstraksi helper `validateWithSchema` (`schemas/validate.ts`), ekspor `buildTaskQueryString` (`api/tasks.ts`), serta ekstraksi fungsi satu-lintasan `computeTaskSummary` (`utils/taskMetrics.ts`).
  - Penambahan unit & integration test Vitest hingga **90 tes (26 file)** dan penambahan spek Playwright E2E `validation-and-a11y.spec.ts` (**6 skenario** di Chromium).

### Fixed
- **Perbaikan GitHub Actions CI (PR #5):**
  - Menambahkan `DATABASE_URL` pada langkah `Install dependencies` di backend agar `postinstall` (`prisma generate`) berjalan mulus, serta meningkatkan runner Node.js ke versi `22`.
- **Penyeragaman Akun Demo (PR #17):**
  - Menyeragamkan kredensial demo ke `demo@ya.id` / `12345678` di `backend/prisma/seed.ts`, data mock frontend, `LoginPage`, tes, dan `README.md`.
- **Debounce Pencarian & Pelindung Race Condition (PR #19):**
  - Menambahkan `useDebouncedValue` (`250ms`), guard respons API usang (`latestRequestIdRef`), dan status `isRefreshing` di `useTasks` + `TaskList`.

---

## Status Rilis `v1.1.0`
- **Teknis Kode & Kualitas (Fase 2):** Seluruh perbaikan utama, 90 tes unit/integrasi Vitest frontend, 16 tes integrasi backend, 6 skenario E2E Playwright baru, CI hijau, dan skor Lighthouse (`100/100`) telah tuntas di `main`.
- **Catatan Administrasi GitHub Fase 1 (opsional manual di UI GitHub):** Papan GitHub Projects (Kanban), 8 GitHub Issues + milestone `v1.1`, dan *branch protection* `main` (panduan lengkap ada di `docs/CHECKLIST_GITHUB_FASE1.md`).
