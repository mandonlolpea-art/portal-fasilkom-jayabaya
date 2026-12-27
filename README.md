# Website Dummy Fakultas Ilmu Komputer — Universitas Jayabaya

**Website dummy (purwarupa simulasi)** untuk **Fakultas Ilmu Komputer (FASILKOM) Universitas Jayabaya** — Program Studi S1 Sistem Informasi. Aplikasi ini dibuat untuk keperluan **lomba, demo teknis, dan pembelajaran** menggunakan **Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Drizzle ORM, dan PostgreSQL 15+**, dilengkapi **Portal Admin (`/admin`)**, pencarian global (`Ctrl+K`), dwibahasa (ID/EN), kalender akademik interaktif dengan ekspor PDF & `.ics`, serta perlindungan keamanan berlapis.

> **Penting:** Seluruh data konten (artikel contoh, dosen, alumni, kegiatan, beasiswa, dan statistik) pada aplikasi ini merupakan **data simulasi/dummy** dan **bukan website resmi Universitas Jayabaya**. Tautan ke **SIAKAD**, **LMS**, **E-Library**, dan **PMB** hanya berupa **tautan eksternal** (tidak mengambil atau mengubah data langsung dari server internal kampus).

---

## Ringkasan Ruang Lingkup (Konsisten)

- **16 halaman publik** (+ 1 rute detail artikel dinamis `/artikel/[slug]`): Beranda, Profil & Sejarah, Prodi S1 Sistem Informasi, Kalender Akademik, Artikel & Berita, Galeri Kampus, Penelitian & Publikasi, Program Kerja, Agenda Rapat, Dosen & Tendik, Ikatan Alumni, Organisasi Mahasiswa (Ormawa), Layanan Digital, Beasiswa, Kontak & Peta, serta halaman **404 pintar** (otomatis menyarankan halaman terdekat saat salah ketik URL, mis. `/admim` → `/admin`).
- **1 Portal Admin tersembunyi (`/admin`):** CMS berbasis PostgreSQL untuk mengelola seluruh konten publik (termasuk Ormawa, Kalender, Artikel, Galeri multi-foto, Dosen, Alumni, Proker, Rapat, Penelitian/PKM, Beasiswa, Hero Slide, Pengaturan, Pengguna Admin, dan Log Aktivitas WIB).
- **16 tabel PostgreSQL utama (`src/db/schema.ts` & `02_Database/database_postgresql.sql`):** Termasuk `uploaded_media` agar unggahan gambar permanen di Vercel + Neon maupun server lokal. File `02_Database/database.sql` (11 tabel) disimpan hanya sebagai **arsip referensi skema MySQL lama**, bukan database aktif.

---

## Pengujian Otomatis: 58/58 Lulus (Lokasi & Cara Menjalankan)

Seluruh **58 pengujian otomatis** adalah *unit test* logika murni menggunakan runner bawaan Node.js (`node:test`) melalui **`tsx`**, tersimpan di folder **`src/utils/`** ("kotak perkakas" logika) dengan akhiran **`*.test.ts`**.

**Cara menjalankan dari terminal di root proyek:**
```bash
npx tsx --test src/utils/*.test.ts
```

| No | File Pengujian | Jumlah Tes | Yang Diuji (Bahasa Sederhana) |
|---|---|---:|---|
| 1 | `src/utils/articleStore.test.ts` | 17 | Rute URL, saran salah ketik 404 (`/admim` → `/admin`), slugify, format tanggal, filter data, pencarian global, paginasi, dan label ID/EN |
| 2 | `src/utils/serverValidation.test.ts` | 14 | Pemeriksa data server (artikel, kalender, pengumuman, hero, admin, alumni, dosen, galeri, PKM, beasiswa, IKA, Ormawa) dan blokir URL berbahaya (`javascript:`, `data:`, `/\evil.com`) |
| 3 | `src/utils/dbConfig.test.ts` | 8 | Deteksi database lokal vs cloud, validasi port, `DATABASE_URL` / SSL otomatis Neon, dan kredensial Drizzle |
| 4 | `src/utils/masterAuth.test.ts` | 7 | Hash sandi `scrypt`, perbandingan *constant-time*, token sesi 12 jam, CAPTCHA sekali pakai, *honeypot*, dan *lockout* gagal login |
| 5 | `src/utils/adminFormValidation.test.ts` | 3 | Pemeriksa form di browser admin sebelum dikirim ke server |
| 6 | `src/utils/calendarExport.test.ts` | 3 | Susunan PDF kop surat A–E + kustom admin, tanggal sorotan, pengurai tanggal ID/EN, dan file `.ics` |
| 7 | `src/utils/siteUrl.test.ts` | 3 | Perapi alamat situs (`APP_URL`), fallback aman, dan blokir protokol tidak aman |
| 8 | `src/utils/translationHelper.test.ts` | 3 | Pelindung istilah kampus/gelar/akronim/email/URL saat diterjemahkan ID ↔ EN |
| | **Total** | **58** | **58 lulus · 0 gagal** |

