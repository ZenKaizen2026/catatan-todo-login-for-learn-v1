# DESIGN_SYSTEM.md — Catatan & To-do (Soft Nordic Productivity)

Versi: 1.0 · Referensi Visual: `inspirasi-desaignsystem.gif` · Metodologi: `ui-ux-pro-max` (*Soft UI Evolution + Bento Box Grid + WCAG AA*)
Target Platform: Web-App Responsif (Desktop 1024–1440px, Tablet 768px, Mobile 375px)

---

## 1. Filosofi Visual & Adaptasi Referensi

Referensi `inspirasi-desaignsystem.gif` menampilkan antarmuka bergaya **Soft UI Evolution (Nordic / Japanese Soft-Minimalist)** yang tenang, bersih, dan taktil:
- **Kanvas abu-abu lembut** (`#F2F2F2`) dengan **kartu putih murni** (`#FFFFFF`) bersudut sangat bulat (`20px–28px`) dan bayangan super halus — tanpa garis keras yang melelahkan mata.
- **Kartu Hero Slate Blue (`#566689`)** sebagai titik fokus utama yang menampilkan ringkasan progres, jumlah tugas, dan bar kemajuan beraksen **Warm Sand (`#E7CEAB`)**.
- **Pil Kategori Horizontal & Sidebar** dengan badge jumlah melingkar (terinspirasi dari chip `All | Living room (16) | Kitchen (8)` pada referensi), di mana kategori aktif menyala dengan Slate Blue atau Warm Sand.
- **Grid Kartu Bento 2-Kolom** pada layar desktop untuk daftar tugas (terinspirasi dari grid kartu perangkat lembut pada referensi) dan 1-kolom pada layar mobile/tablet.
- **Indikator Titik Status Minimalis**: Sage Green (`#5B8A6E`) untuk selesai/rendah, Slate Blue (`#566689`) untuk sedang dikerjakan, Warm Sand (`#D8B480`) untuk belum dimulai, dan Muted Coral (`#C95D5D`) untuk prioritas tinggi/peringatan.

---

## 2. Token Warna (Terukur WCAG AA ≥ 4.5:1)

| Peran | Hex | CSS Variable | Penggunaan & Catatan Kontras |
|---|---|---|---|
| Canvas Background | `#F2F2F2` | `--color-bg` | Latar luar aplikasi (abu-abu lembut dari GIF) |
| Surface Card | `#FFFFFF` | `--color-surface` | Kartu utama, form, modal, header |
| Surface Subtle / Inset | `#F6F6F5` | `--color-surface-subtle` | Input, pill non-aktif, area filter |
| Hero / Primary Slate | `#566689` | `--color-primary` | Kartu hero ringkasan, tombol aksi utama, pill aktif (kontras teks putih `#FFFFFF`: ~5.9:1 AA) |
| Primary Hover | `#475676` | `--color-primary-hover` | Hover tombol utama |
| Primary Soft Tint | `#EDF0F5` | `--color-primary-soft` | Latar badge status `doing`, fokus ringan |
| Accent Warm Sand | `#E7CEAB` | `--color-accent` | Aksen tombol `+ Buat Tugas` di hero, bar progres, highlight hangat (kontras dengan `#2E3545`: ~7.6:1 AAA) |
| Accent Hover | `#DEC096` | `--color-accent-hover` | Hover tombol aksen sand |
| Accent Soft Cream | `#FAF5ED` | `--color-accent-soft` | Kotak hint demo login, bar quick-add hangat |
| Accent Ink | `#7C5C32` | `--color-accent-ink` | Teks aksen hangat di atas latar krem (≥ 5.2:1) |
| Ink Primary | `#2E3545` | `--color-text` | Teks judul & isi utama (kontras > 11:1 di atas putih) |
| Ink Muted | `#6A7184` | `--color-text-muted` | Subjudul, metadata, label sekunder (~4.8:1 AA) |
| Border Subtle | `#E6E7EB` | `--color-border` | Garis pemisah tipis dan border input |
| Success / Sage | `#5B8A6E` | `--color-success` | Titik status `done`, prioritas `rendah` |
| Success Soft / Text | `#EBF3EE` / `#2E5740` | `--color-success-bg` / `--color-success-text` | Pill status `Selesai` & prioritas `Rendah` |
| Warning Soft / Text | `#FDF6E9` / `#855A1F` | `--color-warning-bg` / `--color-warning-text` | Prioritas `Sedang`, alert sesi kedaluwarsa |
| Danger / Muted Coral | `#C95D5D` | `--color-danger` | Hapus permanen, error validasi, prioritas `Tinggi` |
| Danger Hover | `#B04949` | `--color-danger-hover` | Hover tombol hapus |
| Danger Soft / Text | `#FCEEEE` / `#983636` | `--color-danger-bg` / `--color-danger-text` | Latar alert error & pill prioritas `Tinggi` |

