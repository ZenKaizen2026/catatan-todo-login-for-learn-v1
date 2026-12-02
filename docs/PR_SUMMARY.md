# Ringkasan Pull Request — Catatan & To-do dengan Login (v1.0)

**Target merge:** `chore/qa` → `main` *(menunggu persetujuan Manusia pada Gate 2 — JANGAN merge sebelum disetujui)*
**Audit QA:** **LOLOS** pada Putaran 2 (`docs/QA_REPORT.md`, 0 temuan TINGGI/SEDANG, 1 temuan RENDAH).

---

## 1. Ringkasan Perubahan per Fitur

### F1 — Autentikasi (US-1 s.d. US-4)
- **Backend (`backend/src/routes/auth.ts`, `services/auth.service.ts`, `plugins/auth.ts`, `schemas/auth.schema.ts`):**
  - `POST /api/auth/register` (validasi Zod, normalisasi email lowercase, email unik `409 CONFLICT`, password min 8 karakter di-hash `bcryptjs` cost 10, kembalikan `201` + JWT).
  - `POST /api/auth/login` (verifikasi hash, pesan generik `401 INVALID_CREDENTIALS` tanpa membocorkan email/password mana yang salah).
  - `POST /api/auth/logout` dan `GET /api/auth/me` (terproteksi `app.authenticate`).
- **Frontend (`frontend/src/pages/LoginPage.tsx`, `RegisterPage.tsx`, `hooks/useAuth.tsx`, `App.tsx`, `api/client.ts`):**
  - Halaman daftar, login, proteksi rute (`AuthGuard`), penyimpanan JWT di `localStorage` (`todo_access_token`), serta penanganan otomatis `401 UNAUTHORIZED` dengan redirect ke `/login` + pesan sesi kedaluwarsa (US-4).

### F2 — Pengelolaan Tugas / CRUD (US-5 s.d. US-9)
- **Backend (`backend/src/routes/tasks.ts`, `services/task.service.ts`, `schemas/task.schema.ts`):**
  - `GET /api/tasks` dengan pagination (`page`, `limit` bawaan 10 maks 50), urutan terbaru (`createdAt DESC`), pencarian judul (`q`, case-insensitive), filter `status`, `priority`, `categoryId`, serta `include` kategori tunggal (anti N+1).
  - `POST /api/tasks`, `GET /api/tasks/:id`, `PATCH /api/tasks/:id` (status boleh maju/mundur `todo` ↔ `doing` ↔ `done`), dan `DELETE /api/tasks/:id` (`204`, hard delete).
  - Validasi kepemilikan ketat di service: `403 FORBIDDEN` untuk data milik user lain, `404 NOT_FOUND` untuk ID tidak ditemukan.
- **Frontend (`frontend/src/pages/DashboardPage.tsx`, `components/TaskForm.tsx`, `TaskList.tsx`, `TaskFilters.tsx`, `ConfirmDialog.tsx`, `hooks/useTasks.ts`):**
  - Form buat & ubah tugas, ubah status cepat, pencarian & filter lengkap, pagination, konfirmasi hapus (`ConfirmDialog` dengan dukungan tombol `Escape`), 3 keadaan UI (`loading`, `error`, `kosong`), dan Design System Soft Nordic (`docs/DESIGN_SYSTEM.md`).

### F3 — Kategori (US-10 & US-11)
- **Backend (`backend/src/routes/categories.ts`, `services/category.service.ts`, `schemas/category.schema.ts`):**
  - `GET /api/categories` (urut alfabetis `name ASC` + `taskCount` via `_count`), `POST`, `PATCH`, `DELETE /api/categories/:id`.
  - Cek keunikan nama kategori case-insensitive per pengguna (`409 CONFLICT`), proteksi kepemilikan (`403` vs `404`), dan relasi `ON DELETE SET NULL` di PostgreSQL sehingga menghapus kategori tidak menghapus tugas.
- **Frontend (`frontend/src/components/CategoryManager.tsx`, `hooks/useCategories.ts`):**
  - Panel manajemen kategori (buat, ubah inline, hapus dengan konfirmasi, filter tugas per kategori) lengkap dengan 3 keadaan UI (`loading`, `error`, `kosong`).