> **Catatan jujur:** Pengujian `58/58` ini adalah *unit test* logika murni & keamanan input (belum mencakup *integration test* HTTP penuh ke `/api/admin/*`, uji *concurrency* DB nyata, atau uji beban trafik tinggi). Kode juga diverifikasi dengan `npm run lint` (`tsc --noEmit`), `npm run build`, dan inspeksi browser desktop/ponsel.

---

## Ringkasan Keamanan

- **Query database berparameter & transaksi atomik:** Drizzle ORM tanpa interpolasi SQL mentah, ditambah `db.transaction` untuk sinkronisasi artikel PKM ke `research_items` agar bebas data yatim.
- **Autentikasi & Otorisasi Admin berlapis:** Hash `scrypt` + *salt* acak unik, perbandingan *constant-time* + *dummy hash*, token sesi 12 jam (`pwdVer`), CAPTCHA 1× pakai (3 menit), *honeypot* anti-bot, dan *rate limit* login gagal. Header `cf-connecting-ip` hanya dipercaya bila `TRUST_CLOUDFLARE_IP=true`.
- **Aktivasi awal Akun Master anti *race condition*:** Menggunakan transaksi database atomik dengan `ON CONFLICT DO NOTHING`.
- **Upload gambar aman:** Hanya PNG/JPG/WebP, cek *magic bytes*, batas 3 MB, validasi nama file ketat + batas path, header `Content-Security-Policy: default-src 'none'; sandbox` pada `/uploads/[filename]`, serta `loading="lazy"` + `decoding="async"` di galeri.
- **Pembatas laju & cache terpisah:** `/api/translate` (30 req/mnt per IP, hash dengan versi glosarium `v2`) dan `/api/calendar/download` (20 req/mnt per IP). Data publik `/api/portal-data` memakai cache CDN ringan (`s-maxage=30, stale-while-revalidate=60`), sedangkan seluruh `/api/admin/*` dan `/api/auth/*` tetap `no-store`.
- **Header & validasi URL:** `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, blokir skema berbahaya & trik *backslash* (`/\evil.com`), serta tanpa `innerHTML`/`eval`/`window.alert`.

---

## Struktur Folder Pengumpulan

```text
qais_alfatih/
├── 01_Source_Code/       # Seluruh kode website dummy Next.js (tanpa node_modules, .next & .env)
├── 02_Database/
│   ├── database_postgresql.sql # Skema & data awal PostgreSQL utama (16 tabel)
│   └── database.sql            # Arsip referensi MySQL lama (11 tabel, tidak dipakai runtime)
├── 03_Dokumentasi/
│   └── dokumentasi.pdf   # Dokumentasi teknis, keamanan, dan panduan pengujian 58/58
├── 04_Screenshot/        # 19 tangkapan layar terbaru (publik, admin, mobile, Ormawa & 404 pintar)
├── 05_Video_Demo/
│   └── demo.mp4          # Video demo fitur utama
├── 06_Presentasi/
│   └── presentasi.pdf    # Slide presentasi juri (termasuk jawaban pertanyaan teknis)
└── README.md             # Panduan instalasi, arsitektur, dan pengujian
```

---

## Cara Menjalankan di Komputer Lokal

1. **Siapkan PostgreSQL 15+:** Buat database `db_fasilkom_jayabaya`, lalu jalankan **`02_Database/database_postgresql.sql`** (16 tabel).
2. **Atur `.env`:** Salin `.env.example` menjadi `.env`, isi `DATABASE_URL` (atau `SQL_HOST`, `SQL_PORT`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`), `APP_URL`, dan `ADMIN_SESSION_SECRET` (acak min. 32 karakter).
3. **Install & jalankan:**
   ```bash
   npm install
   npm run dev
   ```
   - Website Dummy: `http://localhost:3000`
   - Portal Admin: `http://localhost:3000/admin`
4. **Perintah verifikasi:**
   ```bash
   npm run lint
   npm run build
   npx tsx --test src/utils/*.test.ts
   ```

---

## Deploy Online (Vercel + Neon PostgreSQL)

1. Push kode ke GitHub (tanpa `node_modules/`, `.next/`, `.env`).
2. Buat database di **Neon.tech**, jalankan **`02_Database/database_postgresql.sql`** di SQL Editor.
3. Hubungkan repositori di **Vercel**, isi Environment Variables (`DATABASE_URL`, `APP_URL=https://portal-fasilkom-jayabaya.vercel.app`, `ADMIN_SESSION_SECRET`, dan opsional `GOOGLE_SITE_VERIFICATION` untuk verifikasi Google Search Console serta `TRUST_CLOUDFLARE_IP=true` hanya jika memakai proxy Cloudflare).
4. Klik **Deploy**. Agar situs muncul di Google, daftarkan `https://portal-fasilkom-jayabaya.vercel.app` di Google Search Console, kirim `sitemap.xml`, lalu klik *Minta Pengindeksan*.

- **Demo Online:** [https://portal-fasilkom-jayabaya.vercel.app](https://portal-fasilkom-jayabaya.vercel.app)
- **Pengembang:** Qais Alfatih (Proyek Website Dummy — FASILKOM Universitas Jayabaya)