---

## 3. Tipografi

- **Heading Font:** `'Plus Jakarta Sans', system-ui, sans-serif` (geometris modern, bersih, ramah)
- **Body Font:** `'Nunito Sans', system-ui, sans-serif` (halus, bulat lembut sesuai *Soft UI Evolution*)
- **Angka Tabular:** `font-variant-numeric: tabular-nums` pada angka statistik, penghitung kategori, tanggal tenggat, dan pagination.
- **Skala Tipografi:**
  - Hero metric: `2rem` (32px), weight `700`, line-height `1.15`
  - Page title (`h2`): `1.375rem` (22px), weight `700`
  - Section title (`h3`): `1.05rem` (17px), weight `700`
  - Card title: `1rem` (16px), weight `700`
  - Body text: `0.9375rem` (15px–16px), line-height `1.55`
  - Metadata / Badge: `0.78rem–0.82rem` (12.5px–13px), weight `600`

---

## 4. Spasi, Radius, Elevasi, & Gerakan

- **Radius:**
  - `--radius-hero`: `28px` (kartu hero slate, auth card)
  - `--radius-card`: `22px` (kartu tugas, panel kategori, modal, form)
  - `--radius-control`: `14px` (input, select, textarea, tombol standar)
  - `--radius-pill`: `999px` (pil kategori, badge prioritas/status, tombol ikon bulat)
- **Elevasi (Soft UI Evolution):**
  - `--shadow-card`: `0 4px 20px rgba(46, 53, 69, 0.045), 0 1px 2px rgba(46, 53, 69, 0.03)`
  - `--shadow-card-hover`: `0 10px 28px rgba(46, 53, 69, 0.08), 0 2px 6px rgba(46, 53, 69, 0.04)`
  - `--shadow-hero`: `0 14px 32px rgba(86, 102, 137, 0.24)`
  - `--shadow-modal`: `0 20px 48px rgba(46, 53, 69, 0.18)`
- **Transisi & Motion:**
  - Kontrol & hover: `180ms–240ms cubic-bezier(0.22, 1, 0.36, 1)`.
  - Hormati `@media (prefers-reduced-motion: reduce)` dengan mematikan animasi dan transformasi.

---

## 5. Prototipe Tata Letak Halaman Web-App

### A. Halaman Login & Daftar (`LoginPage`, `RegisterPage`)
- Kanvas `#F2F2F2` terpusat dengan kartu tunggal `max-width: 440px`, `border-radius: 28px`.
- Bagian atas kartu memiliki **banner mini Slate Blue (`#566689`)** berisi ikon kunci/daftar SVG minimalis (merujuk motif keypad/lock di GIF) + judul halaman (`Masuk ke Catatan & To-do` / `Buat Akun Baru`).
- Input lembut (`#F6F6F5` → fokus `#FFFFFF` + ring `#566689`), label selalu terlihat (`<label htmlFor>`), tombol utama full-width, dan kotak akun demo bernuansa krem hangat (`#FAF5ED`).

