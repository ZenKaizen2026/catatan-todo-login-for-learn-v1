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
