# STATUS.md — Papan Status Proyek

Proyek: Catatan & To-do dengan Login (Proyek #1 — For Learn)
Folder: `Web/catatan-todo-login-for-learn-v1`
Fase saat ini: Selesai — v1.0 dirilis ke branch `main` (Fase 0–7 tuntas)
Putaran perbaikan QA: 1 / 3
Gate 1: disetujui (2026-11-25) · Gate 2: disetujui (2026-12-02)

| ID | Tugas | Pemilik | Status | Catatan |
|---|---|---|---|---|
| T01 | Susun PRD | Koordinator | DONE | `docs/PRD.md` terverifikasi lengkap (F1–F3, US-1 s.d. US-11, out-of-scope, DoD) |
| T02 | Rancang arsitektur + openapi.yaml | Arsitek | DONE | `docs/ARCHITECTURE.md` dan `docs/openapi.yaml` selesai dan saling konsisten |
| T03 | Setup repo, Docker, CI | Koordinator | DONE | Repo Git, branch (`feat/backend`, `feat/frontend`), `docker-compose.yml`, `.env.example`, `.gitignore`, dan CI selesai; `docker compose up -d` terverifikasi menjalankan `catatan-todo-db` (PostgreSQL 16) dalam status `healthy` |
| T04 | Implementasi backend | Backend | DONE | 14 endpoint REST API, migrasi Prisma + seed, validasi Zod, lint/typecheck/build/16 tes Vitest lolos di `feat/backend` (`b19bab0`) |
| T05 | Implementasi frontend (mock) | Frontend | DONE | React + Vite + TS strict + Design System Soft Nordic (`docs/DESIGN_SYSTEM.md`), lint/typecheck/build/14 tes Vitest lolos di `feat/frontend` (`61197a7`) |
| T06 | Integrasi | Backend + Frontend | DONE | Branch `feat/backend` & `feat/frontend` digabung di `feat/integration`, mock dialihkan ke API asli (`VITE_USE_MOCK=false`), alur E2E live terverifikasi lulus tanpa console error |
| T07 | Audit QA | QA & Reviewer | DONE | Audit Putaran 2 di `chore/qa` **LOLOS** (8/8 checklist, 0 vulnerabilities `npm audit`, 16/16 BE + 14/14 FE + 1/1 Playwright E2E); lihat `docs/QA_REPORT.md` |
| T08 | Review + Pull Request | QA & Reviewer | DONE | Ringkasan PR lengkap di `docs/PR_SUMMARY.md`; 0 temuan TINGGI/SEDANG, 1 temuan RENDAH (`QA-03`) dicatat |
| T09 | README + deploy | Koordinator | DONE | Merge ke `main`, `README.md` lengkap (fitur, stack, cara menjalankan, tes, ADR, panduan deploy), dan di-push ke GitHub |

## Log keputusan
- **2026-11-24:** Proyek #1 dimulai dalam mode belajar bertahap (tidak langsung full multi-agent paralel dalam satu hari). Folder proyek dibuat di `Web/catatan-todo-login-for-learn-v0` (akhiran `v0` menandakan Fase 0).
- **2026-11-24:** Fase 0 (`docs/PRD.md`) ditetapkan dan diverifikasi memenuhi syarat `AGENTS.md` (3 fitur inti, user stories, kriteria penerimaan, batasan luar lingkup, dan kriteria sukses).
- **2026-11-24:** Pengingat pasca-rilis (Design Polish, Security Fresh-Context Audit, Siklus Update Versi) disimpan di `.agents/CATATAN_PASCA_RILIS.md` untuk dijalankan setelah v1.0 selesai.
- **2026-11-25:** **Gate 1 DISETUJUI** oleh Manusia. Rencana `docs/ARCHITECTURE.md`, `docs/openapi.yaml`, dan 4 keputusan ADR disahkan. Lanjut ke Fase 2 dan upload ke `https://github.com/ZenKaizen2026/catatan-todo-login-for-learn-v1.git`.
- **2026-11-26:** Docker Desktop (v29.9.3 / Compose v5.7.1) aktif. `docker compose up -d --wait` berhasil menjalankan container `catatan-todo-db` (`postgres:16-alpine`) dalam status **healthy** di port `5432`. **Fase 2 (`T03`) resmi DONE.**
- **2026-11-29:** Design System Soft Nordic (`docs/DESIGN_SYSTEM.md`) disusun dari `inspirasi-desaignsystem.gif` + `ui-ux-pro-max` dan diterapkan penuh pada `frontend/`.
- **2026-12-02:** Masuk **Fase 4 (`T06`)** di branch `feat/integration`: menggabungkan `feat/backend` + `feat/frontend` dan mengalihkan `frontend` dari mock ke API asli (`VITE_USE_MOCK=false`).
- **2026-12-02:** Audit QA Putaran 1 (`chore/qa`) menemukan `QA-01` & `QA-02` dari `npm audit`. Putaran Perbaikan `1 / 3` disetujui dan menambal seluruh kerentanan (`npm audit` = 0 vulnerabilities di `backend/` & `frontend/`). Audit QA Putaran 2 resmi **LOLOS** (8/8 checklist).
- **2026-12-02:** **Gate 2 DISETUJUI** oleh Manusia. Branch `chore/qa` di-merge ke `main`, `README.md` + panduan deploy ditambahkan, dan `main` di-push ke GitHub. **Proyek v1.0 selesai (T01–T09 DONE).**
- **2026-12-13 (Pasca-Rilis Pekan 2):** Fondasi repo (`CONTRIBUTING.md`, template Issue/PR, `LICENSE`, `CHANGELOG.md`) dan 3 perbaikan Fase 2 (`PasswordInput`, `NotFoundPage`, validasi Zod inline Auth + perbaikan CI Node 22) telah masuk ke `main` (PR #1–#7); draf rilis `v1.1.0` dan refleksi mingguan disiapkan di `docs/RELEASE_NOTES_v1.1.0_DRAFT.md` dan `docs/REFLEKSI_MINGGUAN.md`.
- **2026-12-21 (Pasca-Rilis Pekan 3 & Prioritas Pekan 4):** Seluruh validasi Zod inline form (`TaskForm`, `CategoryManager`), modal *focus trap* (`useModalFocusTrap`), unit test hooks/filter, serta catatan belajar CRUD & PostgreSQL telah masuk ke `main` (PR #8–#16). **3 Prioritas Pekan 4 (21–27 Des 2026):** (1) memastikan PR akun demo ter-merge + mendaftarkan `demo@ya.id` di Live Demo produksi, (2) menuntaskan audit aksesibilitas & skor Lighthouse (`>= 90`) serta memperluas tes E2E Playwright, dan (3) menyiapkan rilis bertag `v1.1.0` sekaligus menutup item administrasi GitHub Fase 1.
