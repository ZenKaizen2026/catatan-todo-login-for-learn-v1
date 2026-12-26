# Catatan Belajar: Testing, Aksesibilitas Web, & Optimasi Frontend (Level Pemula)

Dokumen ini merangkum konsep penting dari perbaikan kualitas **Fase 2** proyek **Catatan & To-do** agar mudah dipahami dan diulas ulang.

---

## 1. Piramida Pengujian di Proyek Ini

Aplikasi ini memakai dua lapis pengujian otomatis agar perubahan kode baru tidak merusak fitur lama (*regression*):

1. **Unit & Component Test dengan Vitest + React Testing Library (`frontend/tests/*.test.ts(x)`):**
   - Menguji fungsi murni (`computeTaskSummary`, `validateWithSchema`, `buildTaskQueryString`), custom hook (`useAuth`, `useTasks`, `useCategories`, `useDebouncedValue`, `useModalFocusTrap`, `useDocumentTitle`), dan komponen UI (`LoginPage`, `TaskForm`, `TaskList`, `CategoryManager`, `ConfirmDialog`).
   - Berjalan cepat tanpa membuka browser penuh menggunakan **jsdom** dan **mode mock terisolasi**, sehingga otomatis jalan setiap kali push ke GitHub Actions CI (`90 tes`).
2. **End-to-End (E2E) Test dengan Playwright (`frontend/tests/e2e/*.spec.ts`):**
   - Membuka browser **Chromium** sungguhan untuk menguji alur nyata dari ujung ke ujung:
     - `main-flow.spec.ts`: daftar → logout → login → buat kategori → buat & filter tugas → hapus tugas/kategori → logout.
     - `validation-and-a11y.spec.ts`: halaman `404`, validasi inline form + toggle kata sandi, layout responsif (`375 / 796 / 1280px`), dan ketersediaan `/favicon.svg` + `/robots.txt` tanpa error console.

---

## 2. Aksesibilitas Web (*Web Accessibility / a11y*)

Aksesibilitas memastikan aplikasi nyaman dipakai semua orang, termasuk pengguna keyboard penuh dan pembaca layar (*screen reader*):

- **Skip Link (`Layout.tsx`, `index.css`):** Tautan *"Lewati ke konten utama"* muncul saat tombol `Tab` ditekan sehingga pengguna keyboard bisa langsung melompat ke `<main id="main-content">` tanpa melewati header berulang kali.
- **Judul Halaman Dinamis (`useDocumentTitle.ts`, `App.tsx`):** Setiap rute (`/login`, `/register`, `/`, `404`) mengubah `document.title` secara otomatis agar tab browser dan *screen reader* langsung tahu posisi halaman saat ini.
- **Manajemen Fokus & `Escape` (`useModalFocusTrap.ts`, `TaskForm.tsx`, `CategoryManager.tsx`):**
  - Modal konfirmasi memerangkap tombol `Tab` di dalam dialog dan mengembalikan fokus ke tombol pemicu saat ditutup.
  - Form tambah/ubah tugas serta edit kategori otomatis mengarahkan kursor ke input utama dan dapat dibatalkan dengan menekan tombol `Escape`.
- **Validasi Inline Aksesibel (`aria-invalid` & `aria-describedby`):** Field yang salah langsung dihubungkan secara semantik ke pesan error di bawahnya.

---

## 3. Optimasi UX & Audit Lighthouse (`100 / 100`)

1. **Debounce & Stale-Response Guard (`useDebouncedValue.ts`, `useTasks.ts`):**
   - Pencarian judul tugas ditunda `250ms` setelah ketikan terakhir agar tidak membanjiri Backend pada setiap huruf.
   - `latestRequestIdRef` memastikan respons jaringan lama yang datang terlambat tidak menimpa hasil pencarian yang lebih baru (*race condition*), sementara `isRefreshing` menjaga daftar lama tetap tampil tanpa berkedip ke layar loading penuh.
2. **Audit Lighthouse (`index.html`, `public/favicon.svg`, `public/robots.txt`):**
   - Menambahkan `<meta name="description">`, `theme-color`, ikon `favicon.svg` (menghilangkan console error `404` untuk `favicon.ico`), serta `robots.txt` (mencegah crawler menerima HTML SPA fallback), sehingga audit **Performance, Accessibility, Best Practices, dan SEO** mencapai skor **100** pada build produksi lokal (`vite preview`).

---

## 4. Kamus Mini

- **Unit Test:** Pengujian otomatis berskala kecil untuk memverifikasi satu fungsi, hook, atau komponen berjalan sesuai aturan.
- **E2E (*End-to-End*) Test:** Pengujian otomatis di browser asli yang meniru langkah pengguna dari awal sampai akhir.
- **Debounce:** Menunda eksekusi suatu proses (seperti panggilan API pencarian) sampai pengguna berhenti mengetik selama jeda singkat tertentu.
- **Race Condition:** Bug ketika dua request jaringan berjalan bersamaan lalu jawaban request lama tiba belakangan dan menimpa data terbaru.
- **Lighthouse:** Alat audit otomatis di Chrome DevTools untuk mengukur skor *Performance*, *Accessibility*, *Best Practices*, dan *SEO*.
