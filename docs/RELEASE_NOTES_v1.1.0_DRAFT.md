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
- **Validasi Zod Inline Per-Field pada Auth (PR #7):**
  - Pemasangan `zod` di `frontend/` dengan skema `loginSchema` dan `registerSchema` yang pesannya selaras dengan backend (`auth.schema.ts`), lengkap dengan `aria-invalid` dan `aria-describedby`.

### Fixed
- **Perbaikan GitHub Actions CI (PR #5):**
  - Menambahkan `DATABASE_URL` pada langkah `Install dependencies` di backend agar `postinstall` (`prisma generate`) berjalan mulus, serta meningkatkan runner Node.js ke versi `22`.

---

## Perubahan Masih di Branch Terbuka (Menunggu Merge ke `main`)

- `chore/unit-tests-and-validation-refactor`: ekstraksi helper `validateWithSchema` ke `frontend/src/schemas/validate.ts` dan penambahan unit test untuk `api/client` serta `CategoryManager` (total 33 tes Vitest frontend).
- `chore/docs-auth-study-notes-and-readme`: pembaruan `README.md` (Fitur Utama, prasyarat Node `>= 22`, catatan tes) dan penambahan catatan belajar `docs/BELAJAR_AUTH_ZOD.md`.

---

## Sisa Target Sebelum Tag `v1.1.0`
- Administrasi GitHub Fase 1: papan GitHub Projects (Kanban), 8 GitHub Issues + milestone `v1.1`, dan *branch protection* `main`.
- Fase 2 tersisa: validasi inline `TaskForm`, audit aksesibilitas/Lighthouse (`>= 90`), dan melengkapi cakupan tes E2E Playwright.
