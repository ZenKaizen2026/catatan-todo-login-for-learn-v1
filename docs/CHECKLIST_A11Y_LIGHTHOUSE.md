# Checklist Aksesibilitas & Lighthouse (Fase 2)

Panduan singkat ini dipakai untuk memverifikasi target **Fase 2**: *Aksesibilitas (label, fokus, kontras, navigasi keyboard) dengan skor Lighthouse ≥ 90*.

---

## 1. Pemeriksaan Manual Keyboard & Screen Reader
- [ ] **Tab order logis:** Tekan tombol `Tab` dari atas ke bawah di `/login`, `/register`, `/`, dan halaman `404` tanpa ada elemen yang terjebak.
- [ ] **Indikator fokus terlihat:** `:focus-visible` menampilkan ring fokus biru Slate (`--color-primary`) dengan jelas pada tombol, input, select, dan link.
- [x] **Label & error terhubung:** Setiap input memiliki `<label htmlFor>`, sedangkan input yang error memiliki `aria-invalid="true"` dan `aria-describedby` mengarah ke teks `.field-error` (terverifikasi via Vitest & Playwright).
- [x] **Fokus & Escape pada dialog dan form:** `ConfirmDialog` memerangkap fokus (`useModalFocusTrap`) dan `TaskForm` / edit kategori `CategoryManager` otomatis memfokuskan input utama serta dapat dibatalkan dengan `Escape`.
- [x] **Kontras warna WCAG AA (≥ 4.5:1):** Teks isi (`#2E3545`), teks sekunder (`#5A6275`), error (`#983636`), dan tombol aksen memenuhi standar kontras (`docs/DESIGN_SYSTEM.md`; lolos audit `color-contrast` Lighthouse `100/100`).

---

## 2. Cara Menjalankan Audit Lighthouse (Chrome DevTools)
1. Jalankan build produksi lokal atau buka URL live `https://catatan-todo-frontend.vercel.app`.
2. Buka **Chrome DevTools (`F12`) → tab Lighthouse**.
3. Pilih kategori **Accessibility** (dan **Performance** / **Best Practices**), mode **Mobile** dan **Desktop**.
4. Klik **Analyze page load** untuk halaman `/login` dan `/` (setelah login).
5. Catat skor pada tabel di bawah sebelum memperbarui `README.md`:

| Halaman | Mode | Skor (Perf / A11y / BP / SEO) | Tanggal Cek |
|---|---|---|---|
| `/login` | Mobile & Desktop | `100 / 100 / 100 / 100` | 2026-12-24 |
| `/register` | Mobile | `100 / 100 / 100 / 100` | 2026-12-24 |
| `/halaman-404` | Mobile | `100 / 100 / 100 / 100` | 2026-12-24 |
| `/` (Dashboard) | Mobile & Desktop | `100 / 100 / 100 / 100` | 2026-12-24 |
