# Changelog

Seluruh perubahan penting pada proyek **Catatan & To-do dengan Login** dicatat di file ini.

Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/) dan penomoran versi mengacu pada [Semantic Versioning](https://semver.org/).

---

## [Unreleased]

*(Belum ada perubahan baru sejak rilis `v1.1.0`.)*

---

## [1.1.0] - 2026-12-27

### Added
- Panduan kontribusi (`CONTRIBUTING.md`), template laporan bug (`.github/ISSUE_TEMPLATE/bug_report.md`), template permintaan fitur (`.github/ISSUE_TEMPLATE/feature_request.md`), dan template Pull Request (`.github/PULL_REQUEST_TEMPLATE.md`) melalui PR #1.
- Badge status GitHub Actions CI, tautan *Live Demo* (`https://catatan-todo-frontend.vercel.app`), pembaruan pohon struktur repositori, dan bagian *Berkontribusi* di `README.md` melalui PR #2.
- File lisensi MIT (`LICENSE`), badge lisensi, dan bagian *Lisensi* di `README.md`.
- Tombol toggle tampilkan/sembunyikan kata sandi (`PasswordInput`) pada halaman `/login` dan `/register`.
- Halaman 404 (`NotFoundPage`) untuk rute yang tidak dikenal dengan tautan navigasi sesuai status login.
- Validasi Zod inline per-field pada form `/login` dan `/register` yang selaras dengan skema backend.
- Validasi Zod inline per-field pada `TaskForm` (PR #12) dan `CategoryManager` tambah/ubah (PR #14) dengan pesan selaras skema backend.
- Hook aksesibilitas `useModalFocusTrap` (*focus trap*, *scroll-lock*, `Escape`, pemulihan fokus) dan `aria-busy` pada `ConfirmDialog` (PR #13).
- Aksesibilitas & SEO Frontend: *skip-link* `"Lewati ke konten utama"` di `Layout`, judul tab browser dinamis per rute (`useDocumentTitle`), auto-fokus + shortcut `Escape` pada `TaskForm` dan edit kategori `CategoryManager`, `<meta name="description">`, `theme-color`, `favicon.svg`, serta `robots.txt` hingga audit Lighthouse mencapai **100/100** di seluruh kategori (PR #18, #20, #21).
- Dokumentasi & catatan belajar: `docs/BELAJAR_AUTH_ZOD.md`, `docs/BELAJAR_CRUD_DATABASE.md`, `docs/BELAJAR_TESTING_A11Y_OPTIMASI.md`, `docs/CHECKLIST_GITHUB_FASE1.md`, `docs/CHECKLIST_A11Y_LIGHTHOUSE.md`, dan pembaruan `README.md` (PR #9, #10, #11, #16, #21).

### Changed & Tested
- Ekstraksi helper `validateWithSchema` ke modul bersama (`frontend/src/schemas/validate.ts`) serta penambahan unit test untuk `api/client` dan `CategoryManager` (PR #8).
- Ekspor `buildTaskQueryString` serta penambahan unit test untuk `api/tasks`, `TaskFilters`, `Layout`, `useTasks`, `useCategories`, `useModalFocusTrap`, dan `ConfirmDialog` (PR #13, #15).
- Ekstraksi kalkulasi ringkasan status tugas satu-lintasan (`computeTaskSummary` di `utils/taskMetrics.ts`) dan perluasan cakupan unit/integrasi test untuk `useAuth`, `api/auth`, `api/categories`, `mockStore`, `useDebouncedValue`, `useDocumentTitle`, dan `publicAssets` (total 90 tes Vitest frontend, PR #22) serta 6 skenario Playwright E2E baru (`validation-and-a11y.spec.ts`, PR #20, #21).

### Fixed
- Penyeragaman kredensial akun demo (`demo@ya.id` / `12345678`) di `backend/prisma/seed.ts`, data mock frontend, petunjuk login `LoginPage`, tes `LoginPage`, dan `README.md` serta penambahan penghitung hari pengerjaan pasca-deploy di `README.md` (PR #17).
- Penambahan *debounce* `250ms` pada pencarian judul tugas (`useDebouncedValue`), guard respons API usang (`latestRequestIdRef`), dan status `isRefreshing` di `useTasks` + `TaskList` agar daftar tidak berkedip saat memfilter (PR #19).

---

## [1.0.0] - 2026-12-02

### Added
- **Autentikasi pengguna (`F1`):** registrasi akun, login, logout, hashing password dengan `bcryptjs`, token JWT (1 jam), serta penanganan sesi kedaluwarsa (`401` redirect ke `/login`).
- **Pengelolaan tugas (`F2`):** CRUD tugas lengkap (judul, deskripsi opsional, prioritas, status, tenggat opsional), pencarian judul, filter status/prioritas/kategori, dan pagination 10 item per halaman.
- **Kategori pribadi (`F3`):** CRUD kategori unik per pengguna dengan penghitungan `taskCount` dan relasi `ON DELETE SET NULL`.
- **Antarmuka & UX (`Soft Nordic Productivity`):** Hero Summary Card, pil kategori berbadge, grid kartu Bento responsif, tiga keadaan data (*memuat*, *error + coba lagi*, *kosong*), dan navigasi keyboard.
- **Arsitektur, Infrastruktur & Deploy:** `docker-compose.yml` (PostgreSQL 16), skema & migrasi Prisma + data seed, pipeline CI (`.github/workflows/ci.yml`), konfigurasi deploy Vercel (`backend/` dan `frontend/`), serta dokumentasi lengkap (`docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/openapi.yaml`, `docs/DESIGN_SYSTEM.md`, `README.md`).

### Fixed & Verified
- Penambalan kerentanan dependensi (`QA-01`, `QA-02`, `QA-04`) hingga `npm audit` mencatat 0 vulnerabilities pada `backend/` dan `frontend/`.
- Audit QA Putaran 2 dinyatakan **LOLOS** (`docs/QA_REPORT.md`) dengan verifikasi 16 tes integrasi backend (Vitest), 14 tes komponen frontend (Vitest), dan tes E2E Playwright.

---

[Unreleased]: https://github.com/ZenKaizen2026/catatan-todo-login-for-learn-v1/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/ZenKaizen2026/catatan-todo-login-for-learn-v1/releases/tag/v1.1.0
