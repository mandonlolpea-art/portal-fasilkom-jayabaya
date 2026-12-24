// # File terjemahan antarmuka dua bahasa (Indonesia & Inggris) untuk fitur alih bahasa ID / EN
export type SiteLang = 'id' | 'en';

export const UI_TRANSLATIONS: Record<
  SiteLang,
  {
    topBar: {
      dosen: string;
      alumni: string;
      pmb: string;
      kontak: string;
      viewSite: string;
    };
    nav: {
      beranda: string;
      profil: string;
      profilSejarah: string;
      tentangKampus: string;
      visiMisi: string;
      sambutanDekan: string;
      prodi: string;
      sistemInformasi: string;
      akademik: string;
      kalenderAkademik: string;
      artikelBerita: string;
      penelitian: string;
      galeri: string;
      prokerFakultas: string;
      rapatFakultas: string;
      kemahasiswaan: string;
      ormawaSenat: string;
      beasiswa: string;
      layanan: string;
      cari: string;
      cariPlaceholder: string;
      infoBadge: string;
    };
    hero: {
      eyebrow: string;
      title: string;
      description: string;
      ctaProdi: string;
      ctaSambutan: string;
      threePresets: {
        title: string;
        architecture: string;
        dataFlow: string;
        orbit: string;
        reset: string;
        hint: string;
      };
      highlights: {
        prodiTitle: string;
        prodiDesc: string;
        risetTitle: string;
        risetDesc: string;
        ormawaTitle: string;
        ormawaDesc: string;
        fasilitasTitle: string;
        fasilitasDesc: string;
      };
    };
    home: {
      aboutTag: string;
      aboutTitleHighlight: string;
      aboutTitleRest: string;
      aboutP1: string;
      aboutP2: string;
      btnProdi: string;
      btnProfil: string;
      btnLokasi: string;
      aboutCaption: string;
      deanTag: string;
      deanHeading: string;
      deanOpening: string;
      deanP1: string;
      deanP2: string;
      deanP3: string;
      deanClosing: string;
      deanQuote: string;
      portalTag: string;
      portalTitle: string;
      portalAll: string;
      articlesTag: string;
      articlesTitle: string;
      articlesAll: string;
      prokerTag: string;
      prokerTitle: string;
      prokerAll: string;
      rapatTag: string;
      rapatTitle: string;
      rapatAll: string;
      alumniTag: string;
      alumniTitle: string;
      alumniAll: string;
      contactTag: string;
      contactTitle: string;
      contactDesc: string;
      contactBtn: string;
    };
    statsLabels: Record<string, { label: string; desc: string }>;
    pages: {
      dosenEyebrow: string;
      dosenTitle: string;
      dosenDesc: string;
      dosenCountPrefix: string;
      dosenCountSuffix: string;
      alumniEyebrow: string;
      alumniTitle: string;
      alumniDesc: string;
      profilEyebrow: string;
      profilTitle: string;
      profilDesc: string;
    };
    prodi: {
      eyebrow: string;
      title: string;
      subtitle: string;
      degreeLabel: string;
      creditLabel: string;
      creditValue: string;
      accredLabel: string;
      accredValue: string;
      whatIsTag: string;
      whatIsTitle: string;
      whatIsP1: string;
      whatIsP2: string;
      compareTitle: string;
      compareAspect: string;
      compareSiCol: string;
      compareCsCol: string;
      comparisons: { aspek: string; si: string; cs: string }[];
      careerTag: string;
      careerTitle: string;
      careerSubtitle: string;
      careerListLabel: string;
      careerDutyHeading: string;
      careerToolsHeading: string;
      disclaimerTitle: string;
      disclaimerBody: string;
      careers: {
        id: string;
        bidang: string;
        peran: string;
        industri: string;
        ringkasan: string;
        tanggungJawab: string[];
        perangkat: string[];
      }[];
    };
    proker: {
      eyebrow: string;
      title: string;
      desc: string;
      statRunning: string;
      statPlanned: string;
      statDone: string;
      searchPlaceholder: string;
      searchAria: string;
      emptyText: string;
      resetBtn: string;
      pjLabel: string;
      targetLabel: string;
      detailBtn: string;
      closeAria: string;
      statusLabels: Record<'Semua' | 'Berjalan' | 'Direncanakan' | 'Terlaksana', string>;
    };
    articlesPage: {
      eyebrow: string;
      title: string;
      desc: string;
      countUnit: string;
      searchPlaceholder: string;
      searchAria: string;
      emptyText: string;
      resetBtn: string;
      readMore: string;
      readMinutes: string;
      backToList: string;
      notFoundTitle: string;
      notFoundDesc: string;
      byAuthor: string;
      relatedTitle: string;
      relatedAll: string;
      catLabels: Record<'Semua' | 'Kegiatan' | 'Prestasi' | 'Akademik' | 'Pengabdian', string>;
    };
    calendar: {
      eyebrow: string;
      docTitleTop: string;
      docTitleUniv: string;
      docTitleTerm: string;
      decreeLabel: string;
      printBtn: string;
      viewList: string;
      viewCalendar: string;
      sourceLabel: string;
      keyKrs: string;
      keyLecture: string;
      keyHolidays: string;
      holidayUnit: string;
      filterAria: string;
      tabAll: string;
      tabAcademic: string;
      tabHolidays: string;
      searchPlaceholder: string;
      emptyText: string;
      resetBtn: string;
      colActivity: string;
      colDate: string;
      colDeadline: string;
      colHolidayNote: string;
    };
    footer: {
      secretariat: string;
      quickNav: string;
      tagline: string;
      copyright: string;
      prodiNote: string;
      links: {
        beranda: string;
        profil: string;
        prodi: string;
        kalender: string;
        artikel: string;
        galeri: string;
        penelitian: string;
        proker: string;
        rapat: string;
        dosen: string;
        alumni: string;
        layanan: string;
        beasiswa: string;
        ormawa: string;
        pmb: string;
        kontak: string;
      };
    };
  }
