# Draf Catatan Rilis `v1.1.0` (Belum Dirilis)

> Dokumen draf ini disiapkan untuk merangkum perubahan sejak `v1.0.0` sebagai bahan memindahkan bagian `[Unreleased]` di `CHANGELOG.md` ketika milestone `v1.1.0` resmi ditandai (*tag*).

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
- **Aksesibilitas Dialog & Focus Trap (PR #13):**
  - Hook `useModalFocusTrap` (*Tab focus trap*, *body scroll lock*, `Escape`, pemulihan fokus) serta `aria-busy` pada `ConfirmDialog`.
- **Dokumentasi, Checklist & Catatan Belajar (PR #9, #10, #11, #16):**
  - Catatan belajar `docs/BELAJAR_AUTH_ZOD.md` dan `docs/BELAJAR_CRUD_DATABASE.md`, checklist `docs/CHECKLIST_GITHUB_FASE1.md` dan `docs/CHECKLIST_A11Y_LIGHTHOUSE.md`, draf rilis & refleksi mingguan, serta pembaruan `README.md` (prasyarat Node `>= 22`, Fitur Utama, Struktur Repositori).

### Changed & Tested
- **Refactor Validasi & Perluasan Cakupan Tes Frontend (PR #8, #13, #15):**
  - Ekstraksi helper `validateWithSchema` ke `frontend/src/schemas/validate.ts` dan ekspor `buildTaskQueryString` di `frontend/src/api/tasks.ts`.
  - Penambahan unit & integration test Vitest untuk `api/client`, `api/tasks`, `CategoryManager`, `TaskForm`, `TaskFilters`, `Layout`, `ConfirmDialog`, `useModalFocusTrap`, `useTasks`, `useCategories`, serta `DashboardFlow`.

### Fixed
- **Perbaikan GitHub Actions CI (PR #5):**
  - Menambahkan `DATABASE_URL` pada langkah `Install dependencies` di backend agar `postinstall` (`prisma generate`) berjalan mulus, serta meningkatkan runner Node.js ke versi `22`.

---

## Perubahan Masih di Branch Terbuka (Menunggu Merge ke `main`)

- `chore/demo-credentials-and-weekly-notes`: penyeragaman kredensial akun demo (`demo@ya.id` / `12345678`) di seed backend, mock frontend, `LoginPage`, tes, dan `README.md`; penambahan penghitung hari pengerjaan pasca-deploy di `README.md`; serta pembaruan draf rilis `v1.1.0` dan refleksi Pekan 3.

---

## Sisa Target Sebelum Tag `v1.1.0`
- Administrasi GitHub Fase 1 (manual di UI GitHub): papan GitHub Projects (Kanban), 8 GitHub Issues + milestone `v1.1`, dan *branch protection* `main`.
- Fase 2 tersisa: audit aksesibilitas/Lighthouse (`>= 90`) beserta pencatatan skor di `README.md`, serta perluasan cakupan tes E2E Playwright.
