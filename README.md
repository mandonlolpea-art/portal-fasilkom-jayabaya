# Portal FASILKOM — Universitas Jayabaya (Website Dummy)

Portal fakultas *full-stack* berbasis **Next.js 16**, **React 19**, **TypeScript**, dan **PostgreSQL 15+** yang dilengkapi **Portal Admin CMS (`/admin`)**, **pencarian global (`Ctrl+K`)**, **halaman `404` pintar**, **dwibahasa ID ↔ EN**, serta **ekspor kalender PDF berkop & `.ics`**.

- **Demo Online (Juri):** [https://portal-fasilkom-jayabaya.vercel.app/](https://portal-fasilkom-jayabaya.vercel.app/)
- **Repositori GitHub:** [https://github.com/qyurarrr/portal-fasilkom-jayabaya](https://github.com/qyurarrr/portal-fasilkom-jayabaya)
- **Panel Admin CMS:** [https://portal-fasilkom-jayabaya.vercel.app/admin](https://portal-fasilkom-jayabaya.vercel.app/admin)
- **Akun Demo Master (`/admin`):** ID `masteruj@jayabaya.ac.id` · Password `masteruj2026` *(huruf kecil semua, tanpa spasi)*
- **Peserta:** Qais Alfatih (`mandonlolpea@gmail.com`)
- **Stack Utama:** `Next.js 16.5` · `React 19.3` · `TypeScript 7` · `Tailwind CSS v4` · `Motion 15` · `Drizzle ORM` · `PostgreSQL 15+`

> **Penegasan Status:** Aplikasi ini adalah **Website Dummy** (purwarupa simulasi untuk lomba & pembelajaran), **bukan website resmi Universitas Jayabaya**. Seluruh data contoh bersifat simulasi, dan menu **SIAKAD, LMS, E-Library, serta PMB** murni berupa tautan eksternal ke portal kampus terkait.

---

## Daftar Isi

- [Tentang Proyek & Tujuan](#tentang-proyek--tujuan)
- [Fitur Utama](#fitur-utama)
- [Gaya Desain & Animasi](#gaya-desain--animasi)
- [Teknologi yang Digunakan](#teknologi-yang-digunakan)
- [Struktur Proyek](#struktur-proyek)
- [Menjalankan Aplikasi (Lokal & Server)](#menjalankan-aplikasi-lokal--server)
- [Database (16 Tabel PostgreSQL)](#database-16-tabel-postgresql)
- [Keamanan & Pengujian](#keamanan--pengujian)
- [Panduan Uji Coba Cepat untuk Juri](#panduan-uji-coba-cepat-untuk-juri)
- [Keterbatasan Saat Ini & Peta Jalan Pengembangan](#keterbatasan-saat-ini--peta-jalan-pengembangan)
- [Screenshot & Struktur Pengumpulan](#screenshot--struktur-pengumpulan)

---

## Tentang Proyek & Tujuan

Informasi akademik di lingkungan fakultas sering tersebar di berbagai grup pesan, file PDF terpisah, dan media sosial. Portal ini dibangun untuk menyatukan kebutuhan informasi publik dan manajemen konten dalam satu aplikasi modern yang cepat, aman, dan mudah dirawat:

1. **Informasi satu pintu** untuk mahasiswa, dosen, pimpinan fakultas, dan calon mahasiswa — rapi di desktop maupun ponsel.
2. **Pembaruan tanpa ubah kode** melalui Portal Admin CMS (`/admin`) 11 tab yang tersinkron langsung ke PostgreSQL.
3. **Standar keamanan & kejujuran rekayasa** melalui autentikasi `scrypt`, CAPTCHA sekali pakai, transaksi atomik database, dan batas purwarupa yang transparan.

---

## Fitur Utama

### Halaman Publik (`16` Rute + Detail Artikel + `404` Pintar)

| Area | Rute | Ringkasan Fitur |
| --- | --- | --- |
| **Utama** | `/` | Hero showcase interaktif, statistik hitung-naik, pengumuman berjalan, berita terbaru, galeri, dan sorotan alumni. |
| **Profil & Prodi** | `/profil`, `/prodi/sistem-informasi` | Visi, misi, tujuan, sejarah fakultas, fokus keilmuan S1 Sistem Informasi, dan prospek karier. |
| **Kalender Akademik** | `/kalender-akademik` | Mode Daftar & Bulanan, tab kategori A–E + kustom admin, **ekspor PDF berkop surat**, dan **unduh `.ics`**. |
| **Publikasi** | `/artikel`, `/artikel/[slug]`, `/penelitian` | Filter kategori, paginasi otomatis, halaman baca editorial dengan progres baca, serta sinkronisasi atomik *Pengabdian* → PKM. |
| **Operasional** | `/proker`, `/rapat` | **10 program kerja** (halaman `1 & 2`, seluruh kartu dapat diklik) dan agenda rapat terfilter. |
| **Komunitas** | `/dosen`, `/alumni`, `/ormawa`, `/beasiswa` | **10 dosen dalam 1 halaman penuh**, kisah lulusan & IKA FIK, Ormawa (SEMA, BPM, HMSI — 0 tautan mati), dan beasiswa. |
| **Media & Info** | `/galeri`, `/layanan`, `/kontak` | Album multi-foto dengan *lightbox*, tautan eksternal layanan kampus, dan peta interaktif Google Maps Kampus Pulomas. |
| **Utilitas Pintar** | `Ctrl+K`, `/*` (`404`) | Pencarian global lintas modul serta halaman 404 yang menebak salah ketik alamat (mis. `/admim` → `/admin`). |

### Portal Admin CMS (`/admin`)

- **11 modul tab terpisah** (`src/components/admin/`): Ringkasan, Hero & Pengumuman, Artikel (sinkron PKM), Kalender, Proker & Rapat, Penelitian/PKM, Galeri Multi-Foto, Dosen/Alumni, Beasiswa/Ormawa, Pengaturan/Akun, dan komponen bersama.
- **3 tingkat hak akses (RBAC):** `master` (akses penuh + kelola akun), `admin` (kelola konten), dan `viewer` (pratinjau baca saja).
- **Log aktivitas WIB** otomatis tercatat pada setiap aksi dan dibersihkan setelah 30 hari.

### Keunggulan Teknis

- **Dwibahasa ID ↔ EN otomatis ber-cache** (`SHA-256`, glosarium `v2`) sambil melindungi istilah kampus, gelar, email, dan URL.
- **Sinkronisasi atomik `db.transaction`** antara artikel berkategori *Pengabdian* dan katalog `/penelitian`.
- **Unggah gambar aman** dengan pemeriksaan *magic bytes* (PNG/JPG/WebP, maks. 3 MB) dan penyajian berheader `CSP sandbox`.
- **Ramah mesin pencari (SEO)** lengkap `sitemap.xml`, `robots.txt`, OpenGraph, dan Schema.org JSON-LD.

---

## Gaya Desain & Animasi

Mengusung konsep ***Modern Academic-Tech Portal*** — memadukan gaya website teknologi modern (**tata letak *bento grid***, **ornamen garis sirkuit SVG tipis**, **efek cahaya *spotlight* & *aurora***, dan **kontras *darkroom* pada galeri**) dengan wibawa warna biru safir & aksen emas Universitas Jayabaya.

- **Pembaruan Visual Beranda (*Clean Hero, Glassmorphism & Navigasi Hover*):** Ornamen garis sudut kecil pada banner *hero* telah dihapus agar foto kampus tampil bersih dan fokus. Kartu metrik bawah (*Program Studi*, *Dosen & Tendik*, *Total SKS*, dan segel emas *Akreditasi Unggul*), menu dropdown navigasi (otomatis terbuka saat kursor diarahkan tanpa kotak samping *Pencarian Cepat*), serta panel pencarian di navbar memakai efek *frosted glassmorphism* (`backdrop-blur`), border transparan `1px`, bayangan berlapis lembut, dan sorotan garis emas tipis di tepi atas saat di-hover. Bagian *Misi Fakultas Ilmu Komputer* menggunakan daftar bersih bernomor `01–04` yang sejajar atas-bawah dengan kartu *Visi* dan *Tujuan Utama*.
- **Palet Warna (`src/index.css` `@theme`):** `#0e296b` (Safir Gelap), `#1e56d9` (Biru Aksi), `#4f86ff` (Biru Elektrik), `#ff9408` (Emas CTA), `#f2f6ff` (Biru Lembut), `#0b1733` (Tinta Gelap).
- **4 Google Fonts (`src/app/layout.tsx`):** **Bricolage Grotesque** (judul), **Plus Jakarta Sans** (teks isi), **Lora** (editorial artikel), **JetBrains Mono** (kode, NIDN & angka `tabular-nums`).
- **5 Motif Latar Antar Bagian:** *Deep Sapphire Mesh*, *Darkroom Gallery*, *Editorial Blueprint Grid*, *Services Diagonal Hub*, dan *Admin Slate-Mist Canvas*.
- **Sistem Animasi 60fps (`motion/react` + CSS GPU `transform`/`opacity`):**
  - *Hero Showcase*: efek ketik otomatis (`heroCaretBlink`), transisi `AnimatePresence`, progress bar, kilau *swipe*, dan paralaks scroll.
  - *Navigasi & Strip*: sapuan cahaya header (`headerLightSweep`), pulsa titik sirkuit, kilau tombol *Daftar PMB*, dan *marquee* pengumuman (jeda saat hover).
  - *Scroll & Data*: kemunculan bertahap (`ScrollReveal`), garis aksen emas (`AccentRuleReveal`), angka hitung-naik (`CountUpMetric`), dan indikator progres baca artikel (`useSpring`).
  - *Interaksi Mikro*: kartu 3D miring & kilau kursor tanpa *re-render* React (`TiltCard`, `.portal-spotlight-card`), aurora lembut (`visionAuroraDrift`), pulsa jalur sirkuit (`circuitPulse`), dan gerak halus ikon layanan.
- **Aksesibilitas:** Efek 3D otomatis nonaktif pada layar sentuh HP, dan seluruh animasi berhenti bila pengguna mengaktifkan `prefers-reduced-motion: reduce`.

---

## Teknologi yang Digunakan

| Lapisan | Teknologi & Versi (`package.json`) | Peran |
| --- | --- | --- |
| **Runtime** | Node.js `>= 22` LTS & npm | Server aplikasi, build produksi, dan unit test. |
| **Full-Stack Framework** | Next.js `^16.5.3` (App Router) | Halaman publik, rute dinamis, SEO, dan API (`/api/*`). |
| **UI & Bahasa** | React `^19.3.1`, TypeScript `^7.0.2` | Komponen modular dengan keamanan tipe data. |
| **Styling & Animasi** | Tailwind CSS `^4.3.5`, Lucide React `^1.91.0`, Motion `^15.0.2` | Desain responsif, ikon vektor tajam, dan gerak 60fps. |
| **Database & ORM** | PostgreSQL `15+`, Drizzle ORM `^0.45.4`, `pg` `^8.23.1` | 16 tabel relasional + `JSONB`, query berparameter, transaksi atomik. |
| **Ekspor Dokumen** | jsPDF `^4.2.1`, jsPDF-AutoTable `^5.0.9` | Pembuatan PDF Kalender Akademik berkop surat & `.ics`. |
| **Pengujian & Ops** | `tsx` `^4.21.0`, `node:test`, Drizzle Kit, PM2, Nginx | Pengujian otomatis `58/58` dan operasional server produksi. |

---

## Struktur Proyek

```text
├── src/
│   ├── app/             # Rute halaman publik, /admin, 10 API route (/api/*), SEO, & /uploads/*
│   ├── components/      # Komponen UI publik, komponen animasi, & folder admin/ (11 file tab CMS)
│   ├── data/            # Data contoh awal (seed) untuk Website Dummy
│   ├── db/              # Koneksi PostgreSQL, definisi 16 tabel (schema.ts), & query repository
│   ├── lib/             # Autentikasi sesi, otorisasi RBAC, proteksi request, & cache header
│   ├── types/           # Kontrak tipe data TypeScript bersama (Frontend ↔ Backend)
│   └── utils/           # Utilitas bersama (validasi, routing/404, ekspor PDF/ICS, & 8 file tes)
├── public/              # Logo Universitas Jayabaya dan aset gambar statis
├── scripts/             # Skrip pendukung server pengembangan
├── 02_Database/                 # database_postgresql.sql (16 tabel aktif) & database.sql (arsip MySQL)
├── 03_Dokumentasi/              # dokumentasi.pdf (17 hal.: FE, BE, Keamanan, OWASP ZAP & GitHub)
├── 04_Screenshot/               # 19 tangkapan layar terbaru (desktop, admin, mobile, & 404 pintar)
├── 06_Presentasi/               # presentasi.pdf (12 slide termasuk Keamanan, OWASP ZAP & Akun Demo)
├── 08_Struktur_Folder_dan_File/ # Peta lengkap folder/file & panduan ubah tampilan cepat
├── 09_Naskah_Presentasi_Juri/   # Naskah video demo & kalimat presentasi juri
├── .env.example                 # Template variabel environment (tanpa kredensial rahasia)
└── README.md                    # Dokumentasi ringkas utama proyek
```

---

## Menjalankan Aplikasi (Lokal & Server)

### Prasyarat
- **Node.js `>= 22` LTS**, **npm**, dan **PostgreSQL `15+`** (minimum server: 1–2 vCPU, 2 GB RAM / disarankan 4 GB saat build, disk ≥ 10 GB).

### 1. Pengembangan Lokal (Laptop)

```bash
# 1. Buat database & impor skema aktif (16 tabel)
createdb db_fasilkom_jayabaya
psql -d db_fasilkom_jayabaya -f 02_Database/database_postgresql.sql

# 2. Pasang dependensi & siapkan environment
npm install
cp .env.example .env
# Buat secret acak untuk ADMIN_SESSION_SECRET:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# 3. Jalankan server lokal di port 3000
npm run dev
```

Akses `http://localhost:3000` (publik) atau `http://localhost:3000/admin` (Portal Admin).

### 2. Instalasi Mandiri di Server (Ubuntu Linux + PM2 + Nginx)

```bash
# 1. Pasang runtime & database (jika belum tersedia)
sudo apt update && sudo apt install -y curl git build-essential postgresql nginx
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs && sudo npm install -g pm2

# 2. Siapkan user, database & impor 02_Database/database_postgresql.sql
sudo -u postgres psql -c "CREATE USER fasilkom_user WITH PASSWORD 'GANTI_PASSWORD_KUAT';"
sudo -u postgres psql -c "CREATE DATABASE db_fasilkom_jayabaya OWNER fasilkom_user;"
sudo -u postgres psql -d db_fasilkom_jayabaya -f 02_Database/database_postgresql.sql

# 3. Install, konfigurasi .env, build & jalankan dengan PM2
npm install && cp .env.example .env && nano .env
npm run build
pm2 start npm --name "fasilkom-portal" -- run start && pm2 save && pm2 startup

# 4. Verifikasi kesehatan server
curl http://127.0.0.1:3000/api/health
# Normal: {"status":"ok","service":"fasilkom-unjaya-portal","framework":"nextjs"}
```

*(Jika memakai domain publik di belakang Nginx, arahkan `proxy_pass http://127.0.0.1:3000;` dengan `client_max_body_size 6M;` lalu aktifkan HTTPS via Certbot.)*

### Variabel `.env` Utama

| Variabel | Keterangan |
| --- | --- |
| `APP_URL` | Alamat publik aplikasi tanpa garis miring akhir (mis. `http://localhost:3000`). |
| `SQL_HOST`, `SQL_PORT`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`, `SQL_SSL` | Koneksi PostgreSQL modular (atau gunakan satu baris `DATABASE_URL`). |
| `ADMIN_SESSION_SECRET` | Kunci rahasia penandatangan sesi `/admin` (wajib acak minimal 32 karakter). |
| `ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_MASTER_EMAIL`, `ADMIN_MASTER_PASSWORD` | Opsional untuk inisialisasi awal akun Master (bisa juga lewat form 1× di `/admin`). |
| `GOOGLE_SITE_VERIFICATION`, `TRUST_CLOUDFLARE_IP` | Opsional untuk verifikasi Search Console & proxy Cloudflare. |

---

## Database (16 Tabel PostgreSQL)

Skema aktif berada di `src/db/schema.ts` dan file siap impor di **`02_Database/database_postgresql.sql`**:

| Kelompok | Tabel Aktif |
| --- | --- |
| **Auth & Audit** | `users`, `admin_activity_logs` |
| **Publikasi & Beranda** | `articles`, `research_items`, `announcements`, `gallery_items` |
| **Akademik & Operasi** | `academic_calendar_events`, `work_programs`, `meeting_agendas` |
| **Komunitas & Katalog** | `lecturers`, `alumni_stories`, `scholarships`, `faculty_settings` (`JSONB`) |
| **Utilitas & Media** | `content_translations` (cache ID/EN `v2`), `portal_counters`, `uploaded_media` (Base64) |

> File kedua `02_Database/database.sql` (11 tabel) hanya **arsip referensi MySQL awal**. Aplikasi produksi aktif 100% memakai **`database_postgresql.sql`**.

---

## Keamanan & Pengujian

- **Autentikasi & Anti-Bot:** Password `scrypt` + salt acak, perbandingan *constant-time*, sesi bertanda tangan 12 jam (otomatis gugur bila sandi diganti via cek `pwdVer`), CAPTCHA sekali pakai (3 menit), *honeypot*, dan *lockout* gagal login.
- **Proteksi API & Media:** Drizzle ORM berparameter (0 SQL mentah), `db.transaction` untuk Artikel ↔ PKM, aktivasi Master atomik `ON CONFLICT DO NOTHING`, *rate limit* (`translate`, `calendar/download`, login), validasi *magic bytes* gambar, `CSP sandbox` di `/uploads/*`, serta pemblokiran URL berbahaya (`javascript:`, `data:`, `//evil.com`, `/\evil.com`).
- **Cache Split:** Hanya `/api/portal-data` memakai cache publik singkat (`s-maxage=30, stale-while-revalidate=60`); seluruh rute `/api/admin/*` dan `/api/auth/*` memakai `Cache-Control: no-store`.
- **Catatan Jujur Batas Skala:** *Nonce* CAPTCHA & *rate limiter* disimpan di memori RAM per instance server, dan gambar unggahan disimpan di PostgreSQL (`uploaded_media`). Untuk trafik multi-server sangat besar, disarankan memindahkannya ke Redis dan object storage (S3/R2).

### Menjalankan Pengujian Otomatis

```bash
npm run lint                          # Cek tipe TypeScript (tsc --noEmit)
npx tsx --test src/utils/*.test.ts    # 58/58 unit test lulus (0 gagal)
npm run build                         # Verifikasi build produksi Next.js
```

> *Catatan:* 58 pengujian di `src/utils/*.test.ts` adalah **unit test logika murni & validasi** (bukan *load test* atau *integration test* HTTP penuh). Selain itu, hasil inspeksi browser desktop (`1440×900`) dan ponsel (`390×844`) menunjukkan **0 error konsol**, **0 peringatan**, dan **0 overflow horizontal**.

---

## Panduan Uji Coba Cepat untuk Juri

Dewan juri dapat langsung mencoba seluruh fitur inti secara online di [https://portal-fasilkom-jayabaya.vercel.app/](https://portal-fasilkom-jayabaya.vercel.app/) tanpa instalasi lokal:

1. **Beranda & Hero Showcase (`/`):** Perhatikan foto kampus yang bersih tanpa ornamen sudut, empat kartu kaca *frosted glassmorphism* di bagian bawah hero, tombol **Sambutan Dekan**, serta indikator progres slide `01 / 04`.
2. **Pencarian Cepat & Global (`Ctrl+K`):** Arahkan kursor ke kotak pencarian di kanan atas navbar (dropdown pencarian otomatis terbuka) atau tekan **`Ctrl+K`** untuk mencari lintas halaman, berita, dosen, jadwal, dan beasiswa. Seluruh dropdown menu atas (**Profil**, **Prodi**, **Akademik**, **Kemahasiswaan**) juga otomatis terbuka saat kursor diarahkan dan tertutup saat menjauh.
3. **Kalender Akademik (`/kalender-akademik`):** Coba beralih antara mode **Daftar** dan **Bulanan**, filter kategori A–E, lalu uji tombol **Unduh PDF** (dokumen berkop surat) dan **Simpan `.ics`** (impor Google/Apple Calendar).
4. **Dwibahasa ID ↔ EN:** Klik tombol bendera **ID / EN** di sudut kiri atas navbar; istilah kampus, gelar akademik, email, dan URL tetap terjaga utuh berkat cache terjemahan ber-hash `SHA-256`.
5. **Halaman `404` Pintar (uji typo URL):** Buka alamat yang sengaja salah ketik seperti **`/admim`** atau **`/kalender`** — sistem otomatis menyarankan rute terdekat (`/admin` / `/kalender-akademik`) lengkap dengan pencarian global.
6. **Sinkronisasi Berita ↔ PKM & Panel Admin (`/admin`):** Buka `/artikel` dan `/penelitian` untuk melihat hasil sinkronisasi otomatis kategori *Pengabdian*, lalu masuk ke **`/admin`** menggunakan **Akun Demo Master**:
   - **ID / Email:** `masteruj@jayabaya.ac.id` *(huruf kecil semua, tanpa spasi)*
   - **Password:** `masteruj2026` *(huruf kecil semua, tanpa spasi)*
   *(Dilindungi CAPTCHA sekali pakai, honeypot, dan 3 tingkat hak akses: `master`, `admin`, `viewer`.)*

---

## Keterbatasan Saat Ini & Peta Jalan Pengembangan

Sebagai bentuk kejujuran rekayasa (dipindahkan dari slide presentasi agar dokumentasi teknis tetap lengkap dan transparan):

| Area | Kondisi Saat Ini (Purwarupa Lomba) | Peta Jalan Pengembangan Selanjutnya |
| --- | --- | --- |
| **Status & Integrasi Kampus** | Website Dummy; menu **SIAKAD, LMS, E-Library, dan PMB** berupa tautan eksternal ke portal kampus terkait. | Integrasi resmi berbasis **SSO kampus** dan API akademik apabila diadopsi institusi. |
| **Data & Pengujian Skala** | Konten memakai data contoh simulasi; 58/58 pengujian berupa unit test logika murni (belum *load test* trafik massal). | Menjalankan ***load testing*** (`k6`/Artillery) dan *end-to-end test* penuh sebelum rilis produksi skala besar. |
| **Penyimpanan Media & Limit** | Foto unggahan disimpan di PostgreSQL (`uploaded_media` Base64); *nonce* CAPTCHA & *rate limiter* disimpan di RAM per instance. | Migrasi unggahan media ke **object storage (S3 / Cloudflare R2)** serta *rate limiter* dan *nonce* ke **Redis** terpusat untuk dukungan multi-server. |

---

## Screenshot & Struktur Pengumpulan

Sebanyak **19 tangkapan layar lengkap** tersimpan di **`04_Screenshot/`**:
`01_beranda_hero.png`, `02_pencarian_global_ctrl_k.png`, `03_profil_fakultas.png`, `04_prodi_sistem_informasi.png`, `05_kalender_akademik.png`, `06_artikel_dan_berita.png`, `07_galeri_kampus.png`, `08_penelitian_dan_pkm.png`, `09_program_kerja.png`, `10_direktori_dosen.png`, `11_ikatan_alumni.png`, `12_layanan_digital.png`, `13_info_beasiswa.png`, `14_kontak_dan_peta.png`, `15_portal_admin_login.png`, `16_tampilan_mobile_beranda.png`, `17_peta_google_maps_pulomas.png`, `18_ormawa.png`, dan `19_halaman_404.png`.

```text
NAMA_MAHASISWA/
├── 01_Source_Code/              # Hanya file inti web (src/, public/, scripts/, config, package*.json, .env.example, README.md)
├── 02_Database/                 # database_postgresql.sql (16 tabel aktif) & database.sql (arsip)
├── 03_Dokumentasi/              # dokumentasi.pdf (17 halaman)
├── 04_Screenshot/               # 19 file tangkapan layar terbaru
├── 05_Video_Demo/               # demo.mp4 (rekaman demo oleh peserta)
├── 06_Presentasi/               # presentasi.pdf (12 slide ringkas & visual)
├── 08_Struktur_Folder_dan_File/ # Panduan struktur folder/file & cheat-sheet edit cepat
├── 09_Naskah_Presentasi_Juri/   # Naskah video demo & kalimat presentasi juri
└── README.md                    # File panduan utama ini
```

---

## Pengembang

**Qais Alfatih** — `mandonlolpea@gmail.com`  
Lomba Web Design · Fakultas Ilmu Komputer — Universitas Jayabaya (2026/2027)
