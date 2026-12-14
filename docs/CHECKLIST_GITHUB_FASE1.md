# Checklist Setup Administrasi GitHub (Fase 1)

Panduan singkat ini membantu menyelesaikan sisa item **Fase 1** yang dilakukan langsung melalui antarmuka web GitHub pada repositori `ZenKaizen2026/catatan-todo-login-for-learn-v1`.

---

## 1. Buat Milestone `v1.1` & Label

1. Buka tab **Issues → Milestones → New milestone**.
2. Isi judul: `v1.1` dan deskripsi singkat: *Perbaikan kualitas, validasi inline, aksesibilitas, dan tes Fase 2*.
3. Buka tab **Issues → Labels → New label** dan pastikan label berikut tersedia:
   - `bug`, `responsive`, `feat`, `ux`, `auth`, `a11y`, `design`, `i18n`.

---

## 2. Buat GitHub Projects (Board Kanban)

1. Buka tab **Projects → New project → Board**.
2. Beri nama: `Catatan & To-do Roadmap`.
3. Atur kolom Kanban menjadi:
   - **Backlog** → **Doing** → **Review** → **Done**.
4. Hubungkan item issue yang dibuat di bawah ke board ini agar progres terlihat oleh rekruter.

---

## 3. Aktifkan Branch Protection pada `main`

1. Buka **Settings → Branches → Add branch ruleset** (atau *Add classic branch protection rule*).
2. Target branch pattern: `main`.
3. Centang aturan berikut:
   - **Require a pull request before merging** (melarang push langsung ke `main`).
   - **Require status checks to pass before merging** → pilih kedua job dari `.github/workflows/ci.yml`:
     - `Backend (Lint, Typecheck, Test)`
     - `Frontend (Lint, Typecheck, Test)`
4. Simpan aturan (*Save changes*).
