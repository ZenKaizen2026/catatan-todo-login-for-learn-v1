# Catatan & To-do dengan Login (Proyek #1 — v1.1.0)

[![CI](https://github.com/ZenKaizen2026/catatan-todo-login-for-learn-v1/actions/workflows/ci.yml/badge.svg)](https://github.com/ZenKaizen2026/catatan-todo-login-for-learn-v1/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Live Demo:** [catatan-todo-frontend.vercel.app](https://catatan-todo-frontend.vercel.app)
**Akun Demo:** Email `demo@ya.id` · Password `12345678` *(seragam untuk Live Demo, seed PostgreSQL lokal, dan mode mock Frontend)*
**Progres Pengembangan Aktif:** **Hari ke-26 pasca-deploy** *(dihitung sejak deploy perdana `v1.0.0` pada 2 Desember 2026 hingga rilis `v1.1.0` pada 27 Desember 2026 — proyek ini terus dikembangkan secara berkelanjutan oleh pemilik)*

> **Catatan Live Demo Produksi:** Pipeline deploy produksi (`backend/vercel.json`) hanya menjalankan migrasi skema (`prisma migrate deploy`) tanpa menjalankan `seed` otomatis. Pastikan akun `demo@ya.id` / `12345678` sudah didaftarkan sekali di Live Demo (atau lewat `npm run prisma:seed` ke database produksi) agar pengunjung langsung bisa login.

Aplikasi web **full-stack** untuk mencatat dan mengelola tugas harian pribadi secara aman. Dibangun sebagai proyek fondasi belajar menggunakan alur kerja industri (*PRD → Arsitektur & Kontrak OpenAPI → Implementasi Paralel → Integrasi → Audit QA → Review → Rilis*).

---

## Fitur Utama

1. **F1 — Autentikasi Pengguna (`US-1` s.d. `US-4`)**
   - Pendaftaran akun baru (email unik, password minimal 8 karakter di-hash dengan `bcryptjs`), login, logout, toggle tampilkan/sembunyikan kata sandi (`PasswordInput`), validasi Zod inline per-field di Frontend & Backend, dan penanganan sesi kedaluwarsa otomatis (`401` → redirect ke `/login` dengan pesan jelas).
2. **F2 — Pengelolaan Tugas (`US-5` s.d. `US-9`)**
   - CRUD tugas lengkap (judul, deskripsi opsional, prioritas `rendah`/`sedang`/`tinggi`, status `todo`/`doing`/`done`, tenggat opsional, kategori opsional) dengan validasi Zod inline per-field di Frontend & Backend.
   - Pencarian judul, filter berdasarkan status/prioritas/kategori, dan pagination bawaan 10 item per halaman (urutan terbaru).
   - Dialog konfirmasi aksesibel (*focus trap* & pemulihan fokus keyboard) sebelum menghapus tugas serta isolasi kepemilikan data di sisi server (`403 Forbidden` jika mengakses data milik pengguna lain).
3. **F3 — Kategori Pribadi (`US-10`, `US-11`)**
   - CRUD kategori unik per pengguna (case-insensitive) dengan validasi Zod inline serta jumlah tugas (`taskCount`).
   - Menghapus kategori **tidak** menghapus tugas di dalamnya — tugas berubah menjadi *"Tanpa kategori"* (`ON DELETE SET NULL`).
4. **Antarmuka & UX (`Soft Nordic Productivity`)**
   - Hero Summary Card dengan progress bar penyelesaian, pil kategori berbadge, grid kartu Bento 2 kolom (responsif 320px–1440px), halaman 404 ramah untuk rute tidak dikenal, 3 keadaan data wajib (*memuat*, *error + coba lagi*, *kosong*), dan aksesibilitas keyboard (`Tab` trap & `Escape` di modal).

---

## Stack Teknologi

| Lapisan | Teknologi |
|---|---|
| Bahasa | TypeScript (`strict`, tanpa `any`) |
| Frontend | React 19 + Vite 6 + React Router |
| Backend | Node.js + Fastify 5 + `@fastify/jwt` v10 + `@fastify/cors` |
| Database & ORM | PostgreSQL 16 (Docker) + Prisma 7 (`@prisma/adapter-pg`) |
| Validasi | Zod v4 |
| Pengujian | Vitest v5 (unit & integrasi) + Playwright (E2E) |
| Infrastruktur & CI | Docker Compose (lokal) + GitHub Actions (`.github/workflows/ci.yml`) |

---

## Struktur Repositori

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/       # Template laporan bug & permintaan fitur
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/ci.yml      # Pipeline CI (lint, typecheck, test backend & frontend)
├── .env.example              # Contoh variabel lingkungan PostgreSQL lokal
├── CHANGELOG.md              # Catatan perubahan tiap rilis proyek
├── CONTRIBUTING.md           # Panduan alur kontribusi, kode, desain, dan cek wajib
├── LICENSE                   # Lisensi MIT proyek
├── docker-compose.yml        # PostgreSQL 16 lokal
├── STATUS.md                 # Papan progres & log keputusan proyek
├── docs/
│   ├── PRD.md                # Spesifikasi produk & user stories (US-1..US-11)
│   ├── ARCHITECTURE.md       # Diagram sistem, ERD, struktur folder, dan ADR
│   ├── DESIGN_SYSTEM.md      # Token warna, tipografi, dan prototipe Soft Nordic
│   ├── BELAJAR_AUTH_ZOD.md   # Catatan belajar alur Auth, JWT, & Zod untuk pemula
│   ├── BELAJAR_CRUD_DATABASE.md # Catatan belajar CRUD Tugas, Kategori, & PostgreSQL
│   ├── BELAJAR_TESTING_A11Y_OPTIMASI.md # Catatan belajar Vitest, Playwright, A11y & Lighthouse
│   ├── CHECKLIST_A11Y_LIGHTHOUSE.md # Panduan audit aksesibilitas & Lighthouse Fase 2
│   ├── CHECKLIST_GITHUB_FASE1.md    # Panduan Milestone, Projects, & Branch Protection
│   ├── openapi.yaml          # Kontrak REST API (14 endpoint, sumber kebenaran)
│   ├── QA_REPORT.md          # Laporan audit QA Putaran 2 (Verdict: LOLOS)
│   ├── RELEASE_NOTES_v1.1.0.md # Catatan rilis resmi v1.1.0
│   └── PR_SUMMARY.md         # Ringkasan review & Pull Request
├── backend/                  # REST API Fastify + Prisma + Vitest
└── frontend/                 # Web App React + Vite + Vitest + Playwright E2E
```

---

## Cara Menjalankan Secara Lokal

### Prasyarat
- **Node.js** `>= 22` dan **npm** (selaras dengan pipeline CI)
- **Docker Desktop** (untuk menjalankan PostgreSQL 16)

### 1. Salin repositori & nyalakan PostgreSQL
```bash
git clone https://github.com/ZenKaizen2026/catatan-todo-login-for-learn-v1.git
cd catatan-todo-login-for-learn-v1
docker compose up -d --wait
```

### 2. Siapkan & jalankan Backend (port `3000`)
```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed
npm run dev
```
*(Di Windows PowerShell, ganti `cp` dengan `Copy-Item .env.example .env`. Pastikan mengubah `JWT_SECRET` di `backend/.env` untuk lingkungan produksi.)*

Akun demo hasil seed:
- **Email:** `demo@ya.id`
- **Password:** `12345678`

### 3. Siapkan & jalankan Frontend (port `5173`)
Buka terminal baru dari root proyek:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Buka browser ke **`http://localhost:5173`**.

*(Tips: jika ingin menjalankan Frontend tanpa Backend menggunakan data mock lokal, ubah `VITE_USE_MOCK="true"` di `frontend/.env` lalu login dengan `demo@ya.id` / `12345678`.)*

---

## Cara Menjalankan Pemeriksaan & Tes

### Backend (`backend/`)
```bash
npm run lint        # ESLint
npm run typecheck   # TypeScript strict check
npm test            # 16 tes integrasi Vitest (butuh PostgreSQL Docker aktif)
npm run build       # Kompilasi TypeScript ke dist/
npm audit           # Audit keamanan dependensi
```

### Frontend (`frontend/`)
```bash
npm run lint        # ESLint
npm run typecheck   # TypeScript strict check
npm test            # 90 tes unit & komponen Vitest (menggunakan mode mock terisolasi)
npm run build       # Build produksi Vite ke dist/
npm audit           # Audit keamanan dependensi
```

### Tes End-to-End Playwright (`frontend/`)
Pastikan PostgreSQL Docker, Backend (`:3000`), dan Frontend (`:5173`, `VITE_USE_MOCK="false"`) sedang berjalan, lalu jalankan:
```bash
cd frontend
npm run test:e2e
```

### Skor Kualitas & Aksesibilitas (Lighthouse `v13.9.1`)
Diaudit pada build produksi lokal (`vite preview`, 24 Desember 2026; halaman `/` menggunakan data mock lokal terautentikasi):

| Halaman | Mode | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|---|
| `/login` | Mobile & Desktop | **100** | **100** | **100** | **100** |
| `/register` | Mobile | **100** | **100** | **100** | **100** |
| `/halaman-404` | Mobile | **100** | **100** | **100** | **100** |
| `/` (Dashboard) | Mobile & Desktop | **100** | **100** | **100** | **100** |

Detail daftar periksa aksesibilitas tersedia di [`docs/CHECKLIST_A11Y_LIGHTHOUSE.md`](docs/CHECKLIST_A11Y_LIGHTHOUSE.md).

---

## Keputusan Teknis Penting (Ringkasan ADR)

Detail lengkap tersedia di [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md):
1. **Stateless JWT (1 jam) tanpa Refresh Token:** Memudahkan pembelajaran alur autentikasi & skenario sesi kedaluwarsa (`US-4`). Password di-hash dengan `bcryptjs` (cost 10).
2. **Penyimpanan Token di `localStorage`:** Transparan di DevTools dan bertahan saat refresh; risiko XSS dimitigasi dengan melarang `dangerouslySetInnerHTML`, escaping bawaan React, token berumur pendek, dan CORS ketat.
3. **`403 Forbidden` vs `404 Not Found`:** Mengembalikan `403` saat ID valid tetapi milik pengguna lain, dan `404` saat ID tidak ada (selaras dengan tujuan belajar membedakan status HTTP; memakai UUID v4).
4. **Hard Delete dengan Konfirmasi:** Menjaga query tetap bersih dan menghindari bentrok constraint unik kategori.
5. **Format Error Seragam & Anti-N+1:** Seluruh error dikembalikan dalam `{ "error": { "code", "message" } }` oleh `errorHandler.ts`; daftar tugas & kategori memakai Prisma `include` dan `_count`.

---

## Panduan Deploy Produksi (Ringkas)

1. **Database (PostgreSQL 16):**
   - Sediakan instance PostgreSQL terkelola (misalnya Neon, Supabase, atau Railway) dan salin `DATABASE_URL`.
2. **Backend (Node.js / Fastify — misal Railway, Render, atau Fly.io):**
   - Atur root directory ke `backend/`.
   - **Build command:** `npm ci && npx prisma generate && npm run build`
   - **Release/Migration command:** `npx prisma migrate deploy`
   - **Start command:** `npm start`
   - **Environment variables wajib:**
     - `PORT` (disediakan platform)
     - `DATABASE_URL` (URL PostgreSQL produksi)
     - `JWT_SECRET` (string acak kuat minimal 32 karakter — **wajib diganti dari nilai lokal**)
     - `JWT_EXPIRES_IN="1h"`
     - `CORS_ORIGIN` (URL domain Frontend produksi, misal `https://catatan-todo.vercel.app`)
3. **Frontend (Static SPA React — misal Vercel, Netlify, atau Cloudflare Pages):**
   - Atur root directory ke `frontend/`.
   - **Build command:** `npm ci && npm run build`
   - **Output directory:** `dist`
   - **Environment variables:**
     - `VITE_API_BASE_URL` (URL publik Backend produksi)
     - `VITE_USE_MOCK="false"`
   - Aktifkan *SPA rewrite* (`/* → /index.html`) agar route `/login` dan `/register` tidak 404 saat di-refresh.
4. **Verifikasi pasca-deploy:**
   - Cek `GET <BACKEND_URL>/health` mengembalikan `200 { "status": "ok", "database": "connected" }`.
   - Uji daftar akun, login, buat kategori, buat tugas, refresh halaman, hapus, dan logout di URL produksi.

---

## Berkontribusi

Silakan baca [`CONTRIBUTING.md`](CONTRIBUTING.md) untuk aturan penamaan branch (`feat/`, `chore/`, `fix/`), format *Conventional Commits*, standar TypeScript & Zod, serta daftar pemeriksaan wajib sebelum membuka Pull Request.

---

## Lisensi

Proyek ini dirilis di bawah lisensi [MIT](LICENSE).
