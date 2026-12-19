# Catatan Belajar: Alur CRUD Tugas, Kategori, & PostgreSQL (Level Pemula)

Dokumen ini menjelaskan cara kerja fitur **Pengelolaan Tugas (`F2`)** dan **Kategori (`F3`)** dari layar React sampai tabel PostgreSQL di proyek **Catatan & To-do**.

---

## 1. Alur Membuat & Memuat Tugas (`Frontend → Backend → Database`)

1. **Komponen Form & Validasi Awal (`frontend/src/components/TaskForm.tsx`, `frontend/src/schemas/task.schema.ts`):**  
   Pengguna mengisi judul, deskripsi, prioritas, kategori, dan tenggat. Saat klik simpan, `validateTaskForm` mengecek semua field memakai skema Zod. Jika valid, tanggal lokal diubah menjadi format ISO 8601 (`localDateTimeInputToIso`).
2. **Hook & Layanan API (`frontend/src/hooks/useTasks.ts`, `frontend/src/api/tasks.ts`):**  
   Hook `useTasks` memanggil `tasksApi.createTask(payload)` lalu me-refresh daftar tugas (`fetchTasks`). Saat memfilter/mencari, `buildTaskQueryString` merakit query `?page=1&limit=10&q=...&status=...` dan mengirimnya ke Backend.
3. **Route & Proteksi JWT (`backend/src/routes/tasks.ts`):**  
   Setiap endpoint `/api/tasks` dipasang `{ preHandler: [app.authenticate] }` agar hanya pengguna yang membawa JWT valid yang bisa masuk. Request divalidasi ulang oleh `createTaskSchema` / `listTasksQuerySchema`.
4. **Service & Isolasi Kepemilikan (`backend/src/services/task.service.ts`):**  
   - `assertCategoryOwnership` mengecek bahwa kategori yang dipilih benar-benar ada (`404 NOT_FOUND`) dan milik user tersebut (`403 FORBIDDEN`).
   - Saat membaca/mengubah/menghapus tugas (`getTaskById`, `updateTask`, `deleteTask`), server selalu membandingkan `task.userId !== userId` agar pengguna lain tidak bisa mengintip atau mengubah data kita.
5. **Query Database via Prisma (`backend/prisma/schema.prisma`):**  
   Prisma menerjemahkan fungsi TypeScript menjadi SQL PostgreSQL pada tabel `tasks` dan `categories`.

---

## 2. Tiga Pola Penting Database di Proyek Ini

### A. Menghindari Query N+1 (`include` & `_count`)
- Pada `listTasks` (`task.service.ts`), Prisma memakai `include: taskInclude` untuk langsung mengambil `{ id, name }` kategori milik setiap tugas dalam query efisien, tanpa perlu menembak query tambahan per baris tugas.
- Pada `listCategories` (`category.service.ts`), Prisma memakai `include: { _count: { select: { tasks: true } } }` agar PostgreSQL langsung menghitung jumlah tugas tiap kategori (`taskCount`).

### B. Menghapus Kategori Tanpa Menghapus Tugas (`ON DELETE SET NULL`)
Di `backend/prisma/schema.prisma`:
```prisma
category Category? @relation(fields: [categoryId], references: [id], onDelete: SetNull)
```
Artinya, ketika satu kategori dihapus dari tabel `categories`, PostgreSQL otomatis mengisi kolom `category_id` pada tugas-tugas terkait menjadi `NULL` (*"Tanpa kategori"*), sehingga tugas pengguna tetap aman.

### C. Pagination & Indeks Database
- `listTasks` menjalankan `prisma.task.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take })` bersama `prisma.task.count({ where })` secara paralel lewat `Promise.all`.
- Tabel `tasks` memiliki indeks `@@index([userId, createdAt(sort: Desc)])` dan `@@index([userId, status, priority])` agar pencarian dan pengurutan per pengguna tetap cepat.

---

## 3. Kamus Mini Istilah Backend & Database

- **Foreign Key (`categoryId` / `userId`):** Kolom di satu tabel (misal `tasks`) yang merujuk ke ID unik milik baris di tabel lain (`categories` atau `users`).
- **`ON DELETE SET NULL`:** Aturan relasi database yang otomatis mengosongkan (`NULL`) kolom rujukan pada data anak jika data induknya dihapus, sehingga data anak tidak ikut hilang.
- **Query N+1:** Masalah performa ketika aplikasi menjalankan 1 query untuk mengambil N daftar utama, lalu menembak N query tambahan satu per satu untuk detail tiap item.
- **Pagination (`skip` & `take`):** Teknik membagi daftar panjang per halaman (misal halaman 2 dengan limit 10 berarti melewati 10 baris pertama lalu mengambil 10 baris berikutnya).
- **DTO (Data Transfer Object):** Bentuk objek bersih yang dikirim Backend ke Frontend (`TaskDto`, `CategoryDto`) tanpa membocorkan field internal database yang tidak perlu.
