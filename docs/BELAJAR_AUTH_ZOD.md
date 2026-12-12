# Catatan Belajar: Alur Auth, JWT, & Validasi Zod (Level Pemula)

Dokumen ini merangkum cara kerja fitur **Autentikasi (`F1`)** di proyek **Catatan & To-do** dari layar Frontend hingga tabel database PostgreSQL, lengkap dengan lokasi file nyatanya.

---

## 1. Gambaran Besar Ujung-ke-Ujung

Saat pengguna mengisi form di `/register` atau `/login`, data melewati 5 tahap berikut:

1. **Form UI (`frontend/src/pages/LoginPage.tsx`, `RegisterPage.tsx`):**  
   Pengguna mengetik nama, email, dan password (bisa diintip lewat `PasswordInput.tsx`).
2. **Validasi Awal di Frontend (`frontend/src/schemas/auth.schema.ts`):**  
   Saat tombol submit ditekan, skema **Zod** memeriksa format input (`safeParse`). Jika ada kolom yang salah, pesan error muncul tepat di bawah kolom terkait (*inline validation*) tanpa membuang-buang request ke server.
3. **Kirim Request HTTP (`frontend/src/api/client.ts`):**  
   Fungsi `apiRequest` mengirim JSON ke endpoint Backend (`POST /api/auth/register` atau `POST /api/auth/login`). Jika sudah ada token JWT di `localStorage`, `apiRequest` otomatis menempelkan header `Authorization: Bearer <token>`.
4. **Validasi Ulang & Logika Backend (`backend/src/routes/auth.ts`, `backend/src/schemas/auth.schema.ts`):**  
   Fastify memvalidasi ulang request menggunakan skema Zod yang pesannya sama persis dengan Frontend.
   - Saat daftar: password tidak pernah disimpan polos, melainkan di-hash memakai `bcryptjs` sebelum disimpan.
   - Saat login: password yang diketik dicocokkan dengan `passwordHash` di database, lalu server menandatangani token **JWT** (`app.jwt.sign({ userId, email })`).
5. **Penyimpanan Database (`backend/prisma/schema.prisma`):**  
   Prisma memetakan model `User` ke tabel PostgreSQL `users` (kolom `id`, `name`, `email` unik, `password_hash`, `created_at`, `updated_at`).

---

## 2. Kenapa Validasi Harus Ada di Frontend DAN Backend?

Di dunia kerja, prinsip ini disebut **Defense in Depth** (pertahanan berlapis):
- **Frontend** memvalidasi demi *kenyamanan pengguna* (respons cepat, pesan error langsung di bawah input, mengurangi beban jaringan).
- **Backend** wajib memvalidasi ulang demi *keamanan database*, karena siapa saja bisa menembak endpoint API langsung lewat Postman/`curl` tanpa melewati browser.

---

## 3. Apa yang Terjadi Saat Token JWT Kedaluwarsa (`401`)?

1. Token JWT di proyek ini diset berumur `1h` (1 jam).
2. Jika pengguna mengirim request memakai token yang sudah kedaluwarsa, Backend menolak dengan status HTTP **`401`** dan format error seragam `{ "error": { "code": "UNAUTHORIZED", "message": "..." } }`.
3. `apiRequest` di `frontend/src/api/client.ts` mendeteksi `401`, memanggil `notifyUnauthorized(...)` untuk menghapus token lama dari `localStorage`, lalu aplikasi mengarahkan pengguna ke `/login` dengan pesan peringatan kuning agar login ulang.

---

## 4. Kamus Mini Istilah Kunci

- **Zod Schema:** Aturan berbentuk objek TypeScript yang memeriksa tipe, panjang, dan format data (sekaligus merapikan spasi/huruf kecil) sebelum diproses lebih lanjut.
- **Hash (`bcryptjs`):** Proses satu arah mengubah password asli menjadi string acak yang tidak bisa dibalikkan lagi, sehingga password tetap aman walau isi database bocor.
- **JWT (JSON Web Token):** "Tiket masuk digital" bertanda tangan server yang dibawa Frontend di setiap request agar Backend tahu siapa pemilik data yang sedang mengakses API.
- **ORM (Prisma):** Alat bantu di Backend yang menerjemahkan kode TypeScript (seperti model `User`) menjadi query SQL PostgreSQL yang aman dan terketik ketat (*type-safe*).
- **Inline Validation:** Penampilan pesan error tepat di bawah masing-masing kolom input yang salah, lengkap dengan atribut `aria-invalid` dan `aria-describedby` untuk aksesibilitas.