### Infrastruktur, Pengujian, & Perbaikan QA
- `docker-compose.yml` (PostgreSQL 16 Alpine dengan healthcheck), `backend/prisma/` (skema ERD, migrasi `init`, `seed.ts`, `prisma.config.ts`), serta CI workflow `.github/workflows/ci.yml`.
- Tes integrasi Backend (Vitest: 4 file, 16 tes), tes komponen Frontend (Vitest: 3 file, 14 tes), dan tes E2E Playwright (`frontend/tests/e2e/main-flow.spec.ts`) untuk seluruh alur PRD §10.
- Perbaikan keamanan QA Putaran 1 (`69f1d56`): upgrade `@fastify/jwt` v10, `zod` v4, `prisma` v7, `vitest` v5, dan penambalan `cross-spawn` → **0 kerentanan `npm audit`** di backend dan frontend.

---

## 2. Cara Menjalankan dan Menguji

### Prasyarat
- Node.js 20+ & npm
- Docker Desktop (untuk PostgreSQL 16)

### Langkah Menjalankan Aplikasi (Lokal)
1. **Jalankan database PostgreSQL:**
   ```powershell
   docker compose up -d --wait
   ```
2. **Siapkan environment & jalankan Backend (`http://localhost:3000`):**
   - Salin `backend/.env.example` menjadi `backend/.env` dan sesuaikan `JWT_SECRET` (minimal 32 karakter).
   ```powershell
   cd backend
   npm install
   npx prisma migrate deploy
   npm run prisma:seed
   npm run dev
   ```
3. **Siapkan environment & jalankan Frontend (`http://localhost:5173`):**
   - Salin `frontend/.env.example` menjadi `frontend/.env` (`VITE_API_BASE_URL=http://localhost:3000`, `VITE_USE_MOCK=false`).
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
   Akun demo hasil seed: `demo@contoh.id` / `rahasia123`.

### Langkah Menjalankan Pengujian
- **Backend (lint, typecheck, 16 tes integrasi, build):**
  ```powershell
  cd backend
  npm run lint; npm run typecheck; npm test; npm run build
  ```
- **Frontend (lint, typecheck, 14 tes komponen, build):**
  ```powershell
  cd frontend
  npm run lint; npm run typecheck; npm test; npm run build
  ```
- **Tes E2E Playwright (pastikan PostgreSQL, Backend `:3000`, dan Frontend `:5173` dengan `VITE_USE_MOCK=false` sedang berjalan):**
  ```powershell
  cd frontend
  npm run test:e2e
  ```

---

## 3. Daftar Temuan RENDAH yang Tersisa
Hanya tersisa **1 temuan RENDAH** dari `docs/QA_REPORT.md` (tidak menghalangi rilis v1.0):
- **QA-03 (RENDAH · Frontend):** Metrik ringkasan pada kartu hero `DashboardPage.tsx` (`Belum`, `Dikerjakan`, `Selesai`, dan `Progres penyelesaian %`) dihitung dari `tasksState.tasks` (maksimal 10 item di halaman aktif / hasil filter), bukan total seluruh tugas pengguna. Disarankan menambah label konteks ("Halaman ini") atau endpoint statistik agregat di v2.

---

## 4. Keputusan Teknis Penting (Rujukan `docs/ARCHITECTURE.md`)
- **ADR-01 (Autentikasi JWT Stateless):** Menggunakan JWT Access Token (`HS256`, masa berlaku 1 jam, tanpa refresh token di v1) dan hash password `bcryptjs` (cost factor 10).
- **ADR-02 (Penyimpanan Token di `localStorage`):** Token disimpan di `localStorage` (`todo_access_token`) dan dikirim lewat header `Authorization: Bearer`. Mitigasi XSS: tanpa `dangerouslySetInnerHTML`, escaping bawaan React, token berumur pendek, dan CORS terbatas ke origin frontend.
- **ADR-03 (Semantik 403 vs 404):** Mengembalikan `403 FORBIDDEN` bila resource ada tetapi milik pengguna lain, dan `404 NOT_FOUND` bila ID tidak ada (selaras dengan tujuan belajar & Bug Lab PRD §2 & §12).
- **ADR-04 (Hard Delete + Konfirmasi):** Tugas dan kategori dihapus permanen dengan dialog konfirmasi di UI; menghapus kategori memicu `ON DELETE SET NULL` agar tugas tetap ada sebagai "Tanpa kategori".
- **ADR-05 & ADR-06 (Validasi Zod & Error Seragam):** Seluruh input divalidasi dengan Zod sebelum ke service/DB, dan seluruh error dikembalikan dalam format seragam `{ "error": { "code": "...", "message": "..." } }`.