### B. Header Aplikasi (`Layout`)
- Floating sticky bar putih lembut dengan `backdrop-filter: blur(12px)`, ikon brand SVG (tanpa emoji), badge `Mode Mock` halus (jika aktif), avatar inisial pengguna bulat bernuansa Slate/Sand, nama & email, serta tombol `Keluar` berbentuk pill.

### C. Halaman Dashboard (`DashboardPage`)
1. **Hero Summary Card (`#566689`, radius `28px`):**
   - Baris atas: judul `Daftar Tugas`, sapaan singkat, dan tombol utama **`+ Buat Tugas`** berwarna **Warm Sand (`#E7CEAB`)** dengan teks gelap `#2E3545`.
   - Progress bar horizontal beraksen Warm Sand (`#E7CEAB`) di atas track transparan gelap yang menunjukkan persentase tugas selesai (diadaptasi dari bar `68%` di referensi GIF).
   - 3 statistik ringkas berikon SVG: **Belum**, **Dikerjakan**, dan **Selesai** (angka tabular).
2. **Sidebar / Panel Kategori (`CategoryManager`):**
   - Panel kartu lembut di kiri (desktop `290px`) dan di atas daftar tugas (mobile/tablet).
   - Form tambah kategori dengan nuansa bar krem hangat (`#FAF5ED`) dan tombol `+` bulat/pill.
   - Daftar kategori bergaya pil dengan badge jumlah melingkar; pil aktif menyala Slate Blue (`#566689`) dengan badge angka Warm Sand (`#E7CEAB`), memiliki `aria-pressed` untuk aksesibilitas.
3. **Bar Filter & Pencarian (`TaskFilters`):**
   - Kartu lembut satu baris di desktop (pencarian berikon kaca pembesar SVG + dropdown Status, Prioritas, Kategori + tombol Reset).
4. **Grid Kartu Tugas (`TaskList`):**
   - Desktop lebar: **Grid Bento 2 kolom** (`grid-template-columns: repeat(2, minmax(0, 1fr))`) di atas elemen semantik `<ul><li>`; 1 kolom di tablet/HP (`<= 768px`).
   - Tiap kartu menampilkan titik status berwarna di sudut kanan atas (mengadopsi titik indikator hijau/coral pada kartu perangkat di GIF), judul tegas (dicoret lembut jika `done`), deskripsi, chip prioritas + kategori, tenggat waktu dengan ikon kalender SVG, serta bar aksi bawah (pilih status cepat + tombol `Ubah` & `Hapus`).
   - 3 keadaan wajib (**Memuat**, **Error + Coba Lagi**, **Kosong + Buat Tugas Pertama**) ditampilkan dalam kartu lembut berikon SVG.
5. **Dialog Konfirmasi (`ConfirmDialog`):**
   - Modal radius `24px`, backdrop buram halus, fokus otomatis ke tombol `Batal`, bisa ditutup dengan `Escape`.

---

## 6. Pre-Delivery Checklist (`ui-ux-pro-max`)

- [x] Nol emoji sebagai ikon (seluruh ikon memakai SVG inline dengan `aria-hidden="true"`).
- [x] `cursor: pointer` pada seluruh tombol dan elemen interaktif.
- [x] Kontras teks ≥ 4.5:1 di seluruh permukaan (termasuk hero Slate Blue dan tombol Warm Sand).
- [x] Label eksplisit pada semua input dan `aria-pressed` / `aria-label` pada kontrol ringkas.
- [x] Fokus keyboard terlihat jelas (`:focus-visible`) dan manajemen fokus pada modal.
- [x] `@media (prefers-reduced-motion: reduce)` didukung penuh.
- [x] Responsif di 375px, 768px, 1024px, dan 1440px tanpa scroll horizontal.
- [x] Tanpa `dangerouslySetInnerHTML` dan tanpa mengubah kontrak `docs/openapi.yaml`.