> = {
  id: {
    topBar: {
      dosen: 'Dosen',
      alumni: 'Alumni',
      pmb: 'PMB',
      kontak: 'Kontak',
      viewSite: 'Lihat Website',
    },
    nav: {
      beranda: 'Beranda',
      profil: 'Profil',
      profilSejarah: 'Profil & Sejarah Fakultas',
      tentangKampus: 'Sekilas Tentang Kampus',
      visiMisi: 'Visi & Misi Fakultas',
      sambutanDekan: 'Sambutan Dekan',
      prodi: 'Prodi',
      sistemInformasi: 'S1 Sistem Informasi',
      akademik: 'Akademik',
      kalenderAkademik: 'Kalender Akademik',
      artikelBerita: 'Artikel & Berita',
      penelitian: 'Penelitian & Publikasi',
      galeri: 'Galeri Kampus',
      prokerFakultas: 'Program Kerja Fakultas',
      rapatFakultas: 'Agenda Rapat Fakultas',
      kemahasiswaan: 'Kemahasiswaan',
      ormawaSenat: 'Ormawa (Senat Mahasiswa)',
      beasiswa: 'Beasiswa',
      layanan: 'Layanan',
      cari: 'Cari',
      cariPlaceholder: 'CARI KATA / KALIMAT...',
      infoBadge: 'INFO FAKULTAS',
    },
    hero: {
      eyebrow: 'Universitas Jayabaya · Kampus Pulomas',
      title: 'Fakultas Ilmu Komputer',
      description:
        'Mengelola Program Studi Sarjana (S1) Sistem Informasi yang memadukan rekayasa perangkat lunak, pemodelan bisnis, dan tata kelola sistem enterprise.',
      ctaProdi: 'Kenali Prodi Sistem Informasi',
      ctaSambutan: 'Sambutan Dekan',
      threePresets: {
        title: 'Prisma Sistem Informasi 3D',
        architecture: 'Arsitektur',
        dataFlow: 'Aliran Data',
        orbit: 'Orbits',
        reset: 'Reset',
        hint: 'Seret untuk memutar · pilih sudut pandang',
      },
      highlights: {
        prodiTitle: 'Program Studi Unggulan',
        prodiDesc: 'Pendidikan berkualitas untuk masa depan',
        risetTitle: 'Riset dan Inovasi',
        risetDesc: 'Mengembangkan solusi untuk dunia digital',
        ormawaTitle: 'Kemahasiswaan Aktif',
        ormawaDesc: 'Berkarya, berorganisasi, dan berkembang',
        fasilitasTitle: 'Fasilitas Modern',
        fasilitasDesc: 'Lingkungan belajar yang nyaman',
      },
    },
    home: {
      aboutTag: 'Kampus Pulomas · Jakarta Timur',
      aboutTitleHighlight: 'Sekilas Tentang',
      aboutTitleRest: 'Kampus & Fakultas',
      aboutP1:
        'Berlokasi di Jalan Pulomas Selatan Kav. 23, Fakultas Ilmu Komputer tumbuh dari tradisi pendidikan informatika Universitas Jayabaya sejak pendirian AMIK Jayabaya pada 1996 hingga penguatan jenjang sarjana.',
      aboutP2:
        'Perkuliahan ditunjang empat laboratorium praktik—Sistem Enterprise & ERP, Analitika Data, Desain Interaksi UI/UX, serta Tata Kelola TI—di lingkungan universitas terakreditasi Unggul BAN-PT.',
      btnProdi: 'Kurikulum & Profil Prodi',
      btnProfil: 'Sejarah Fakultas',
      btnLokasi: 'Peta Lokasi',
      aboutCaption:
        'Kegiatan mahasiswa, ruang laboratorium praktik, dan Gedung Rektorat–Perkuliahan Kampus Pulomas.',
      deanTag: 'Sambutan Dekan',
      deanHeading: 'Membangun Kompetensi Teknis dan Nalar Bisnis Mahasiswa',
      deanOpening: 'Assalamu’alaikum Warahmatullahi Wabarakatuh,',
      deanP1:
        'Puji dan syukur kita panjatkan ke hadirat Allah SWT yang telah memberikan kesehatan dan kesempatan kepada kita semua. Dengan segala ketulusan hati, penuh rasa tanggung jawab, serta optimisme tinggi, kami berkomitmen mengemban amanah dengan sebaik-baiknya untuk memajukan Fakultas Ilmu Komputer Universitas Jayabaya.',
      deanP2:
        'Dengan penuh rasa hormat, kami menyambut Anda di situs resmi Fakultas Ilmu Komputer Universitas Jayabaya. Kami percaya bahwa pendidikan adalah kunci utama dalam membangun masa depan yang lebih baik. Fakultas ini berdedikasi menyediakan lingkungan belajar yang profesional, kondusif, dan mendukung potensi terbaik setiap mahasiswa agar siap memberi kontribusi positif bagi masyarakat dan dunia.',
      deanP3:
        'Sebagai institusi yang terus beradaptasi dengan perkembangan zaman, kami mengedepankan pembelajaran berbasis teknologi informasi dan pendekatan inovatif agar mahasiswa siap menghadapi tantangan global. Kami tidak hanya berfokus pada teori, tetapi juga memberikan kesempatan luas bagi pengembangan keterampilan praktis yang dibutuhkan di dunia kerja.',
      deanClosing: 'Wassalamu’alaikum Warahmatullahi Wabarakatuh.',
      deanQuote:
        '“Lulusan yang baik bukan hanya mahir memakai perkakas terbaru, melainkan mampu merancang sistem yang menyelesaikan persoalan nyata di lapangan.”',
      portalTag: 'Layanan Akademik Terpadu',
      portalTitle: 'Akses Cepat Portal Kampus',
      portalAll: 'Lihat Semua 6 Layanan Digital',
      articlesTag: 'Warta Kampus',
      articlesTitle: 'Artikel & Berita Fakultas',
      articlesAll: 'Semua Artikel',
      prokerTag: 'Realisasi Kegiatan',
      prokerTitle: 'Program Kerja Fakultas',
      prokerAll: 'Semua Proker →',
      rapatTag: 'Tata Kelola Akademik',
      rapatTitle: 'Agenda Rapat Fakultas',
      rapatAll: 'Semua Rapat →',
      alumniTag: 'Dampak Lulusan',
      alumniTitle: 'Kisah & Jejak Alumni',
      alumniAll: 'Semua Alumni',
      contactTag: 'Sekretariat & Lokasi',
      contactTitle: 'Kunjungi Kampus Pulomas',
      contactDesc:
        'Silakan datang ke sekretariat Fakultas Ilmu Komputer pada hari kerja untuk konsultasi perkuliahan, PMB, maupun penjajakan kerja sama.',
      contactBtn: 'Detail Jam Layanan & Akses LRT/TransJakarta',
    },
    statsLabels: {
      'Program Studi': {
        label: 'Program Studi',
        desc: 'S1 Sistem Informasi (S.Kom.) terakreditasi resmi nasional.',
      },
      'Dosen & Tendik': {
        label: 'Dosen & Tendik',
        desc: 'Tenaga pendidik akademisi, praktisi industri, dan staf akademik.',
      },
      'Total SKS': {
        label: 'Total SKS',
        desc: 'Kurikulum OBE 8 semester terintegrasi praktik lab & magang.',
      },
    },
    pages: {
      dosenEyebrow: 'Direktori Akademik · S1 Sistem Informasi',
      dosenTitle: 'Dosen Fakultas Ilmu Komputer',
      dosenDesc:
        'Daftar tenaga pengajar Program Studi S1 Sistem Informasi Universitas Jayabaya beserta gelar akademik dan jabatan strukturalnya.',
      dosenCountPrefix: 'Menampilkan',
      dosenCountSuffix: 'dosen terdaftar',
      alumniEyebrow: 'Dampak Lulusan · S1 Sistem Informasi',
      alumniTitle: 'Jejak Alumni Fakultas Ilmu Komputer',
      alumniDesc:
        'Kisah nyata dan kontribusi lulusan Program Studi S1 Sistem Informasi Universitas Jayabaya di perusahaan teknologi, perbankan digital, dan konsultan enterprise nasional.',
      profilEyebrow: 'Tentang Kami',
      profilTitle: 'Profil & Sejarah Fakultas Ilmu Komputer',
      profilDesc:
        'Menelusuri perjalanan institusi Universitas Jayabaya sejak 1958, cikal bakal pendidikan informatika sejak 1996, hingga penguatan Program Studi S1 Sistem Informasi di Kampus Pulomas, Jakarta Timur.',
    },
    prodi: {
      eyebrow: 'Program Studi · Sarjana (S1)',
      title: 'Program Studi S1 Sistem Informasi',
      subtitle:
        'Menjembatani teknologi perangkat lunak dan basis data dengan kebutuhan proses bisnis, analisis keputusan, dan tata kelola organisasi.',
      degreeLabel: 'Gelar Akademik',
      creditLabel: 'Masa Studi',
      creditValue: '144 SKS · 8 Semester',
      accredLabel: 'Akreditasi',
      accredValue: 'Baik Sekali (LAM INFOKOM)',
      whatIsTag: 'Mengenal Jurusan',
      whatIsTitle: 'Apa Itu Sistem Informasi?',
      whatIsP1:
        'Banyak orang mengira kuliah di bidang komputer hanya soal menulis baris kode sepanjang hari. Di S1 Sistem Informasi, Anda mempelajari perangkat lunak, basis data, dan desain sistem sekaligus memahami bagaimana teknologi tersebut memecahkan masalah bisnis dan operasional nyata.',
      whatIsP2:
        'Lulusan Sistem Informasi berperan sebagai penghubung antara pengguna, manajemen organisasi, dan tim pengembang teknis agar sistem informasi yang dibangun tepat guna, aman, serta berkelanjutan.',
      compareTitle: 'Perbedaan Fokus dengan Ilmu Komputer Murni',
      compareAspect: 'Aspek',
      compareSiCol: 'S1 Sistem Informasi',
      compareCsCol: 'Ilmu Komputer Murni',
      comparisons: [
        {
          aspek: 'Fokus Utama',
          si: 'Menghubungkan teknologi perangkat lunak, basis data, dan analitika dengan alur kerja serta tujuan bisnis organisasi.',
          cs: 'Teori komputasi tingkat rendah, arsitektur compiler, dan algoritme sistem operasi.',
        },
        {
          aspek: 'Kompetensi Harian',
          si: 'Pemodelan proses bisnis, SQL & analitika data, desain UI/UX, pengembangan web/enterprise, dan manajemen proyek TI.',
          cs: 'Pemrograman sistem tingkat lanjut, komputasi paralel, jaringan inti, dan riset algoritme matematis.',
        },
        {
          aspek: 'Peran di Tim',
          si: 'Jembatan strategis antara programmer, pemilik produk, manajemen perusahaan, dan pengguna akhir.',
          cs: 'Insinyur infrastruktur inti, pengembang mesin perangkat lunak, dan peneliti komputasi.',
        },
      ],
      careerTag: 'Gambaran Arah Profesi',
      careerTitle: 'Prospek Kerja Lulusan S1 Sistem Informasi',
      careerSubtitle:
        'Bekal teknis dan analisis bisnis membuka pintu karier lintas sektor—mulai dari perusahaan teknologi, perbankan digital, konsultan enterprise, hingga instansi publik.',
      careerListLabel: 'Pilih Bidang Peran',
      careerDutyHeading: 'Gambaran Aktivitas Sehari-hari',
      careerToolsHeading: 'Perangkat & Keterampilan yang Umum Dipakai',
      disclaimerTitle: 'Catatan Kebebasan Karier (Disclaimer)',
      disclaimerBody:
        'Daftar prospek kerja di atas hanyalah gambaran umum posisi yang paling sering ditempuh lulusan Sistem Informasi. Setelah lulus nanti, Anda sepenuhnya bebas berkarier dan menjadi apa pun sesuai minat, talenta, serta pilihan hidup masing-masing—baik sebagai wirausaha, pekerja kreatif, ASN/BUMN, analis teknologi, pengembang independen, maupun bidang lain di luar daftar ini.',
      careers: [
        {
          id: 'systems-analyst',
          bidang: 'Sistem & Proses Bisnis',
          peran: 'Systems Analyst',
          industri: 'Perusahaan Teknologi, Perbankan & Manufaktur',
          ringkasan:
            'Menerjemahkan kebutuhan operasional bisnis menjadi rancangan alur sistem, spesifikasi fitur, dan diagram arsitektur sebelum dibangun oleh tim rekayasa.',
          tanggungJawab: [
            'Menganalisis alur kerja organisasi dan mengidentifikasi celah efisiensi proses bisnis',
            'Menyusun dokumen kebutuhan sistem (SRS/BRD) dan pemodelan BPMN/UML',
            'Menjadi penghubung komunikasi antara pengguna non-teknis dengan tim developer',
          ],
          perangkat: ['BPMN 2.0', 'UML', 'SQL', 'Figma', 'Jira'],
        },
        {
          id: 'data-bi-analyst',
          bidang: 'Data & Pengambilan Keputusan',
          peran: 'Data & Business Intelligence Analyst',
          industri: 'E-Commerce, Logistik, Ritel & Jasa Keuangan',
          ringkasan:
            'Mengolah data transaksi dan operasional menjadi laporan analitik serta dasbor interaktif yang membantu manajemen mengambil keputusan berbasis bukti.',
          tanggungJawab: [
            'Mengambil, membersihkan, dan memodelkan data bisnis dari basis data relasional',
            'Merancang dasbor KPI penjualan, operasional, dan perilaku pelanggan',
            'Menyampaikan temuan tren dan anomali kepada pimpinan unit bisnis',
          ],
          perangkat: ['SQL', 'Python', 'Power BI', 'Tableau', 'Spreadsheet'],
        },
        {
          id: 'product-uiux',
          bidang: 'Produk Digital & Antarmuka',
          peran: 'Product Manager & UI/UX Designer',
          industri: 'Startup Digital, SaaS & Layanan Publik',
          ringkasan:
            'Merancang pengalaman pengguna aplikasi sekaligus menentukan prioritas fitur produk digital agar mudah dipakai dan relevan dengan kebutuhan nyata.',
          tanggungJawab: [
            'Melakukan wawancara pengguna dan pengujian keterpakaian (usability testing)',
            'Menyusun wireframe, alur interaksi, dan purwarupa antarmuka aplikasi',
            'Mengelola peta jalan pengembangan produk bersama tim lintas divisi',
          ],
          perangkat: ['Figma', 'User Research', 'Agile/Scrum', 'HTML/CSS/React'],
        },
        {
          id: 'erp-governance',
          bidang: 'Enterprise & Tata Kelola TI',
          peran: 'ERP Consultant & IT Auditor',
          industri: 'Firma Konsultan, BUMN & Institusi Perbankan',
          ringkasan:
            'Mengawal implementasi sistem terpadu perusahaan (keuangan, inventori, SDM) serta memeriksa keamanan dan kepatuhan tata kelola TI.',
          tanggungJawab: [
            'Menyesuaikan modul ERP perusahaan dengan standar prosedur operasional bisnis',
            'Melakukan audit kontrol akses, risiko sistem informasi, dan keandalan data',
            'Menyusun dokumentasi kepatuhan tata kelola TI berbasis kerangka COBIT/ISO',
          ],
          perangkat: ['Odoo / SAP', 'COBIT 2019', 'ISO 27001', 'Business Process Audit'],
        },
      ],
    },
    proker: {
      eyebrow: 'Agenda Kerja & Realisasi Fakultas',
      title: 'Program Kerja Fakultas',
      desc: 'Catatan pelaksanaan kegiatan akademik, penguatan kompetensi mahasiswa, penelitian dosen, dan pengabdian masyarakat Fakultas Ilmu Komputer.',
      statRunning: 'Berjalan',
      statPlanned: 'Direncanakan',
      statDone: 'Terlaksana',
      searchPlaceholder: 'Cari judul proker, bidang, atau PJ...',
      searchAria: 'Cari program kerja',
      emptyText: 'Tidak ada program kerja yang cocok dengan filter atau kata kunci Anda.',
      resetBtn: 'Reset Filter',
      pjLabel: 'Penanggung Jawab',
      targetLabel: 'Sasaran Peserta',
      detailBtn: 'Detail',
      closeAria: 'Tutup detail program kerja',
      statusLabels: {
        Semua: 'Semua',
        Berjalan: 'Berjalan',
        Direncanakan: 'Direncanakan',
        Terlaksana: 'Terlaksana',
      },
    },
    articlesPage: {
      eyebrow: 'Rubrik Publikasi & Warta Kampus',
      title: 'Artikel & Berita Fakultas',
      desc: 'Liputan kegiatan mahasiswa, pencapaian kompetisi nasional, kuliah tamu praktisi industri, dan perkembangan laboratorium Kampus Pulomas.',
      countUnit: 'artikel terbit',
      searchPlaceholder: 'Cari judul atau topik berita...',
      searchAria: 'Cari artikel atau berita',
      emptyText: 'Belum ada artikel atau berita yang sesuai dengan pencarian Anda.',
      resetBtn: 'Tampilkan Semua',
      readMore: 'Baca selengkapnya',
      readMinutes: 'mnt baca',
      backToList: 'Kembali ke daftar artikel',
      notFoundTitle: 'Artikel tidak ditemukan',
      notFoundDesc: 'Artikel yang Anda cari mungkin telah dipindahkan atau masih berstatus draf.',
      byAuthor: 'Oleh',
      relatedTitle: 'Artikel Lainnya',
      relatedAll: 'Semua Artikel →',
      catLabels: {
        Semua: 'Semua',
        Kegiatan: 'Kegiatan',
        Prestasi: 'Prestasi',
        Akademik: 'Akademik',
        Pengabdian: 'Pengabdian',
      },
    },
    calendar: {
      eyebrow: 'Universitas Jayabaya · Dokumen Akademik Resmi',
      docTitleTop: 'KALENDER AKADEMIK',
      docTitleUniv: 'UNIVERSITAS JAYABAYA — FAKULTAS ILMU KOMPUTER',
      docTitleTerm: 'SEMESTER GENAP TAHUN AKADEMIK 2026/2027',
      decreeLabel: 'Tanggal Penetapan',
      printBtn: 'Cetak',
      viewList: 'Daftar',
      viewCalendar: 'Kalender',
      sourceLabel: 'Fakultas Ilmu Komputer Universitas Jayabaya',
      keyKrs: 'Pengisian KRS & Pembayaran',
      keyLecture: 'Perkuliahan Semester Genap',
      keyHolidays: 'Hari Libur & Cuti Bersama',
      holidayUnit: 'tanggal terdaftar',
      filterAria: 'Filter bagian kalender akademik',
      tabAll: 'Semua (A–E)',
      tabAcademic: 'Akademik (A–D)',
      tabHolidays: 'Libur & Cuti (E)',
      searchPlaceholder: 'Cari kegiatan atau tanggal...',
      emptyText: 'Tidak ada jadwal kalender akademik yang sesuai kata kunci Anda.',
      resetBtn: 'Tampilkan Semua',
      colActivity: 'Kegiatan',
      colDate: 'Tanggal / Periode',
      colDeadline: 'Batas Akhir',
      colHolidayNote: 'Keterangan Hari Libur / Cuti Bersama',
    },
    footer: {
      secretariat: 'Sekretariat Fakultas',
      quickNav: 'Navigasi Cepat',
      tagline:
        'Terakreditasi Unggul secara institusi (BAN-PT 2025) dengan fokus pengajaran terapan di bidang Sistem Informasi.',
      copyright:
        '© 2026 Fakultas Ilmu Komputer — Universitas Jayabaya. Seluruh hak cipta dilindungi.',
      prodiNote: 'Program Studi S1 Sistem Informasi',
      links: {
        beranda: 'Beranda',
        profil: 'Profil & Sejarah',
        prodi: 'S1 Sistem Informasi',
        kalender: 'Kalender Akademik',
        artikel: 'Artikel & Berita',
        galeri: 'Galeri Kampus',
        penelitian: 'Penelitian',
        proker: 'Program Kerja',
        rapat: 'Agenda Rapat',
        dosen: 'Dosen',
        alumni: 'Jejak Alumni',
        layanan: 'Layanan Digital',
        beasiswa: 'Info Beasiswa',
        ormawa: 'Senat Mahasiswa',
        pmb: 'PMB Resmi Unjaya',
        kontak: 'Kontak Fakultas',
      },
    },
  },
  en: {
    topBar: {
      dosen: 'Faculty',
      alumni: 'Alumni',
      pmb: 'Admissions',
      kontak: 'Contact',
      viewSite: 'View Site',
    },
    nav: {
      beranda: 'Home',
      profil: 'Profile',
      profilSejarah: 'Faculty Profile & History',
      tentangKampus: 'Campus Overview',
      visiMisi: 'Vision & Mission',
      sambutanDekan: "Dean's Welcome",
      prodi: 'Programs',
      sistemInformasi: 'B.Sc. Information Systems',
      akademik: 'Academics',
      kalenderAkademik: 'Academic Calendar',
      artikelBerita: 'News & Articles',
      penelitian: 'Research & Publications',
      galeri: 'Campus Gallery',
      prokerFakultas: 'Faculty Work Programs',
      rapatFakultas: 'Meeting Agenda',
      kemahasiswaan: 'Student Affairs',
      ormawaSenat: 'Student Senate (Ormawa)',
      beasiswa: 'Scholarships',
      layanan: 'Services',
      cari: 'Search',
      cariPlaceholder: 'SEARCH WORD / SENTENCE...',
      infoBadge: 'FACULTY INFO',
    },
    hero: {
      eyebrow: 'Universitas Jayabaya · Pulomas Campus',
      title: 'Faculty of Computer Science',
      description:
        'Delivering the Bachelor of Information Systems (S.Kom.) program combining software engineering, business process modeling, and enterprise IT governance.',
      ctaProdi: 'Explore Information Systems',
      ctaSambutan: "Dean's Welcome",
      threePresets: {
        title: '3D Information Systems Core',
        architecture: 'Architecture',
        dataFlow: 'Data Flow',
        orbit: 'Orbits',
        reset: 'Reset',
        hint: 'Drag to orbit · choose camera focus',
      },
      highlights: {
        prodiTitle: 'Featured Study Program',
        prodiDesc: 'Quality education tailored for the future',
        risetTitle: 'Research & Innovation',
        risetDesc: 'Building practical solutions for a digital world',
        ormawaTitle: 'Active Student Life',
        ormawaDesc: 'Creating, collaborating, and growing together',
        fasilitasTitle: 'Modern Facilities',
        fasilitasDesc: 'A supportive and comfortable campus environment',
      },
    },
    home: {
      aboutTag: 'Pulomas Campus · East Jakarta',
      aboutTitleHighlight: 'Campus & Faculty',
      aboutTitleRest: 'Overview',
      aboutP1:
        'Situated at Jl. Pulomas Selatan Kav. 23, the Faculty of Computer Science traces its informatics heritage to AMIK Jayabaya (1996) and its growth into undergraduate computing education.',
      aboutP2:
        'Courses are supported by four specialized labs—Enterprise ERP, Data Analytics, UI/UX Interaction Design, and IT Governance—within a BAN-PT Unggul-accredited university.',
      btnProdi: 'Curriculum & Program Profile',
      btnProfil: 'Faculty History',
      btnLokasi: 'Campus Map',
      aboutCaption:
        'Student activities, practice laboratories, and the Pulomas Campus Main Building.',
      deanTag: "Dean's Welcome",
      deanHeading: 'Building Technical Fluency and Business Judgment',
      deanOpening: 'Assalamu’alaikum Warahmatullahi Wabarakatuh,',
      deanP1:
        'Praise and gratitude we offer to Almighty God for the health and opportunity granted to us all. With sincere dedication, strong responsibility, and high optimism, we are committed to advancing Fakultas Ilmu Komputer Universitas Jayabaya to the best of our ability.',
      deanP2:
        'With deep respect, we welcome you to the official website of Fakultas Ilmu Komputer Universitas Jayabaya. We believe education is the key to building a better future, and our faculty is dedicated to providing a professional, supportive learning environment that empowers every student to make a positive contribution to society.',
      deanP3:
        'As an institution that continuously adapts to the times, we champion technology-driven learning and innovative approaches so our graduates are prepared for global challenges. Beyond theory, we open wide opportunities to build the practical skills required in today’s workplace.',
      deanClosing: 'Wassalamu’alaikum Warahmatullahi Wabarakatuh.',
      deanQuote:
        '“Strong graduates do more than operate the latest tools—they design dependable systems that solve real problems in practice.”',
      portalTag: 'Integrated Academic Services',
      portalTitle: 'Quick Campus Portal Access',
      portalAll: 'View All 6 Digital Services',
      articlesTag: 'Campus News',
      articlesTitle: 'Faculty News & Articles',
      articlesAll: 'All Articles',
      prokerTag: 'Program Execution',
      prokerTitle: 'Faculty Work Programs',
      prokerAll: 'All Programs →',
      rapatTag: 'Academic Governance',
      rapatTitle: 'Faculty Meeting Agenda',
      rapatAll: 'All Meetings →',
      alumniTag: 'Graduate Impact',
      alumniTitle: 'Alumni Stories & Track Record',
      alumniAll: 'All Alumni',
      contactTag: 'Secretariat & Location',
      contactTitle: 'Visit Pulomas Campus',
      contactDesc:
        'Drop by our faculty secretariat during office hours for academic advising, admissions information, or partnership inquiries.',
      contactBtn: 'Office Hours & Public Transit Access',
    },
    statsLabels: {
      'Program Studi': {
        label: 'Study Program',
        desc: 'Accredited B.Sc. Information Systems (S.Kom.) program.',
      },
      'Dosen & Tendik': {
        label: 'Lecturers & Staff',
        desc: 'Academic scholars, industry practitioners, and academic support staff.',
      },
      'Total SKS': {
        label: 'Total Credits',
        desc: '8-semester Outcome-Based Education curriculum with lab & internship.',
      },
    },
    pages: {
      dosenEyebrow: 'Academic Directory · Information Systems',
      dosenTitle: 'Lecturers & Academic Staff',
      dosenDesc:
        'Directory of lecturers in the Bachelor of Information Systems program at Universitas Jayabaya along with academic titles and leadership roles.',
      dosenCountPrefix: 'Showing',
      dosenCountSuffix: 'registered lecturers',
      alumniEyebrow: 'Graduate Impact · Information Systems',
      alumniTitle: 'Alumni of Faculty of Computer Science',
      alumniDesc:
        'Stories and career milestones of Information Systems graduates across technology companies, digital banking, and national enterprise consultancies.',
      profilEyebrow: 'About Us',
      profilTitle: 'Profile & History of Faculty of Computer Science',
      profilDesc:
        'Tracing Universitas Jayabaya’s journey since 1958, informatics education roots since 1996, to the Information Systems undergraduate program at Pulomas Campus, East Jakarta.',
    },
    prodi: {
      eyebrow: 'Undergraduate Study Program · B.Sc.',
      title: 'B.Sc. in Information Systems',
      subtitle:
        'Bridging software engineering and database architecture with business workflows, analytical decision-making, and enterprise IT governance.',
      degreeLabel: 'Degree Awarded',
      creditLabel: 'Study Load',
      creditValue: '144 Credits · 8 Semesters',
      accredLabel: 'Accreditation',
      accredValue: 'Baik Sekali (LAM INFOKOM)',
      whatIsTag: 'Understanding the Field',
      whatIsTitle: 'What Is Information Systems?',
      whatIsP1:
        'Many assume studying computing only means writing lines of code all day. In B.Sc. Information Systems, you learn software, databases, and system architecture alongside why and how technology solves concrete organizational and business challenges.',
      whatIsP2:
        'Information Systems graduates act as a vital bridge—connecting end users, business decision-makers, and software engineers so digital systems stay practical, secure, and impactful.',
      compareTitle: 'How It Differs from Pure Computer Science',
      compareAspect: 'Dimension',
      compareSiCol: 'B.Sc. Information Systems',
      compareCsCol: 'Pure Computer Science',
      comparisons: [
        {
          aspek: 'Core Focus',
          si: 'Connecting software, databases, and data analytics directly to real business workflows and organizational goals.',
          cs: 'Low-level computation theory, compiler design, and operating system algorithms.',
        },
        {
          aspek: 'Daily Skills',
          si: 'Business process modeling, SQL & analytics, UI/UX product design, web/enterprise apps, and IT project governance.',
          cs: 'Systems-level programming, parallel computing, core networking, and mathematical algorithms.',
        },
        {
          aspek: 'Team Role',
          si: 'Strategic translator uniting developers, product owners, corporate leadership, and end users.',
          cs: 'Core systems engineer, runtime infrastructure builder, and theoretical computing researcher.',
        },
      ],
      careerTag: 'Illustrative Career Paths',
      careerTitle: 'Career Prospects for Information Systems Graduates',
      careerSubtitle:
        'Combining technical literacy with business understanding opens opportunities across tech startups, digital banking, consultancies, and public organizations.',
      careerListLabel: 'Explore Role Tracks',
      careerDutyHeading: 'Typical Day-to-Day Responsibilities',
      careerToolsHeading: 'Commonly Used Tools & Frameworks',
      disclaimerTitle: 'Career Freedom Note (Disclaimer)',
      disclaimerBody:
        'The career roles listed here are simply illustrative examples commonly pursued by Information Systems graduates. Upon graduation, you are completely free to shape any career path you choose—whether in entrepreneurship, creative industries, public service, software engineering, business consulting, or fields entirely beyond this list.',
      careers: [
        {
          id: 'systems-analyst',
          bidang: 'Systems & Business Workflows',
          peran: 'Systems Analyst',
          industri: 'Technology Firms, Banking & Manufacturing',
          ringkasan:
            'Translates operational business needs into system architecture specs, feature workflows, and BPMN/UML diagrams ready for software engineering teams.',
          tanggungJawab: [
            'Map organizational processes and identify workflow efficiency gaps',
            'Author system specification documents (SRS/BRD) and BPMN/UML models',
            'Facilitate alignment between non-technical stakeholders and engineers',
          ],
          perangkat: ['BPMN 2.0', 'UML', 'SQL', 'Figma', 'Jira'],
        },
        {
          id: 'data-bi-analyst',
          bidang: 'Data & Decision Intelligence',
          peran: 'Data & Business Intelligence Analyst',
          industri: 'E-Commerce, Logistics, Retail & Financial Services',
          ringkasan:
            'Transforms transaction and operational records into clear analytical dashboards that guide evidence-based business decisions.',
          tanggungJawab: [
            'Query, clean, and model business datasets from relational databases',
            'Build KPI dashboards tracking sales, operations, and user retention',
            'Communicate clear data insights and trend anomalies to leadership',
          ],
          perangkat: ['SQL', 'Python', 'Power BI', 'Tableau', 'Spreadsheets'],
        },
        {
          id: 'product-uiux',
          bidang: 'Digital Products & User Experience',
          peran: 'Product Manager & UI/UX Designer',
          industri: 'Digital Startups, SaaS & Public Platforms',
          ringkasan:
            'Designs intuitive application experiences while prioritizing product roadmaps aligned with genuine user needs.',
          tanggungJawab: [
            'Conduct user interviews and practical usability testing sessions',
            'Design wireframes, interaction flows, and clickable application prototypes',
            'Coordinate release priorities with engineering and business teams',
          ],
          perangkat: ['Figma', 'User Research', 'Agile/Scrum', 'HTML/CSS/React'],
        },
        {
          id: 'erp-governance',
          bidang: 'Enterprise Systems & Governance',
          peran: 'ERP Consultant & IT Auditor',
          industri: 'Consultancies, State Enterprises & Digital Banks',
          ringkasan:
            'Supports company-wide ERP rollout across finance, inventory, and HR while auditing information security and IT governance compliance.',
          tanggungJawab: [
            'Configure enterprise ERP modules to fit standard operating workflows',
            'Audit access controls, system risks, and operational data integrity',
            'Prepare governance compliance documentation under COBIT and ISO standards',
          ],
          perangkat: ['Odoo / SAP', 'COBIT 2019', 'ISO 27001', 'IT Risk Audit'],
        },
      ],
    },
    proker: {
      eyebrow: 'Execution Ledger & Faculty Schedule',
      title: 'Faculty Work Programs',
      desc: 'Operational record of academic initiatives, student skill programs, research clinics, and community outreach across the Faculty of Computer Science.',
      statRunning: 'Ongoing',
      statPlanned: 'Planned',
      statDone: 'Completed',
      searchPlaceholder: 'Search program title, division, or lead...',
      searchAria: 'Search work programs',
      emptyText: 'No work programs match your current filter or search query.',
      resetBtn: 'Reset Filters',
      pjLabel: 'Person in Charge',
      targetLabel: 'Target Participants',
      detailBtn: 'Details',
      closeAria: 'Close work program details',
      statusLabels: {
        Semua: 'All',
        Berjalan: 'Ongoing',
        Direncanakan: 'Planned',
        Terlaksana: 'Completed',
      },
    },
    articlesPage: {
      eyebrow: 'Campus Editorial & Newsroom',
      title: 'Faculty News & Articles',
      desc: 'Coverage of student achievements, competition highlights, industry guest lectures, and laboratory milestones at Pulomas Campus.',
      countUnit: 'published articles',
      searchPlaceholder: 'Search article titles or topics...',
      searchAria: 'Search articles or news',
      emptyText: 'No articles match your current category or search query.',
      resetBtn: 'Show All',
      readMore: 'Read full article',
      readMinutes: 'min read',
      backToList: 'Back to all articles',
      notFoundTitle: 'Article not found',
      notFoundDesc: 'The requested article may have been moved or remains in draft status.',
      byAuthor: 'By',
      relatedTitle: 'More Articles',
      relatedAll: 'All Articles →',
      catLabels: {
        Semua: 'All',
        Kegiatan: 'Activities',
        Prestasi: 'Achievements',
        Akademik: 'Academics',
        Pengabdian: 'Community Service',
      },
    },
    calendar: {
      eyebrow: 'Universitas Jayabaya · Official Academic Calendar',
      docTitleTop: 'ACADEMIC CALENDAR',
      docTitleUniv: 'UNIVERSITAS JAYABAYA — FACULTY OF COMPUTER SCIENCE',
      docTitleTerm: 'EVEN SEMESTER ACADEMIC YEAR 2026/2027',
      decreeLabel: 'Enacted Date',
      printBtn: 'Print',
      viewList: 'List',
      viewCalendar: 'Calendar',
      sourceLabel: 'Faculty of Computer Science, Universitas Jayabaya',
      keyKrs: 'KRS Registration & Tuition',
      keyLecture: 'Even Semester Lectures',
      keyHolidays: 'Public Holidays & Joint Leave',
      holidayUnit: 'listed dates',
      filterAria: 'Filter academic calendar sections',
      tabAll: 'All (A–E)',
      tabAcademic: 'Academic (A–D)',
      tabHolidays: 'Holidays (E)',
      searchPlaceholder: 'Search activity or date...',
      emptyText: 'No calendar items match your search query.',
      resetBtn: 'Show All Dates',
      colActivity: 'Activity',
      colDate: 'Date / Period',
      colDeadline: 'Deadline',
      colHolidayNote: 'Holiday / Joint Leave Description',
    },
    footer: {
      secretariat: 'Faculty Secretariat',
      quickNav: 'Quick Links',
      tagline:
        'Institutionally accredited Unggul (BAN-PT 2025) with applied undergraduate education in Information Systems.',
      copyright:
        '© 2026 Faculty of Computer Science — Universitas Jayabaya. All rights reserved.',
      prodiNote: 'B.Sc. Information Systems Program',
      links: {
        beranda: 'Home',
        profil: 'Profile & History',
        prodi: 'B.Sc. Information Systems',
        kalender: 'Academic Calendar',
        artikel: 'News & Articles',
        galeri: 'Campus Gallery',
        penelitian: 'Research',
        proker: 'Work Programs',
        rapat: 'Meeting Agenda',
        dosen: 'Lecturers',
        alumni: 'Alumni Track',
        layanan: 'Digital Services',
        beasiswa: 'Scholarships',
        ormawa: 'Student Senate',
        pmb: 'Official Admissions',
        kontak: 'Contact Us',
      },
    },
  },
};

export function getTranslation(lang: SiteLang) {
  return UI_TRANSLATIONS[lang] ?? UI_TRANSLATIONS.id;
}
