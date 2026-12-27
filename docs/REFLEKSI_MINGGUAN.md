# Refleksi Mingguan Proyek

Catatan refleksi singkat setiap akhir pekan (ritme Minggu) untuk melacak progres belajar dan kualitas kerja.

---

## Pekan 2 (7–13 Desember 2026) — Fase 1 & Awal Fase 2

### Ringkasan 5 Baris
1. **Capaian utama:** Menutup fondasi file repositori (`LICENSE` MIT) dan menuntaskan 3 perbaikan nyata di Fase 2: toggle kata sandi (`PasswordInput`), halaman 404 (`NotFoundPage`), serta validasi Zod inline per-field di `/login` dan `/register`.
2. **Temuan & perbaikan nyata:** Menemukan sekaligus memperbaiki 2 hal penting di jalur engineering nyata — bentrok selector `getByLabel('Password')` di Playwright dan error `DATABASE_URL` pada `postinstall` Prisma saat GitHub Actions CI berjalan.
3. **Kebiasaan Git:** Alur *branch → atomic commits → PR → CI hijau → Rebase/Merge Commit* berjalan konsisten sepanjang pekan sehingga seluruh riwayat belajar tercatat rapi di `main`.
4. **Keterampilan yang dipelajari:** Cara kerja komponen reusable React, manajemen state error per-field dengan Zod `safeParse`, atribut aksesibilitas (`aria-invalid`, `aria-describedby`, `aria-pressed`), serta dasar penyelesaian *merge conflict* pada `CHANGELOG.md`.
5. **Fokus pekan depan (14–20 Des 2026):** Menggabungkan PR Jumat & Sabtu yang masih terbuka, menuntaskan administrasi GitHub Fase 1 (Issues + milestone `v1.1` + *branch protection*), lalu melanjutkan validasi Zod inline ke `TaskForm` dan audit aksesibilitas/Lighthouse.

---

## Pekan 3 (14–20 Desember 2026) — Fase 2 Kualitas, Validasi & Aksesibilitas

### Ringkasan 5 Baris
1. **Capaian utama:** Menuntaskan seluruh validasi Zod inline per-field pada `TaskForm` (PR #12) dan `CategoryManager` (PR #14), menambahkan hook `useModalFocusTrap` + `aria-busy` pada `ConfirmDialog` (PR #13), memperluas unit/integration test hooks & filter (PR #15), menyusun catatan belajar CRUD & PostgreSQL (PR #16), serta menyeragamkan akun demo (`demo@ya.id` / `12345678`) dan progres hari pasca-deploy di `README.md`.
2. **Temuan & perbaikan nyata:** Menemukan penyebab kegagalan login di Live Demo karena ketidakcocokan kredensial antara `seed.ts` (`demo@contoh.id`), mock frontend (`budi@contoh.id`), dan fakta bahwa pipeline deploy produksi tidak otomatis menjalankan seed; seluruhnya kini diseragamkan dan didokumentasikan jelas.
3. **Kebiasaan Git:** PR #8 hingga PR #16 sukses masuk ke `main` dengan riwayat *atomic commits* yang rapi dan CI GitHub Actions tetap hijau di setiap perubahan kode maupun dokumentasi.
4. **Keterampilan yang dipelajari:** Cara kerja *focus trap* keyboard di modal/dialog, pemisahan logika query string (`buildTaskQueryString`), pengujian custom React hooks (`useTasks`, `useCategories`), serta memahami perbedaan *migration* vs *seeding* pada database produksi.
5. **Fokus pekan depan (21–27 Des 2026):** Mendaftarkan akun demo `demo@ya.id` / `12345678` di Live Demo produksi, menuntaskan checklist GitHub Fase 1, menjalankan audit Lighthouse Accessibility (`>= 90`) + catat skornya di `README.md`, lalu memperluas tes E2E Playwright menuju rilis `v1.1.0`.

---

## Pekan 4 (21–27 Desember 2026) — Penuntasan Fase 2 & Rilis `v1.1.0`

### Ringkasan 5 Baris
1. **Capaian utama:** Menuntaskan seluruh sisa pekerjaan teknis Fase 2 melalui PR #18–#23: *skip-link* & judul tab dinamis (`useDocumentTitle`), *debounce* pencarian `250ms` + pelindung respons usang (`useDebouncedValue`, `latestRequestIdRef`, `isRefreshing`), shortcut `Escape` + auto-fokus form, 6 skenario Playwright E2E baru (`validation-and-a11y.spec.ts`), `favicon.svg` + `robots.txt` hingga skor Lighthouse mencapai **100/100** di semua kategori, ekstraksi `computeTaskSummary`, perluasan tes frontend menjadi **90 tes Vitest (26 file)**, serta catatan belajar `docs/BELAJAR_TESTING_A11Y_OPTIMASI.md`.
2. **Temuan & perbaikan nyata:** Audit Lighthouse langsung di build produksi menangkap 2 masalah tersembunyi — *console error* `404` untuk `/favicon.ico` (menurunkan Best Practices ke 96) dan `/robots.txt` yang membalas HTML SPA (menurunkan SEO ke 91); keduanya beres hingga 4 kategori menjadi `100/100`. Selain itu, impor `node:fs` di tes frontend sempat memicu error TypeScript karena `frontend/` tidak memasang `@types/node`, lalu diselesaikan rapi memakai fitur `?raw` milik Vite.
3. **Kebiasaan Git:** Seluruh perubahan besar pekan ini (PR #17–#23) masuk ke `main` dengan *atomic commits* yang rapi dan CI GitHub Actions tetap hijau di setiap push.
4. **Keterampilan yang dipelajari:** Cara mencegah *race condition* pencarian dengan *debounce* dan ID permintaan terbaru, cara kerja *skip-link* & manajemen fokus keyboard, membedakan unit test (Vitest) vs E2E test (Playwright), serta membaca dan menindaklanjuti audit Lighthouse di build produksi.
5. **Keputusan pasca-rilis `v1.1.0`:** Proyek memasuki masa **jeda sementara (pause)** setelah rilis `v1.1.0` agar pemilik dapat mengamati, mencoba, dan menilai aplikasi secara mandiri sebelum menentukan arah pengembangan berikutnya (improvisasi tampilan, audit keamanan manual, atau fitur Fase 3).
