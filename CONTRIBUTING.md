# Panduan Kontribusi

Terima kasih sudah berkontribusi pada **Catatan & To-do**. Panduan ini menjaga kualitas kode, konsistensi desain, dan alur kerja profesional di repositori ini.

## 1. Alur Kerja Git (Branch → PR → Squash Merge)

- **Dilarang commit langsung ke `main`.** Selalu buat branch baru dari `main`.
- **Konvensi nama branch:**
  - `feat/<nama-fitur>` — fitur baru (memicu GitHub Actions CI saat push)
  - `chore/<nama-tugas>` — dokumentasi, konfigurasi, refactor, tes, atau perbaikan infrastruktur (memicu CI saat push)
  - `fix/<nama-bug>` — perbaikan bug (memicu CI saat PR dibuka ke `main`)
- **Format commit ([Conventional Commits](https://www.conventionalcommits.org/)):**
  - `feat: tambah toggle show/hide password`
  - `fix: perbaiki layout auth-card di viewport 796px`
  - `test: tambah unit test validasi input tugas`
  - `docs: lengkapi panduan kontribusi dan template PR`
  - `chore: perbarui konfigurasi CI`
- Satu PR = satu fokus kecil (target ukuran review 15–30 menit). Gunakan **Squash and Merge** saat menggabungkan ke `main`.

## 2. Standar Kode & Keamanan

- **TypeScript `strict`** di backend dan frontend; hindari `any` kecuali ada komentar alasan yang jelas.
- **Validasi input:** semua input eksternal wajib divalidasi dengan **Zod**.
- **Format error API seragam:** `{ "error": { "code": "...", "message": "..." } }`.
- **Kontrak API:** perubahan endpoint atau skema data wajib selaras dengan `docs/openapi.yaml`.
- **Keamanan:** jangan pernah menulis rahasia (`JWT_SECRET`, `DATABASE_URL`, API key) ke kode atau commit; gunakan `.env` dan perbarui `.env.example` bila ada variabel baru.

## 3. Standar Desain & Aksesibilitas (UI)

- Ikuti sistem desain proyek (`docs/DESIGN_SYSTEM.md` dan baseline di `ROADMAP_POST_DEPLOY.md`).
- Gunakan **CSS variables / design tokens**, hindari nilai warna/spasi hardcode yang keluar dari sistem.
- Hormati `prefers-reduced-motion` untuk setiap animasi (durasi 150–300ms).
- Uji responsivitas di viewport **375px / 796px / 1280px**, pastikan kontras memenuhi WCAG AA, dan sertakan screenshot sebelum/sesudah pada PR.

## 4. Pemeriksaan Wajib Sebelum Membuka PR

Jalankan pemeriksaan berikut sesuai area yang diubah:

### Backend (`backend/`)
```bash
npm run lint
npm run typecheck
npm test          # membutuhkan PostgreSQL lokal (docker compose up -d --wait)
npm run build
```

### Frontend (`frontend/`)
```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Pastikan semua cek **GitHub Actions CI** berstatus hijau sebelum PR di-merge ke `main`.
