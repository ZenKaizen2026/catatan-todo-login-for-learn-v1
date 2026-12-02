# Laporan QA — Putaran 2
**Verdict:** LOLOS

Tanggal audit: 2026-12-02 · Branch: `chore/qa` · Auditor: QA & Reviewer (fresh-context) · Commit perbaikan diverifikasi: `69f1d56`

## Ringkasan hasil
| Pemeriksaan | Hasil |
|---|---|
| 1. Build bersih (`docker compose`, migrasi, seed, build BE & FE) | **LOLOS** — PostgreSQL 16 (`catatan-todo-db`) healthy di `:5432`, `prisma migrate deploy` (memuat `prisma.config.ts` tanpa warning deprecasi) & `prisma:seed` sukses, `backend` (`tsc`) & `frontend` (`tsc --noEmit && vite build`) sukses. |
| 2. Lint dan typecheck (backend & frontend) | **LOLOS** — `npm run lint` dan `npm run typecheck` di `backend/` dan `frontend/` bersih (0 error, 0 warning). |
| 3. Tes unit dan integrasi (Vitest) | **LOLOS** — `backend/`: 4 file, 16/16 lolos (Vitest v5.1.2); `frontend/`: 3 file, 14/14 lolos (Vitest v5.1.2). |
| 4. Tes E2E (Playwright) | **LOLOS** — `frontend/tests/e2e/main-flow.spec.ts` (1 skenario penuh PRD §10 melawan Backend `:3000` + Frontend `:5173` `VITE_USE_MOCK=false` + PostgreSQL 16) lolos dalam 10,8 detik dengan 0 console error setelah upgrade `@fastify/jwt` v10, `zod` v4, `prisma` v7, dan `vitest` v5. |
| 5. Kesesuaian kontrak `openapi.yaml` | **LOLOS** — Seluruh 14 endpoint (`GET /health`, `/api/auth/*`, `/api/tasks/*`, `/api/categories/*`) cocok dengan `docs/openapi.yaml` (path, method, field JSON `camelCase`, tipe data, status code 200/201/204/400/401/403/404/409/500, dan format error seragam). Tidak ada perubahan pada `docs/openapi.yaml`. |
| 6. Keamanan dasar | **LOLOS** — Tidak ada `.env`/rahasia di kode maupun riwayat Git, `bcryptjs` cost 10, `app.authenticate`, proteksi IDOR `403` vs `404`, validasi Zod v4, tanpa `$queryRawUnsafe`, tanpa `dangerouslySetInnerHTML`, serta `npm audit` dan `npm audit --omit=dev` di `backend/` dan `frontend/` menghasilkan **0 vulnerabilities**. |
| 7. Kualitas kode | **LOLOS (1 catatan RENDAH)** — 0 penggunaan `any` di `backend/src/` maupun `frontend/src/`, pesan error seragam dalam Bahasa Indonesia, tiga keadaan UI (`loading`, `error`, `kosong`) tersedia di `TaskList` dan `CategoryManager`. |
| 8. Cakupan PRD (US-1 s.d. US-11 & out-of-scope) | **LOLOS** — Seluruh US-1 sampai US-11 berjalan sesuai kriteria penerimaan; tidak ada fitur di luar lingkup PRD yang dikerjakan. |

## Temuan

### Temuan terbuka
| ID | Tingkat | Pemilik | Deskripsi | Cara mereproduksi | Saran |
|---|---|---|---|---|---|
| QA-03 | RENDAH | Frontend | Ringkasan angka status (`Belum`, `Dikerjakan`, `Selesai`) dan `Progres penyelesaian (%)` pada kartu hero `frontend/src/pages/DashboardPage.tsx` dihitung dari `tasksState.tasks` (maksimal 10 item di halaman aktif / hasil filter), bukan total seluruh tugas pengguna. | Buat lebih dari 10 tugas sehingga muncul halaman 2, lalu lihat angka ringkasan di bagian hero dashboard. | Tambahkan keterangan halus (mis. "Halaman ini" / "Hasil filter") pada label progres, atau jadwalkan endpoint ringkasan agregat untuk v2. |

### Temuan yang telah ditutup pada Putaran 2 (commit `69f1d56`)
| ID | Tingkat | Pemilik | Status | Ringkasan verifikasi |
|---|---|---|---|---|
| QA-01 | TINGGI | Backend | **TERTUTUP** | Upgrade `@fastify/jwt` v10 (`fast-jwt`), `zod` v4, `prisma` v7, dan penambalan `cross-spawn`. `npm audit` dan `npm audit --omit=dev` di `backend/` kini **0 vulnerabilities**; seluruh 16 tes integrasi dan E2E lolos. |
| QA-02 | SEDANG | Backend & Frontend | **TERTUTUP** | Upgrade `vitest` ke v5.1.2 di `backend/` dan `frontend/`. `npm audit` penuh di kedua paket kini **0 vulnerabilities**; 16 tes backend dan 14 tes frontend lolos. |
| QA-04 | RENDAH | Backend | **TERTUTUP** | Migrasi konfigurasi Prisma dari `package.json#prisma` ke `backend/prisma.config.ts`. Peringatan deprecasi tidak muncul lagi saat `prisma migrate deploy` maupun `vitest run`. |

## Yang sudah baik
- **Respons perbaikan cepat dan bersih tanpa regresi:** Seluruh kerentanan dependensi CRITICAL/HIGH (`QA-01`, `QA-02`) dan deprecasi Prisma (`QA-04`) berhasil ditutup dalam 1 putaran perbaikan (`69f1d56`) tanpa melonggarkan satu pun tes atau mengubah kontrak `docs/openapi.yaml`.
- **Kesesuaian kontrak API 100%:** Seluruh 14 endpoint backend dan klien API frontend (`frontend/src/api/*`, `frontend/src/types/api.ts`) konsisten penuh dengan `docs/openapi.yaml`, termasuk pemetaan status code `403 FORBIDDEN` vs `404 NOT_FOUND` (ADR-03) dan format error seragam `{ error: { code, message } }` (ADR-06).
- **Keamanan berlapis solid:** Password di-hash dengan `bcryptjs` (cost 10), input divalidasi Zod di sisi server, seluruh endpoint privat dilindungi `app.authenticate`, kepemilikan resource dicek di layer service, bebas raw SQL berbahaya & `dangerouslySetInnerHTML`, 0 rahasia di Git, dan 0 kerentanan `npm audit`.
- **Pencegahan N+1 berjalan sesuai arsitektur:** `GET /api/tasks` memakai Prisma `include` tunggal dan `GET /api/categories` memakai `_count`.
- **Kualitas kode & E2E terverifikasi penuh:** TypeScript `strict` tanpa `any`, lint bersih, tiga keadaan UI (`loading`, `error`, `kosong`) lengkap, serta tes E2E Playwright memverifikasi seluruh alur PRD §10 secara nyata terhadap PostgreSQL 16 tanpa console error.
