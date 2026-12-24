# Website Fakultas Ilmu Komputer — Universitas Jayabaya

Portal informasi resmi **Fakultas Ilmu Komputer (FASILKOM) Universitas Jayabaya** — Program Studi S1 Sistem Informasi — dibangun dengan **Next.js (App Router), React 19, TypeScript, Tailwind CSS v4, Drizzle ORM, dan PostgreSQL**, dilengkapi sistem manajemen konten (CMS) **Portal Admin (`/admin`)**, pencarian global (`Ctrl+K`), dwibahasa (Indonesia/Inggris), kalender akademik interaktif dengan ekspor PDF, SEO terstruktur (`sitemap.xml`, `robots.txt`, OpenGraph, JSON-LD), serta pencatatan log aktivitas keamanan.

---

## Fitur Utama

- **Beranda Interaktif:** Hero showcase, statistik utama fakultas, pengumuman terbaru, sambutan Dekan, program studi unggulan, berita & artikel terbaru, serta kisah alumni.
- **Profil & Akademik:** Profil & sejarah fakultas, Program Studi S1 Sistem Informasi (perbandingan & prospek karier), Kalender Akademik (tampilan daftar & kalender + unduh PDF), Dosen & Tendik, Penelitian & Publikasi (termasuk sinkronisasi Pengabdian/PKM).
- **Kemahasiswaan & Layanan:** Organisasi Mahasiswa (Senat Mahasiswa), Beasiswa, Ikatan Alumni (IKA FIK), Galeri Kampus (album multi-foto), Program Kerja, Agenda Rapat, Layanan Digital (SIAKAD, LMS, E-Library, PMB), dan Kontak dengan peta lokasi kampus.
- **SEO & Performa:** Next.js App Router dengan SSR `generateMetadata` per halaman, `robots.txt` (memblokir `/admin` & `/api/`), `sitemap.xml`, OpenGraph, dan Schema.org JSON-LD `CollegeOrUniversity`.
- **Dwibahasa (ID / EN):** Pengalihan bahasa antarmuka Indonesia dan Inggris beserta dukungan terjemahan konten dengan cache PostgreSQL.
- **Pencarian Global (`Ctrl+K`):** Mencari lintas halaman, artikel, prospek karier, dosen, alumni, beasiswa, kalender akademik, dan layanan.
- **Portal Admin (`/admin`):** Pengelolaan penuh konten berbasis PostgreSQL (15 tabel), aktivasi Akun Master, manajemen sub-admin/operator, unggah gambar aman (validasi *magic bytes* & batas 4 MB), serta log aktivitas audit (zona waktu **WIB**) dengan masa simpan otomatis 30 hari.
- **Keamanan:** Header keamanan global (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cache-Control: no-store` untuk `/api/*`, `Content-Security-Policy` sandbox untuk `/uploads/*`), hash kata sandi `scrypt`, token sesi bertanda tangan, *rate limiting* percobaan login gagal, CAPTCHA sekali pakai, *honeypot* anti-bot, validasi `APP_URL`, dan otorisasi peran di server.

---

## Teknologi yang Digunakan

- **Framework Utama:** Next.js 16 (App Router), React 19, TypeScript
- **Styling & UI:** Tailwind CSS v4 (`@tailwindcss/postcss`), Lucide Icons, Motion, jsPDF
- **Backend API:** Next.js Route Handlers (`src/app/api/**` & `src/app/uploads/[filename]/route.ts`)
- **Database:** PostgreSQL 15+ dengan Drizzle ORM (`drizzle-orm`, `pg`)
- **Peta Lokasi:** Google Maps Embed (`iframe` gratis tanpa API Key)
- **Rekomendasi Deploy & Edge:** Cloudflare (DNS, SSL/HTTPS gratis, caching, proteksi DDoS)

---

## Struktur Folder Pengumpulan

```text
qais_alfatih/
├── 01_Source_Code/       # Seluruh kode program website Next.js (tanpa node_modules, .next & .env)
├── 02_Database/
│   ├── database_postgresql.sql # Skema & data awal PostgreSQL utama (15 tabel)
│   └── database.sql            # Cadangan skema alternatif MySQL/MariaDB
├── 03_Dokumentasi/
│   └── dokumentasi.pdf   # Dokumentasi teknis & penjelasan website
├── 04_Screenshot/        # Tangkapan layar halaman & fitur penting
├── 05_Video_Demo/
│   └── demo.mp4          # Video singkat demo fitur utama
├── 06_Presentasi/
│   └── presentasi.pdf    # Materi presentasi untuk juri
└── README.md             # Petunjuk instalasi dan penggunaan
```

---

## Prasyarat Instalasi

1. **Node.js** versi 20 atau lebih baru (disarankan Node.js 22 LTS)
2. **PostgreSQL** versi 15 atau lebih baru (beserta **pgAdmin 4** jika menggunakan antarmuka visual)
3. **Browser modern** (Chrome, Edge, atau Firefox)

---

## Cara Instalasi & Menjalankan di Komputer Lokal

### 1. Buat Database PostgreSQL & Import SQL
1. Buka **pgAdmin 4** (atau terminal `psql`).
2. Buat database baru bernama:
   ```text
   db_fasilkom_jayabaya
   ```
3. Buka **Query Tool** pada database `db_fasilkom_jayabaya`, buka file **`02_Database/database_postgresql.sql`**, lalu jalankan (**Execute / F5**).
4. Pastikan seluruh **15 tabel** berhasil dibuat.

### 2. Konfigurasi File `.env`
1. Masuk ke folder `01_Source_Code/`.
2. Salin file `.env.example` menjadi `.env`.
3. Isi variabel database dan akun admin sesuai lingkungan lokal Anda:
   ```env
   APP_URL="http://localhost:3000"

   # Lokal (PostgreSQL di laptop / server kampus)
   SQL_HOST="127.0.0.1"
   SQL_PORT="5432"
   SQL_USER="postgres"
   SQL_PASSWORD="PASSWORD_POSTGRES_ANDA"
   SQL_DB_NAME="db_fasilkom_jayabaya"
   SQL_ADMIN_USER="postgres"
   SQL_ADMIN_PASSWORD="PASSWORD_POSTGRES_ANDA"

   # Atau Cloud (Neon / Supabase / Render): cukup isi DATABASE_URL (SSL otomatis aktif)
   # DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"

   # Opsional — kredensial Akun Master awal untuk Portal /admin
   ADMIN_MASTER_EMAIL=""
   ADMIN_MASTER_PASSWORD=""
   ADMIN_SESSION_SECRET="ISI_STRING_ACAK_PANJANG_MIN_32_KARAKTER"
   ```
   > **Catatan:** Jika `ADMIN_MASTER_EMAIL` dan `ADMIN_MASTER_PASSWORD` dikosongkan, Akun Master tetap dapat diaktivasi satu kali langsung melalui halaman `/admin`.

### 3. Install Dependensi
Buka terminal di dalam folder `01_Source_Code/`, lalu jalankan:
```bash
npm install
```

### 4. Jalankan Website
```bash
npm run dev
```
Setelah server berjalan, buka browser dan akses:
- **Website Publik:** `http://localhost:3000`
- **Portal Admin:** `http://localhost:3000/admin`
- **Sitemap SEO:** `http://localhost:3000/sitemap.xml`
- **Robots SEO:** `http://localhost:3000/robots.txt`

---

## Perintah Tambahan

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan server Next.js mode pengembangan di port 3000 |
| `npm run build` | Mem-build aplikasi Next.js produksi ke folder `.next/` |
| `npm run start` | Menjalankan hasil build produksi Next.js di port 3000 |
| `npm run lint` | Memeriksa tipe TypeScript (`tsc --noEmit`) |

---

## Pengujian Unit Otomatis

Jalankan 53 pengujian logika murni (routing, pencarian, filter, validasi input, koneksi DB SSL, `APP_URL`, keamanan autentikasi, dan terjemahan) dengan perintah:
```bash
npx tsx --test src/utils/*.test.ts
```

---

## Deploy Online Gratis (Vercel + Neon PostgreSQL)

1. Unggah isi folder `01_Source_Code/` ke repositori GitHub (tanpa `node_modules/`, `.next/`, dan `.env`).
2. Buat database PostgreSQL gratis di **[Neon.tech](https://neon.tech)**, lalu jalankan isi **`02_Database/database_postgresql.sql`** melalui menu **SQL Editor**.
3. Login ke **[Vercel.com](https://vercel.com)** menggunakan GitHub → **Add New → Project** → pilih repositori tersebut.
4. Pada **Environment Variables** Vercel, isi `DATABASE_URL` (dari Neon — SSL otomatis aktif), `APP_URL`, `ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_MASTER_EMAIL`, `ADMIN_MASTER_PASSWORD`, dan `ADMIN_SESSION_SECRET` (acak min. 32 karakter).
5. Klik **Deploy**. Jika nanti berpindah ke server kampus, cukup salin proyek & import database ke PostgreSQL kampus lalu ubah isi `.env` tanpa perlu mengubah kode.

---

## Link Website Online

*(Isi dengan URL website online jika sudah di-deploy, misalnya: `https://contoh-domain.id`)*

---

## Kontak Pengembang

- **Nama Peserta:** Qais Alfatih
- **Instansi:** Fakultas Ilmu Komputer — Universitas Jayabaya
