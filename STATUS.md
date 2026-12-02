# STATUS.md — Papan Status Proyek

Proyek: Catatan & To-do dengan Login (Proyek #1 — For Learn)
Folder: `Web/catatan-todo-login-for-learn-v1`
Fase saat ini: Fase 5 (Audit QA — Putaran 1 sedang dijalankan di branch chore/qa)
Putaran perbaikan QA: 0 / 3
Gate 1: disetujui (2026-11-25) · Gate 2: belum

| ID | Tugas | Pemilik | Status | Catatan |
|---|---|---|---|---|
| T01 | Susun PRD | Koordinator | DONE | `docs/PRD.md` terverifikasi lengkap (F1–F3, US-1 s.d. US-11, out-of-scope, DoD) |
| T02 | Rancang arsitektur + openapi.yaml | Arsitek | DONE | `docs/ARCHITECTURE.md` dan `docs/openapi.yaml` selesai dan saling konsisten |
| T03 | Setup repo, Docker, CI | Koordinator | DONE | Repo Git, branch (`feat/backend`, `feat/frontend`), `docker-compose.yml`, `.env.example`, `.gitignore`, dan CI selesai; `docker compose up -d` terverifikasi menjalankan `catatan-todo-db` (PostgreSQL 16) dalam status `healthy` |
| T04 | Implementasi backend | Backend | DONE | 14 endpoint REST API, migrasi Prisma + seed, validasi Zod, lint/typecheck/build/16 tes Vitest lolos di `feat/backend` (`b19bab0`) |
| T05 | Implementasi frontend (mock) | Frontend | DONE | React + Vite + TS strict + Design System Soft Nordic (`docs/DESIGN_SYSTEM.md`), lint/typecheck/build/14 tes Vitest lolos di `feat/frontend` (`61197a7`) |
| T06 | Integrasi | Backend + Frontend | DONE | Branch `feat/backend` & `feat/frontend` digabung di `feat/integration`, mock dialihkan ke API asli (`VITE_USE_MOCK=false`), alur E2E live (login → buat kategori → buat tugas → ubah status → reload cek PostgreSQL → hapus → logout) terverifikasi lulus tanpa console error |
| T07 | Audit QA | QA & Reviewer | REVIEW | Putaran 1 selesai (`docs/QA_REPORT.md`): Verdict **PERLU PERBAIKAN** — 7/8 checklist lolos (termasuk E2E Playwright 1/1), tetapi `npm audit` menemukan temuan TINGGI (QA-01: `@fastify/jwt`/`fast-jwt`, `zod`, `prisma`, `cross-spawn`) & SEDANG (QA-02: `vitest`/`tinypool`) |
| T08 | Review + Pull Request | QA & Reviewer | TODO | Setelah T07 LOLOS |
| T09 | README + deploy | Koordinator | TODO | Setelah Gate 2 |

## Log keputusan
- **2026-11-24:** Proyek #1 dimulai dalam mode belajar bertahap (tidak langsung full multi-agent paralel dalam satu hari). Folder proyek dibuat di `Web/catatan-todo-login-for-learn-v0` (akhiran `v0` menandakan Fase 0).
- **2026-11-24:** Fase 0 (`docs/PRD.md`) ditetapkan dan diverifikasi memenuhi syarat `AGENTS.md` (3 fitur inti, user stories, kriteria penerimaan, batasan luar lingkup, dan kriteria sukses).
- **2026-11-24:** Pengingat pasca-rilis (Design Polish, Security Fresh-Context Audit, Siklus Update Versi) disimpan di `.agents/CATATAN_PASCA_RILIS.md` untuk dijalankan setelah v1.0 selesai.
- **2026-11-25:** **Gate 1 DISETUJUI** oleh Manusia. Rencana `docs/ARCHITECTURE.md`, `docs/openapi.yaml`, dan 4 keputusan ADR disahkan. Lanjut ke Fase 2 dan upload ke `https://github.com/ZenKaizen2026/catatan-todo-login-for-learn-v1.git`.
- **2026-11-26:** Docker Desktop (v29.9.3 / Compose v5.7.1) aktif. `docker compose up -d --wait` berhasil menjalankan container `catatan-todo-db` (`postgres:16-alpine`) dalam status **healthy** di port `5432`. **Fase 2 (`T03`) resmi DONE.**
- **2026-11-29:** Design System Soft Nordic (`docs/DESIGN_SYSTEM.md`) disusun dari `inspirasi-desaignsystem.gif` + `ui-ux-pro-max` dan diterapkan penuh pada `frontend/`.
- **2026-12-02:** Masuk **Fase 4 (`T06`)** di branch `feat/integration`: menggabungkan `feat/backend` + `feat/frontend` dan mengalihkan `frontend` dari mock ke API asli (`VITE_USE_MOCK=false`).
