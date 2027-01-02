-- ============================================================================
-- Website Dummy Fakultas Ilmu Komputer Universitas Jayabaya
-- Arsip Referensi Skema Awal MySQL 8.0+ / MariaDB 10.4+ (11 tabel inti)
-- Catatan: Database aktif aplikasi adalah PostgreSQL (database_postgresql.sql, 16 tabel)
-- Seluruh data adalah contoh/dummy untuk keperluan lomba & pembelajaran
-- ============================================================================

SET NAMES utf8mb4;
SET time_zone = '+07:00';
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS `fasilkom_jayabaya`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE `fasilkom_jayabaya`;

DROP TABLE IF EXISTS `admin_activity_logs`;
DROP TABLE IF EXISTS `faculty_settings`;
DROP TABLE IF EXISTS `articles`;
DROP TABLE IF EXISTS `announcements`;
DROP TABLE IF EXISTS `academic_calendar_events`;
DROP TABLE IF EXISTS `work_programs`;
DROP TABLE IF EXISTS `meeting_agendas`;
DROP TABLE IF EXISTS `lecturers`;
DROP TABLE IF EXISTS `alumni_stories`;
DROP TABLE IF EXISTS `scholarships`;
DROP TABLE IF EXISTS `users`;

CREATE TABLE `users` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `uid` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `display_name` VARCHAR(191) NOT NULL,
  `photo_url` VARCHAR(512) NULL,
  `password_hash` VARCHAR(255) NULL,
  `role` ENUM('admin','viewer') NOT NULL DEFAULT 'viewer',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_uid` (`uid`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `articles` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `external_id` VARCHAR(120) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `judul` VARCHAR(255) NOT NULL,
  `kategori` VARCHAR(64) NOT NULL,
  `isi` MEDIUMTEXT NOT NULL,
  `foto` VARCHAR(512) NOT NULL,
  `caption` VARCHAR(320) NULL,
  `penulis` VARCHAR(160) NOT NULL,
  `status` ENUM('terbit','draf') NOT NULL DEFAULT 'terbit',
  `tanggal` VARCHAR(20) NOT NULL,
  `updated_by_user_id` INT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_articles_external_id` (`external_id`),
  UNIQUE KEY `uq_articles_slug` (`slug`),
  KEY `idx_articles_status_tanggal` (`status`, `tanggal`),
  CONSTRAINT `fk_articles_updated_by` FOREIGN KEY (`updated_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `announcements` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `external_id` VARCHAR(120) NOT NULL,
  `label` VARCHAR(100) NOT NULL,
  `judul` VARCHAR(255) NOT NULL,
  `tanggal` VARCHAR(80) NOT NULL,
  `ringkas` TEXT NOT NULL,
  `target_slug` VARCHAR(191) NULL,
  `target_view` VARCHAR(64) NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_announcements_external_id` (`external_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `academic_calendar_events` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `external_id` VARCHAR(120) NOT NULL,
  `bagian` VARCHAR(120) NOT NULL,
  `kegiatan` VARCHAR(255) NOT NULL,
  `periode` VARCHAR(160) NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_calendar_external_id` (`external_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `work_programs` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `external_id` VARCHAR(120) NOT NULL,
  `judul` VARCHAR(255) NOT NULL,
  `bidang` VARCHAR(100) NOT NULL,
  `tanggal` VARCHAR(100) NOT NULL,
  `status` VARCHAR(40) NOT NULL,
  `foto` VARCHAR(512) NOT NULL,
  `ringkasan` TEXT NOT NULL,
  `penanggung_jawab` VARCHAR(191) NOT NULL,
  `target_peserta` VARCHAR(191) NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_proker_external_id` (`external_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `meeting_agendas` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `external_id` VARCHAR(120) NOT NULL,
  `hari` VARCHAR(20) NOT NULL,
  `bulan` VARCHAR(30) NOT NULL,
  `tahun` VARCHAR(10) NOT NULL,
  `judul` VARCHAR(255) NOT NULL,
  `waktu` VARCHAR(80) NOT NULL,
  `tempat` VARCHAR(191) NOT NULL,
  `pemimpin` VARCHAR(191) NOT NULL,
  `ringkas` TEXT NOT NULL,
  `status` VARCHAR(40) NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_meeting_external_id` (`external_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lecturers` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `external_id` VARCHAR(120) NOT NULL,
  `nama` VARCHAR(191) NOT NULL,
  `nidn` VARCHAR(40) NOT NULL,
  `jabatan` VARCHAR(191) NOT NULL,
  `prodi` VARCHAR(100) NOT NULL DEFAULT 'Sistem Informasi',
  `konsentrasi` VARCHAR(120) NOT NULL,
  `keahlian` JSON NOT NULL,
  `pendidikan` VARCHAR(220) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `foto` VARCHAR(512) NOT NULL,
  `riset_fokus` TEXT NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_lecturers_external_id` (`external_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `alumni_stories` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `external_id` VARCHAR(120) NOT NULL,
  `nama` VARCHAR(191) NOT NULL,
  `angkatan` INT NULL,
  `prodi` VARCHAR(100) NOT NULL DEFAULT 'Sistem Informasi',
  `konsentrasi` VARCHAR(120) NOT NULL DEFAULT '',
  `peran` VARCHAR(191) NOT NULL,
  `perusahaan` VARCHAR(191) NOT NULL,
  `kutipan` TEXT NOT NULL,
  `capaian` TEXT NOT NULL,
  `foto` VARCHAR(512) NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_alumni_external_id` (`external_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `scholarships` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `external_id` VARCHAR(120) NOT NULL,
  `nama` VARCHAR(220) NOT NULL,
  `penyelenggara` VARCHAR(220) NOT NULL,
  `kategori` VARCHAR(64) NOT NULL,
  `ringkas` TEXT NOT NULL,
  `manfaat` JSON NOT NULL,
  `syarat_utama` JSON NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_scholarships_external_id` (`external_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `faculty_settings` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `setting_key` VARCHAR(100) NOT NULL,
  `payload` JSON NOT NULL,
  `updated_by_user_id` INT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_faculty_settings_key` (`setting_key`),
  CONSTRAINT `fk_settings_updated_by` FOREIGN KEY (`updated_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `admin_activity_logs` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `actor_user_id` INT NULL,
  `actor_email` VARCHAR(191) NOT NULL,
  `action` VARCHAR(64) NOT NULL,
  `module` VARCHAR(120) NOT NULL,
  `target_label` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_logs_created_at` (`created_at`),
  CONSTRAINT `fk_logs_actor_user` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================== DATA AWAL PORTAL ==========================
INSERT INTO `users` (`uid`, `email`, `display_name`, `photo_url`, `role`) VALUES
  ('pending-bootstrap:mandonlolpea@gmail.com', 'mandonlolpea@gmail.com', 'Administrator Utama FIK', NULL, 'admin');

INSERT INTO `faculty_settings` (`setting_key`, `payload`) VALUES
  ('portal_main', '{"highlights":[{"angka":"1","label":"Program Studi","keterangan":"S1 Sistem Informasi (S.Kom.) terakreditasi resmi nasional.","target":"sistem-informasi"},{"angka":"26","label":"Dosen & Tendik","keterangan":"Tenaga pendidik akademisi, praktisi industri, dan staf akademik.","target":"dosen"},{"angka":"144","label":"Total SKS","keterangan":"Kurikulum OBE 8 semester terintegrasi praktik lab & magang.","target":"sistem-informasi"}],"profile":{"namaResmi":"Fakultas Ilmu Komputer (FASILKOM)","singkatan":"FIK Unjaya","universitas":"Universitas Jayabaya","kampus":"Kampus Pulomas · Jl. Pulomas Selatan Kav. 23, Jakarta Timur 13210","akreditasiInstitusi":"Akreditasi Unggul (BAN-PT)","skInstitusi":"SK No. 2429/SK/BAN-PT/Ak/PT/VII/2025","tanggalBerdiriUnjaya":"5 Oktober 1958","pendiri":"Prof. Dr. H. Moeslim Taher, S.H. & Ny. Prof. Yuyun Moeslim Taher"},"visi":"Menjadi Fakultas Ilmu Komputer yang unggul dalam pengembangan sistem informasi enterprise, analitika data bisnis, dan tata kelola teknologi informasi yang berdaya saing global serta berintegritas pada tahun 2030.","misi":["Menyelenggarakan pendidikan Program Studi S1 Sistem Informasi berbasis Outcome-Based Education yang memadukan teknologi komputasi dan manajemen bisnis.","Mengembangkan riset terapan di bidang analitika data, kecerdasan bisnis, sistem enterprise, dan audit teknologi informasi yang berdampak nyata bagi industri dan sektor publik.","Membangun ekosistem kemahasiswaan yang aktif melalui inkubator inovasi produk digital, kompetisi nasional, serta sertifikasi kompetensi profesi.","Memperluas jejaring kemitraan strategis dengan perusahaan teknologi, perbankan digital, dan institusi pemerintah nasional maupun internasional."],"goals":["Menghasilkan lulusan S1 Sistem Informasi bergelar Sarjana Komputer (S.Kom.) yang menguasai integrasi teknologi informasi, analitika data, dan strategi bisnis.","Mewujudkan tata kelola akademik terdigitalisasi, riset terapan bereputasi, serta kemitraan industri dan sertifikasi profesi yang relevan."],"academicCalendarMeta":{"judul":"Kalender Akademik Semester Genap TA. 2026/2027","subtitle":"Universitas Jayabaya","intro":"Berikut jadwal pelaksanaan kegiatan akademik Semester Genap Tahun Akademik 2026/2027.","penetapan":"Ditetapkan di Jakarta, 26 November 2026.","catatanPenutup":"Seluruh mahasiswa, dosen, dan tenaga kependidikan Universitas Jayabaya diharapkan dapat memperhatikan dan menyesuaikan pelaksanaan kegiatan akademik berdasarkan jadwal tersebut.","semesterAntara":{"periode":"5 Juli – 31 Agustus 2027","rincian":["Semester Pendek (SP) dan Remedial.","Ujian Skripsi, Tesis, dan Disertasi.","Penyerahan Arsip Nilai ke Biro Administrasi Akademik (BAA).","Monitoring dan Evaluasi Data Akademik."]}},"contactInfo":{"email":"fasilkom@jayabaya.ac.id","telepon":"(021) 4700-1234","jamLayanan":"Senin – Jumat · 08.00 – 16.00 WIB","alamat":"Jl. Pulomas Selatan Kav. 23, Jakarta Timur 13210"}}');

INSERT INTO `articles` (`external_id`, `slug`, `judul`, `kategori`, `isi`, `foto`, `caption`, `penulis`, `status`, `tanggal`) VALUES
  ('art-1', 'tim-mahasiswa-fik-unjaya-juara-nasional-hackathon-ai-2026', 'Tim Mahasiswa FIK Unjaya Meraih Juara I Hackathon Inovasi Digital Nasional 2026', 'Prestasi', 'Tim mahasiswa Program Studi S1 Sistem Informasi Fakultas Ilmu Komputer Universitas Jayabaya berhasil meraih posisi pertama pada ajang Hackathon Inovasi Teknologi Nasional 2026 setelah menyisihkan 140 tim dari berbagai perguruan tinggi di Indonesia.\n\nMelalui platform bertajuk Agri-Sync, tim merancang sistem informasi pemantauan distribusi hasil panen dan deteksi dini kondisi lahan yang mudah diakses kelompok tani melalui dasbor terpadu di perangkat berdaya rendah.\n\nPembimbing tim menyampaikan bahwa keunggulan karya mahasiswa Sistem Informasi terletak pada ketepatan memahami alur kerja pengguna di lapangan sehingga solusi teknologi dapat langsung dipakai mitra agroteknologi.', '/images/mahasiswa-fik-unjaya.jpg', 'Fig. 1 — Tim mahasiswa Program Studi S1 Sistem Informasi Fakultas Ilmu Komputer Universitas Jayabaya.', 'Humas Fakultas Ilmu Komputer', 'terbit', '2026-11-03'),
  ('art-2', 'peresmian-laboratorium-riset-ai-dan-komputasi-awan-terpadu', 'Peresmian Laboratorium Analitika Data, Sistem Enterprise, dan Komputasi Awan', 'Kegiatan', 'Fakultas Ilmu Komputer Universitas Jayabaya meresmikan fasilitas Laboratorium Analitika Data dan Sistem Enterprise yang dilengkapi 36 stasiun kerja komputasi serta klaster simulasi ERP untuk keperluan praktikum dan tugas akhir mahasiswa.\n\nKehadiran laboratorium ini memungkinkan mahasiswa S1 Sistem Informasi mengerjakan eksperimen business intelligence, manajemen basis data terdistribusi, serta simulasi tata kelola layanan TI berskala industri.\n\nSelain mendukung perkuliahan reguler, laboratorium dibuka sebagai ruang kolaborasi terbuka bagi kelompok studi mahasiswa, asisten praktikum, dan dosen peneliti setiap hari kerja pukul 08.00 hingga 19.00 WIB.', '/images/lab-software-fik.jpg', 'Fig. 2 — Mahasiswa S1 Sistem Informasi melaksanakan praktikum perangkat lunak dan pemodelan sistem di Lab Software Ilmu Komputer Jayabaya.', 'Sekretariat Dekanat', 'terbit', '2026-10-28'),
  ('art-3', 'pemutakhiran-kurikulum-obe-berbasis-cloud-dan-keamanan-siber', 'Pemutakhiran Kurikulum OBE S1 Sistem Informasi dengan Jalur Sertifikasi Industri', 'Akademik', 'Mulai semester genap tahun akademik berjalan, Program Studi S1 Sistem Informasi menerapkan struktur kurikulum Outcome-Based Education (OBE) yang mengintegrasikan modul analitika data, ERP enterprise, dan audit tata kelola TI ke dalam mata kuliah wajib.\n\nMahasiswa semester lima ke atas kini dapat memilih jalur konversi 20 SKS melalui program magang industri terstruktur, proyek sistem informasi perusahaan, atau riset kolaboratif dosen bersama mitra teknologi.\n\nEvaluasi kurikulum dilakukan bersama dewan penasihat industri dari sektor perbankan digital, logistik, dan perusahaan konsultan ERP agar kompetensi lulusan selaras dengan kebutuhan karier modern.', '/images/gedung-kampus-pulomas.png', 'Fig. 3 — Gedung perkuliahan Kampus Pulomas Universitas Jayabaya tempat penyelenggaraan kurikulum OBE Program Studi S1 Sistem Informasi.', 'Wakil Dekan Bidang Akademik', 'terbit', '2026-10-20'),
  ('art-5', 'kuliah-tamu-arsitektur-microservices-dan-keandalan-sistem-perbankan', 'Kuliah Tamu Transformasi Digital & Arsitektur Sistem Perbankan Modern', 'Kegiatan', 'Lebih dari 220 mahasiswa S1 Sistem Informasi mengikuti kuliah tamu praktisi industri bertema perancangan arsitektur sistem enterprise dan tata kelola transaksi perbankan digital di Auditorium Universitas Jayabaya, Jakarta Timur.\n\nNarasumber membedah studi kasus nyata mengenai integrasi antar-layanan, perancangan basis data audit, serta peran Systems Analyst dan Product Manager dalam memastikan layanan finansial tetap andal dan sesuai regulasi.\n\nKegiatan ditutup dengan sesi peninjauan portofolio proyek mahasiswa serta pembukaan jalur seleksi program magang analis sistem dan data untuk semester mendatang.', '/images/ldkm-2026-fik.jpg', 'Fig. 5 — Dokumentasi kegiatan kepemimpinan dan pengembangan kapasitas mahasiswa Fakultas Ilmu Komputer Universitas Jayabaya.', 'Himpunan Mahasiswa Sistem Informasi', 'terbit', '2026-09-30'),
  ('art-7', 'seminar-literasi-keamanan-data-dan-etika-kecerdasan-buatan', 'Seminar Literasi Keamanan Data & Etika Kecerdasan Buatan bagi Mahasiswa Baru', 'Akademik', 'Fakultas Ilmu Komputer Universitas Jayabaya menggelar seminar literasi keamanan informasi dan pemanfaatan kecerdasan buatan yang bertanggung jawab bagi mahasiswa S1 Sistem Informasi di Kampus Pulomas.\n\nMateri pembekalan membahas prinsip perlindungan data pribadi, pengendalian akses pada aplikasi organisasi, serta pemanfaatan analitika data secara etis di lingkungan akademik maupun industri.\n\nMelalui kegiatan ini, mahasiswa dibiasakan membangun solusi digital yang tidak hanya cepat secara fungsional, tetapi juga patuh pada standar privasi dan tata kelola TI modern.', '/images/mahasiswa-fik-unjaya.jpg', 'Fig. 6 — Mahasiswa baru Fakultas Ilmu Komputer mengikuti pembekalan literasi keamanan data dan etika teknologi.', 'Program Studi S1 Sistem Informasi', 'terbit', '2026-09-22'),
  ('art-8', 'pelatihan-manajemen-proyek-agile-dan-desain-uiux-kampus-pulomas', 'Pelatihan Manajemen Proyek Agile & Purwarupa UI/UX Bersama Mitra Industri', 'Kegiatan', 'Studio Desain Interaksi dan Rekayasa Produk Fakultas Ilmu Komputer menyelenggarakan lokakarya intensif manajemen proyek Agile dan perancangan antarmuka berbasis kebutuhan pengguna selama dua hari penuh.\n\nPeserta dibagi dalam kelompok lintas angkatan untuk memetakan alur proses bisnis menggunakan diagram BPMN, membuat wireframe interaktif di Figma, lalu mempresentasikan hasil uji keterpakaian di hadapan mentor praktisi.\n\nProgram pelatihan serupa dijadwalkan berlangsung rutin setiap semester sebagai jembatan persiapan magang dan proyek capstone mahasiswa.', '/images/lab-software-fik.jpg', 'Fig. 7 — Kolaborasi mahasiswa di Lab Software Ilmu Komputer dalam menyusun alur sistem enterprise dan rancangan antarmuka.', 'Studio Desain Interaksi FIK', 'terbit', '2026-09-18'),
  ('art-6', 'draf-panduan-penulisan-skripsi-dan-proyek-capstone-2027', 'Pembaruan Pedoman Penulisan Tugas Akhir dan Proyek Capstone Sistem Informasi', 'Akademik', 'Dokumen pedoman tugas akhir edisi terbaru tengah disiapkan untuk memberikan opsi jalur Proyek Capstone Industri sebagai alternatif skripsi konvensional bagi mahasiswa semester tujuh.\n\nDalam draf pedoman ini, mahasiswa dapat membangun sistem informasi utuh bagi mitra UMKM atau institusi disertai dokumentasi BPMN, uji keterpakaian pengguna, dan evaluasi dampak bisnis yang terukur.\n\nPedoman final akan segera diterbitkan setelah mendapat pengesahan rapat senat akademik fakultas bulan depan.', '/images/gedung-perpustakaan-jayabaya.jpg', 'Fig. 8 — Gedung perpustakaan dan layanan akademik Universitas Jayabaya sebagai pusat referensi tugas akhir mahasiswa.', 'Komisi Tugas Akhir', 'draf', '2026-09-15');

INSERT INTO `announcements` (`external_id`, `label`, `judul`, `tanggal`, `ringkas`, `target_slug`, `target_view`, `sort_order`) VALUES
  ('ann-kal', 'Kalender Akademik', 'Jadwal Semester Genap TA. 2026/2027 Universitas Jayabaya', '26 November 2026', 'Pengisian KRS & pembayaran 15 Feb–9 Apr 2027, perkuliahan mulai 1 Maret 2027.', NULL, 'kalender-akademik', 1),
  ('ann-1', 'Penerimaan Mahasiswa Baru', 'PMB Gelombang I S1 Sistem Informasi TA 2026/2027 Dibuka', '20 November 2026', 'Beasiswa prestasi akademik & portofolio digital hingga 50% UKT.', NULL, 'beasiswa', 2),
  ('ann-2', 'Prestasi Nasional', 'Tim FIK Unjaya Meraih Juara I Hackathon Agritech Nasional', '3 November 2026', 'Purwarupa Agri-Sync lolos seleksi nasional dari 140 tim.', 'tim-mahasiswa-fik-unjaya-juara-nasional-hackathon-ai-2026', NULL, 3),
  ('ann-3', 'Kurikulum', 'Pemutakhiran Kurikulum OBE S1 Sistem Informasi Berbasis Industri', '20 Oktober 2026', 'Integrasi analitika data, ERP enterprise, dan audit tata kelola TI.', 'pemutakhiran-kurikulum-obe-berbasis-cloud-dan-keamanan-siber', NULL, 4);

INSERT INTO `academic_calendar_events` (`external_id`, `bagian`, `kegiatan`, `periode`, `sort_order`) VALUES
  ('pra-1', 'A. Pra Semester', 'Pengisian Kartu Rencana Studi (KRS)', '15 Februari – 9 April 2027', 1),
  ('pra-2', 'A. Pra Semester', 'Pembayaran Biaya Pendidikan', '15 Februari – 9 April 2027', 2),
  ('keg-1', 'B. Kegiatan Akademik', 'Perkuliahan Semester Genap', '1 Maret – 18 Juni 2027', 3),
  ('keg-2', 'B. Kegiatan Akademik', 'Ujian Tengah Semester (UTS)', '26 – 30 April 2027', 4),
  ('keg-3', 'B. Kegiatan Akademik', 'Minggu Tenang', '21 – 25 Juni 2027', 5),
  ('keg-4', 'B. Kegiatan Akademik', 'Ujian Akhir Semester (UAS)', '28 Juni – 2 Juli 2027', 6),
  ('keg-5', 'B. Kegiatan Akademik', 'Semester Antara', '5 Juli – 31 Agustus 2027', 7),
  ('lap-1', 'D. Batas Akhir Pelaporan Akademik', 'Laporan Yudisium', '27 Agustus 2027', 8),
  ('lap-2', 'D. Batas Akhir Pelaporan Akademik', 'Pelaporan Neo Feeder', '31 Agustus 2027', 9),
  ('lib-1', 'E. Hari Libur dan Cuti Bersama', 'Hari Suci Nyepi Tahun Baru Saka 1949', '8 Maret 2027', 10),
  ('lib-2', 'E. Hari Libur dan Cuti Bersama', 'Cuti Bersama Idul Fitri', '9, 12, dan 15 Maret 2027', 11),
  ('lib-3', 'E. Hari Libur dan Cuti Bersama', 'Hari Raya Idul Fitri 1448 H', '10 – 11 Maret 2027', 12),
  ('lib-4', 'E. Hari Libur dan Cuti Bersama', 'Cuti Bersama Wafat Yesus Kristus', '25 Maret 2027', 13),
  ('lib-5', 'E. Hari Libur dan Cuti Bersama', 'Wafat Yesus Kristus', '26 Maret 2027', 14),
  ('lib-6', 'E. Hari Libur dan Cuti Bersama', 'Hari Buruh Internasional', '1 Mei 2027', 15),
  ('lib-7', 'E. Hari Libur dan Cuti Bersama', 'Kenaikan Yesus Kristus', '6 Mei 2027', 16),
  ('lib-8', 'E. Hari Libur dan Cuti Bersama', 'Hari Raya Idul Adha 1448 H', '17 Mei 2027', 17),
  ('lib-9', 'E. Hari Libur dan Cuti Bersama', 'Cuti Bersama Idul Adha', '18 Mei 2027', 18),
  ('lib-10', 'E. Hari Libur dan Cuti Bersama', 'Cuti Bersama Hari Raya Waisak', '19 Mei 2027', 19),
  ('lib-11', 'E. Hari Libur dan Cuti Bersama', 'Hari Raya Waisak 2571 BE', '20 Mei 2027', 20),
  ('lib-12', 'E. Hari Libur dan Cuti Bersama', 'Hari Lahir Pancasila', '1 Juni 2027', 21),
  ('lib-13', 'E. Hari Libur dan Cuti Bersama', 'Tahun Baru Islam 1449 H', '6 Juni 2027', 22),
  ('lib-14', 'E. Hari Libur dan Cuti Bersama', 'Maulid Nabi Muhammad SAW', '15 Agustus 2027', 23),
  ('lib-15', 'E. Hari Libur dan Cuti Bersama', 'Proklamasi Kemerdekaan Republik Indonesia', '17 Agustus 2027', 24);

INSERT INTO `work_programs` (`external_id`, `judul`, `bidang`, `tanggal`, `status`, `foto`, `ringkasan`, `penanggung_jawab`, `target_peserta`) VALUES
  ('pk-1', 'Jayabaya Tech Day & Pameran Sistem Informasi', 'Akademik', '5 Desember 2026', 'Direncanakan', '/images/mahasiswa-fik-unjaya.jpg', 'Pameran tahunan 40+ produk sistem informasi, dasbor analitika bisnis, dan purwarupa UI/UX karya mahasiswa di hadapan mitra industri.', 'Ketua Program Studi S1 Sistem Informasi & Himpunan Mahasiswa', 'Mahasiswa FIK, Siswa SMA/SMK Mitra, Rekruter Teknologi'),
  ('pk-2', 'Bootcamp Audit TI & Keamanan Sistem Informasi', 'Kemahasiswaan', '12 November 2026', 'Berjalan', '/images/lab-software-fik.jpg', 'Pelatihan intensif tata kelola risiko sistem, pengujian keamanan web, dan praktik audit kepatuhan TI selama enam pekan.', 'Laboratorium Tata Kelola TI & Cyber Defense Club', '60 Mahasiswa Terpilih Lintas Angkatan'),
  ('pk-3', 'Klinik Riset Data Bisnis & Publikasi SINTA', 'Penelitian', '21 September 2026', 'Terlaksana', '/images/gedung-kampus-pulomas.png', 'Pendampingan penulisan artikel ilmiah terindeks SINTA dan konferensi internasional dari hasil riset sistem informasi dan analitika data.', 'Unit Penelitian & Pengabdian Masyarakat FIK', 'Dosen Pembimbing & 45 Mahasiswa Peneliti'),
  ('pk-4', 'Program Sertifikasi Business Intelligence & ERP', 'Akademik', '18 Desember 2026', 'Direncanakan', '/images/lab-software-fik.jpg', 'Persiapan ujian sertifikasi analitika data SQL/Power BI dan implementasi sistem ERP bagi mahasiswa tingkat akhir S1 Sistem Informasi.', 'Ketua Program Studi S1 Sistem Informasi', '80 Mahasiswa Semester 6 & 7'),
  ('pk-5', 'Desa Digital & Sistem Pembukuan UMKM Jakarta Timur', 'Pengabdian', '14 November 2026', 'Berjalan', '/images/gedung-akademik-jayabaya.jpg', 'Pendampingan digitalisasi inventori, pencatatan keuangan, dan sistem kasir berbasis web bagi 25 pelaku UMKM binaan.', 'Unit Pengabdian Masyarakat & Prodi S1 Sistem Informasi', '25 Pelaku UMKM & 30 Mahasiswa Relawan'),
  ('pk-6', 'Latihan Dasar Kepemimpinan Mahasiswa (LDKM) FIK 2026', 'Kemahasiswaan', '10 Agustus 2026', 'Terlaksana', '/images/ldkm-2026-fik.jpg', 'Pembinaan karakter kepemimpinan, kerja tim organisasi kemahasiswaan, dan kesiapan berkontribusi bagi mahasiswa Fakultas Ilmu Komputer.', 'Senat Mahasiswa & IMSII FIK Universitas Jayabaya', '75 Mahasiswa Baru & Pengurus Organisasi FIK'),
  ('pk-7', 'Workshop Desain Produk Digital & Usability Testing', 'Akademik', '22 Januari 2027', 'Direncanakan', '/images/mahasiswa-fik-unjaya.jpg', 'Lokakarya dua hari perancangan purwarupa Figma, pemetaan perjalanan pengguna, dan pengujian keterpakaian bersama praktisi produk digital.', 'Studio Desain Interaksi & Prodi S1 Sistem Informasi', '50 Mahasiswa Semester 3 & 5'),
  ('pk-8', 'Forum Kemitraan Industri & Career Fair TI', 'Kemahasiswaan', '18 Februari 2027', 'Direncanakan', '/images/gedung-rektorat-jayabaya.jpg', 'Pertemuan mitra industri teknologi, sesi rekrutmen magang bersertifikat, dan ulasan CV bagi mahasiswa tingkat akhir serta alumni muda.', 'Bagian Kemahasiswaan & IKA FIK Unjaya', '120 Mahasiswa Akhir, Alumni & 15 Mitra Perusahaan'),
  ('pk-9', 'Hibah Riset Kolaboratif Dosen & Mahasiswa', 'Penelitian', '10 Maret 2027', 'Berjalan', '/images/gedung-perpustakaan-jayabaya.jpg', 'Pendanaan internal riset terapan bidang analitika data bisnis, tata kelola TI, dan transformasi digital layanan publik berbasis luaran jurnal.', 'Unit Penelitian & Publikasi Ilmiah FIK', '10 Tim Kolaborasi Dosen & Mahasiswa'),
  ('pk-10', 'Pelatihan Literasi Keamanan Siber untuk Sekolah Mitra', 'Pengabdian', '15 April 2027', 'Direncanakan', '/images/gedung-kampus-pulomas.png', 'Edukasi keamanan akun, privasi data pribadi, dan pencegahan rekayasa sosial bagi guru serta siswa SMA/SMK di sekitar Jakarta Timur.', 'Unit Pengabdian Masyarakat & SEMA FIK', '150 Siswa & Guru Sekolah Mitra Jakarta Timur');

INSERT INTO `meeting_agendas` (`external_id`, `hari`, `bulan`, `tahun`, `judul`, `waktu`, `tempat`, `pemimpin`, `ringkas`, `status`) VALUES
  ('ag-1', '10', 'Nov', '2026', 'Rapat Koordinasi Pimpinan Fakultas & Prodi S1 Sistem Informasi', '09.00 WIB', 'Ruang Rapat Dekanat Lt. 2', 'Dr. Ir. Hendra Wijaya, M.Kom.', 'Penyelarasan jadwal praktikum ERP & analitika data semester genap serta alokasi anggaran riset mahasiswa.', 'Direncanakan'),
  ('ag-2', '02', 'Okt', '2026', 'Rapat Finalisasi Borang Akreditasi & Penjaminan Mutu Internal', '10.00 WIB', 'Ruang Rapat Dekanat Lt. 2', 'Tim Gugus Penjaminan Mutu FIK', 'Verifikasi dokumen LED Prodi Sistem Informasi, capaian pembelajaran lulusan (CPL), serta bukti tracer study alumni.', 'Terlaksana');

INSERT INTO `lecturers` (`external_id`, `nama`, `nidn`, `jabatan`, `prodi`, `konsentrasi`, `keahlian`, `pendidikan`, `email`, `foto`, `riset_fokus`) VALUES
  ('dsn-1', 'Dr. Ir. Hendra Wijaya, M.Kom.', '0314087402', 'Dekan Fakultas & Lektor Kepala', 'Sistem Informasi', 'Analitika Data & BI', '["Kecerdasan Bisnis","Analitika Data","Arsitektur Sistem Informasi"]', 'S3 Ilmu Komputer — Universitas Indonesia', 'hendra.wijaya@jayabaya.ac.id', '', 'Pengambilan keputusan berbasis data dan sistem cerdas untuk sektor publik.'),
  ('dsn-2', 'Dr. Ratna Sari Dewi, M.T.', '0321058104', 'Wakil Dekan Bidang Akademik', 'Sistem Informasi', 'Enterprise & Tata Kelola TI', '["Tata Kelola TI (COBIT)","Enterprise Architecture","Audit Sistem"]', 'S3 Teknik Elektro & Informatika — ITB', 'ratna.dewi@jayabaya.ac.id', '', 'Kematangan tata kelola TI dan mitigasi risiko digital pada perbankan.'),
  ('dsn-3', 'Dina Maharani, S.Kom., M.MSI.', '0318028903', 'Ketua Program Studi S1 Sistem Informasi', 'Sistem Informasi', 'Produk Digital & UI/UX', '["UI/UX Engineering","Analisis & Perancangan Sistem","Manajemen Produk"]', 'S2 Manajemen Sistem Informasi — Universitas Gunadarma', 'dina.maharani@jayabaya.ac.id', '', 'Evaluasi keterpakaian aplikasi layanan publik dan desain interaksi inklusif.'),
  ('dsn-4', 'Fajar Nugroho, S.Kom., M.Cs.', '0309118601', 'Kepala Laboratorium Sistem Enterprise & Data', 'Sistem Informasi', 'Enterprise & Tata Kelola TI', '["Sistem Enterprise (ERP)","Basis Data Terdistribusi","Integrasi Cloud"]', 'S2 Ilmu Komputer — Universitas Gadjah Mada', 'fajar.nugroho@jayabaya.ac.id', '', 'Implementasi sistem informasi terpadu dan otomasi proses bisnis UMKM.'),
  ('dsn-5', 'Rina Puspita Sari, S.Kom., M.Kom.', '0315048802', 'Dosen Tetap & Sekretaris Program Studi', 'Sistem Informasi', 'Analitika Data & BI', '["Data Warehousing","Statistika Bisnis","Visualisasi Data"]', 'S2 Ilmu Komputer — Universitas Indonesia', 'rina.puspita@jayabaya.ac.id', '', 'Pemodelan data warehouse untuk pelaporan kinerja operasional pendidikan.'),
  ('dsn-6', 'Budi Santoso, S.T., M.T.I.', '0322078301', 'Dosen Tetap & Gugus Penjaminan Mutu', 'Sistem Informasi', 'Enterprise & Tata Kelola TI', '["Manajemen Risiko TI","ISO 27001","Keamanan Informasi"]', 'S2 Teknologi Informasi — Universitas Indonesia', 'budi.santoso@jayabaya.ac.id', '', 'Evaluasi kepatuhan keamanan aplikasi web dan kontrol akses institusi.'),
  ('dsn-7', 'Siti Nurhaliza, S.Kom., M.M.S.I.', '0308129001', 'Dosen Tetap & Koordinator Magang Industri', 'Sistem Informasi', 'Produk Digital & UI/UX', '["Riset Pengguna","Desain Interaksi","Manajemen Proyek Agile"]', 'S2 Manajemen Sistem Informasi — Universitas Gunadarma', 'siti.nurhaliza@jayabaya.ac.id', '', 'Penerapan metode design thinking pada layanan digital mahasiswa dan UMKM.'),
  ('dsn-8', 'Andi Saputra, S.Kom., M.Kom.', '0319038703', 'Dosen Tetap Sistem Informasi', 'Sistem Informasi', 'Analitika Data & BI', '["Machine Learning Terapan","Pemrosesan Data","Python Analitik"]', 'S2 Ilmu Komputer — IPB University', 'andi.saputra@jayabaya.ac.id', '', 'Prediksi perilaku pelanggan dan segmentasi pasar berbasis data transaksi.'),
  ('dsn-9', 'Maya Anggraini, S.E., M.S.I.', '0327098504', 'Dosen Tetap & Pembina Kewirausahaan Digital', 'Sistem Informasi', 'Enterprise & Tata Kelola TI', '["Sistem Informasi Akuntansi","E-Business","Transformasi Digital"]', 'S2 Sistem Informasi — Institut Teknologi Sepuluh Nopember', 'maya.anggraini@jayabaya.ac.id', '', 'Adopsi sistem pembukuan daring dan e-commerce bagi usaha mikro lokal.'),
  ('dsn-10', 'Dimas Pratama, S.Kom., M.Cs.', '0311069102', 'Dosen Tetap & Pembina Riset Web Modern', 'Sistem Informasi', 'Produk Digital & UI/UX', '["Arsitektur Web Modern","Integrasi API","Kualitas Perangkat Lunak"]', 'S2 Ilmu Komputer — Universitas Gadjah Mada', 'dimas.pratama@jayabaya.ac.id', '', 'Pengembangan aplikasi web aksesibel berkinerja tinggi dan pengujian otomatis.');

INSERT INTO `alumni_stories` (`external_id`, `nama`, `angkatan`, `prodi`, `konsentrasi`, `peran`, `perusahaan`, `kutipan`, `capaian`, `foto`) VALUES
  ('al-1', 'Nadia Kusuma, S.Kom.', 2020, 'Sistem Informasi', '', 'Data & BI Analyst', 'PT Mitra Logistik Cerdas', 'Kuliah di Fakultas Ilmu Komputer Universitas Jayabaya membentuk pola pikir analitis saya. Kurikulum dan dosen yang kompeten sangat membantu saat mulai bekerja di industri logistik.', '', ''),
  ('al-2', 'Bagas Adriansyah, S.Kom.', 2021, 'Sistem Informasi', '', 'Product Designer', 'Karya Awan Indonesia', 'Pengalaman belajar di Kampus Pulomas sangat berkesan. Selain materi di kelas, kegiatan proyek kelompok melatih saya merancang aplikasi yang benar-benar dibutuhkan pengguna.', '', ''),
  ('al-3', 'Tania Putri Ramadhani, S.Kom.', 2019, 'Sistem Informasi', '', 'IT Audit Specialist', 'Bank Digital Cakra Nusantara', 'Dasar tata kelola TI dan analisis sistem yang saya pelajari selama kuliah di Jayabaya menjadi bekal utama saat menangani audit dan kepatuhan sistem perbankan.', '', ''),
  ('al-4', 'Rizky Pratama Wijaya, S.Kom.', 2018, 'Sistem Informasi', '', 'ERP Consultant', 'PT Nusantara Digital Solusi', 'Praktik pemodelan proses bisnis dan basis data di laboratorium membuat saya siap terjun langsung menjadi konsultan implementasi sistem perusahaan.', '', ''),
  ('al-5', 'Aulia Rahma, S.Kom.', 2022, 'Sistem Informasi', '', 'Analytics Engineer', 'FinTech Pembayaran Nusantara', 'Kombinasi mata kuliah basis data, statistik bisnis, dan bimbingan dosen membuat saya percaya diri bergabung di tim data sejak lulus.', '', '');

INSERT INTO `scholarships` (`external_id`, `nama`, `penyelenggara`, `kategori`, `ringkas`, `manfaat`, `syarat_utama`) VALUES
  ('bea-kip', 'Beasiswa KIP-Kuliah', 'Kemendikbudristek Republik Indonesia', 'Pemerintah', 'Program bantuan biaya pendidikan penuh dari pemerintah bagi lulusan SMA/SMK sederajat yang memiliki potensi akademik baik namun memiliki keterbatasan ekonomi.', '["Pembebasan biaya kuliah (UKT/SPP) hingga lulus sesuai ketentuan program studi.","Bantuan biaya hidup bulanan yang disalurkan langsung ke rekening mahasiswa penerima."]', '["Terdaftar pada portal KIP-Kuliah Kemendikbudristek dan memilih Universitas Jayabaya.","Melampirkan bukti keterbatasan ekonomi resmi (KIP/PKH/DTKS atau SKTM sesuai ketentuan)."]'),
  ('bea-kjmu', 'Beasiswa KJMU (Kartu Jakarta Mahasiswa Unggul)', 'Pemerintah Provinsi DKI Jakarta', 'Pemprov DKI', 'Program bantuan biaya peningkatan mutu pendidikan tinggi bagi calon dan mahasiswa aktif yang berdomisili di DKI Jakarta dan memenuhi kriteria penerima manfaat.', '["Dukungan biaya penyelenggaraan pendidikan setiap semester.","Bantuan biaya penunjang kuliah bagi mahasiswa asal DKI Jakarta yang lolos verifikasi."]', '["Memiliki KTP dan Kartu Keluarga (KK) DKI Jakarta serta terdaftar dalam basis data penerima manfaat Pemprov DKI.","Lulus seleksi masuk Fakultas Ilmu Komputer Universitas Jayabaya dan menjaga indeks prestasi akademik."]'),
  ('bea-yayasan', 'Beasiswa Yayasan Pendidikan Jayabaya', 'Yayasan Universitas Jayabaya', 'Yayasan', 'Skema beasiswa dan keringanan biaya pendidikan resmi dari Yayasan Pendidikan Jayabaya untuk jalur prestasi akademik, non-akademik, maupun mahasiswa aktif berprestasi.', '["Potongan biaya pengembangan/UKT sesuai peringkat prestasi rapor, UTBK, atau kejuaraan bidang IT.","Kesempatan beasiswa lanjutan bagi mahasiswa aktif berprestasi di tingkat fakultas maupun nasional."]', '["Menyerahkan transkrip nilai rapor/IPK atau sertifikat prestasi lomba akademik/non-akademik.","Mengajukan berkas permohonan melalui Sekretariat Dekanat & Bagian Kemahasiswaan."]');

INSERT INTO `admin_activity_logs` (`actor_user_id`, `actor_email`, `action`, `module`, `target_label`) VALUES
  (1, 'mandonlolpea@gmail.com', 'INISIALISASI', 'Basis Data Portal', 'Migrasi data awal FIK Unjaya selesai');

SET FOREIGN_KEY_CHECKS = 1;
