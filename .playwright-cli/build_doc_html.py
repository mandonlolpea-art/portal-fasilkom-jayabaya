import base64
import pathlib

ROOT = pathlib.Path('/app/applet')
OUT_HTML = ROOT / '.playwright-cli' / 'dokumentasi.html'


def data_uri(rel_path: str, mime: str) -> str:
    raw = (ROOT / rel_path).read_bytes()
    b64 = base64.b64encode(raw).decode('ascii')
    return f'data:{mime};base64,{b64}'


logo_uri = data_uri('public/images/logo-unjaya.png', 'image/png')
building_uri = data_uri('public/images/gedung-kampus-pulomas.png', 'image/png')
shot_home = data_uri('04_Screenshot/01_beranda_hero.png', 'image/png')
shot_prodi = data_uri('04_Screenshot/04_prodi_sistem_informasi.png', 'image/png')
shot_kalender = data_uri('04_Screenshot/05_kalender_akademik.png', 'image/png')
shot_admin = data_uri('04_Screenshot/15_portal_admin_login.png', 'image/png')

html = f"""<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Dokumentasi Website — Fakultas Ilmu Komputer Universitas Jayabaya</title>
  <style>
    @page {{
      size: A4 portrait;
      margin: 12mm 13mm 14mm 13mm;
      @bottom-left {{
        content: "Dokumentasi Website · Fakultas Ilmu Komputer Universitas Jayabaya";
        font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
        font-size: 7.4pt;
        color: #64748b;
        border-top: 0.6pt solid #cbd5e1;
        padding-top: 4pt;
        white-space: nowrap;
      }}
      @bottom-center {{
        content: "";
        border-top: 0.6pt solid #cbd5e1;
        padding-top: 4pt;
      }}
      @bottom-right {{
        content: "Halaman " counter(page) " / " counter(pages);
        font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
        font-size: 7.4pt;
        font-weight: 700;
        color: #0e296b;
        border-top: 0.6pt solid #cbd5e1;
        padding-top: 4pt;
        white-space: nowrap;
      }}
    }}

    @page :first {{
      margin: 0;
      @bottom-left {{ content: none; }}
      @bottom-right {{ content: none; }}
    }}

    * {{
      box-sizing: border-box;
    }}

    html, body {{
      margin: 0;
      padding: 0;
      font-family: "Segoe UI", "Inter", system-ui, -apple-system, Arial, sans-serif;
      font-size: 8.4pt;
      line-height: 1.42;
      color: #1e293b;
      background: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }}

    /* === COVER PAGE === */
    .cover {{
      position: relative;
      width: 210mm;
      height: 297mm;
      background: #071436;
      color: #ffffff;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 20mm 18mm 18mm 18mm;
      page-break-after: always;
    }}

    .cover-bg {{
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 35%;
      opacity: 0.22;
      filter: saturate(0.85);
    }}

    .cover-overlay {{
      position: absolute;
      inset: 0;
      background: linear-gradient(160deg, rgba(7,20,54,0.92) 0%, rgba(14,41,107,0.82) 52%, rgba(5,14,38,0.97) 100%);
    }}

    .cover-stripe {{
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 5mm;
      background: linear-gradient(90deg, #ffb72b 0%, #f5c451 55%, #38bdf8 100%);
    }}

    .cover-inner {{
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      height: 100%;
    }}

    .cover-brand {{
      display: flex;
      align-items: center;
      gap: 12px;
      padding-bottom: 12px;
      border-bottom: 1px solid rgba(255,255,255,0.18);
    }}

    .cover-logo {{
      width: 54px;
      height: 54px;
      object-fit: contain;
      background: rgba(255,255,255,0.95);
      border-radius: 12px;
      padding: 5px;
    }}

    .cover-brand-title {{
      font-size: 11.5pt;
      font-weight: 800;
      letter-spacing: 0.04em;
      color: #ffffff;
    }}

    .cover-brand-sub {{
      font-size: 9pt;
      color: #bae6fd;
      margin-top: 2px;
    }}

    .cover-center {{
      margin-top: 24mm;
      margin-bottom: auto;
    }}

    .cover-kicker {{
      display: inline-block;
      font-size: 8.5pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.2em;
      color: #ffb72b;
      background: rgba(255,183,43,0.14);
      border: 1px solid rgba(255,183,43,0.45);
      padding: 5px 12px;
      border-radius: 999px;
      margin-bottom: 16px;
    }}

    .cover-title {{
      font-size: 31pt;
      line-height: 1.12;
      font-weight: 800;
      letter-spacing: -0.025em;
      margin: 0 0 12px 0;
      color: #ffffff;
    }}

    .cover-title span {{
      color: #ffb72b;
    }}

    .cover-subtitle {{
      font-size: 12.5pt;
      line-height: 1.55;
      color: #dbeafe;
      max-width: 155mm;
      margin: 0 0 22px 0;
    }}

    .cover-kpi-row {{
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin-top: 14px;
    }}

    .cover-kpi {{
      background: rgba(255,255,255,0.08);
      border: 1px solid rgba(255,255,255,0.16);
      border-radius: 10px;
      padding: 12px 10px;
      text-align: center;
    }}

    .cover-kpi-val {{
      font-size: 18pt;
      font-weight: 800;
      color: #ffb72b;
      line-height: 1.1;
    }}

    .cover-kpi-lbl {{
      font-size: 7.5pt;
      color: #e0f2fe;
      margin-top: 4px;
      font-weight: 600;
    }}

    .cover-meta {{
      background: rgba(4, 12, 34, 0.72);
      border: 1px solid rgba(255,255,255,0.16);
      border-left: 4px solid #ffb72b;
      border-radius: 10px;
      padding: 14px 18px;
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px 24px;
    }}

    .cover-meta-item label {{
      display: block;
      font-size: 7pt;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      color: #7dd3fc;
      font-weight: 700;
    }}

    .cover-meta-item div {{
      font-size: 9.8pt;
      font-weight: 700;
      color: #ffffff;
      margin-top: 2px;
    }}

    /* === SECTION & TYPOGRAPHY === */
    .page-break {{
      page-break-before: always;
    }}

    .doc-header {{
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 5px;
      margin-bottom: 8px;
      border-bottom: 1.5pt solid #0e296b;
    }}

    .doc-header-left {{
      font-size: 7.8pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      color: #0e296b;
    }}

    .doc-header-right {{
      font-size: 7.6pt;
      font-weight: 600;
      color: #64748b;
    }}

    .sec-head {{
      display: flex;
      align-items: center;
      gap: 9px;
      margin: 10px 0 6px 0;
      page-break-after: avoid;
    }}

    .sec-num {{
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 24px;
      height: 24px;
      padding: 0 6px;
      border-radius: 6px;
      background: #0e296b;
      color: #ffb72b;
      font-size: 9.2pt;
      font-weight: 800;
    }}

    h2.sec-title {{
      margin: 0;
      font-size: 12.8pt;
      font-weight: 800;
      color: #071436;
      letter-spacing: -0.015em;
    }}

    h3.sub-title {{
      margin: 8px 0 4px 0;
      font-size: 9.2pt;
      font-weight: 800;
      color: #0e296b;
      page-break-after: avoid;
    }}

    p {{
      margin: 0 0 5px 0;
      text-align: justify;
    }}

    ul, ol {{
      margin: 2px 0 5px 0;
      padding-left: 16px;
    }}

    li {{
      margin-bottom: 2px;
    }}

    code {{
      font-family: "Cascadia Code", "Consolas", "Courier New", monospace;
      font-size: 7.4pt;
      background: #f1f5fb;
      color: #0e296b;
      padding: 0.5px 3.5px;
      border-radius: 3.5px;
      border: 0.5pt solid #dbe4f2;
    }}

    pre {{
      font-family: "Cascadia Code", "Consolas", "Courier New", monospace;
      font-size: 6.95pt;
      line-height: 1.38;
      background: #0b1630;
      color: #e2e8f0;
      padding: 8px 10px;
      border-radius: 7px;
      margin: 5px 0 7px 0;
      overflow: hidden;
      page-break-inside: avoid;
    }}

    /* === COMPONENTS === */
    .callout {{
      background: #f1f5fb;
      border-left: 3.5px solid #0e296b;
      border-radius: 0 8px 8px 0;
      padding: 6.5px 11px;
      margin: 5px 0;
      page-break-inside: avoid;
    }}

    .callout-gold {{
      background: #fffbeb;
      border-left: 3.5px solid #d97706;
    }}

    .callout-title {{
      font-size: 8.3pt;
      font-weight: 800;
      color: #071436;
      margin-bottom: 1.5px;
    }}

    .grid-2 {{
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
      margin: 5px 0;
    }}

    .grid-3 {{
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 7px;
      margin: 5px 0;
    }}

    .card {{
      border: 0.8pt solid #cbd5e1;
      border-radius: 8px;
      padding: 7px 9.5px;
      background: #ffffff;
      page-break-inside: avoid;
    }}

    .card-navy {{
      background: #071436;
      color: #ffffff;
      border-color: #0e296b;
    }}

    .card-soft {{
      background: #f8fafc;
    }}

    .card-title {{
      font-size: 9pt;
      font-weight: 800;
      color: #0e296b;
      margin-bottom: 3px;
    }}

    .card-navy .card-title {{
      color: #ffb72b;
    }}

    .card p, .card li {{
      font-size: 8.2pt;
      line-height: 1.42;
      text-align: left;
    }}

    /* === TOC === */
    .toc-list {{
      border: 0.8pt solid #cbd5e1;
      border-radius: 9px;
      overflow: hidden;
      margin: 5px 0 9px 0;
    }}

    .toc-item {{
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 4px 10px;
      border-bottom: 0.6pt solid #e2e8f0;
      font-size: 8.1pt;
    }}

    .toc-item:last-child {{
      border-bottom: none;
    }}

    .toc-item:nth-child(even) {{
      background: #f8fafc;
    }}

    .toc-item strong {{
      color: #0e296b;
      margin-right: 6px;
    }}

    .toc-tag {{
      font-size: 7.1pt;
      font-weight: 700;
      color: #475569;
      background: #e2e8f0;
      padding: 1.5px 6px;
      border-radius: 999px;
      white-space: nowrap;
    }}

    /* === TABLES === */
    table {{
      width: 100%;
      border-collapse: collapse;
      margin: 4px 0 7px 0;
      font-size: 7.5pt;
      line-height: 1.3;
    }}

    thead {{
      display: table-header-group;
    }}

    tr {{
      page-break-inside: avoid;
    }}

    th {{
      background: #0e296b;
      color: #ffffff;
      font-weight: 700;
      text-align: left;
      padding: 4.2px 6px;
      border: 0.6pt solid #0e296b;
      font-size: 7.3pt;
    }}

    td {{
      padding: 3.6px 6px;
      border: 0.6pt solid #cbd5e1;
      vertical-align: top;
    }}

    tbody tr:nth-child(even) td {{
      background: #f8fafc;
    }}

    .tbl-compact th {{
      padding: 3.2px 5px;
      font-size: 6.9pt;
    }}

    .tbl-compact td {{
      padding: 2.6px 5px;
      font-size: 6.75pt;
      line-height: 1.24;
    }}

    .tbl-compact code {{
      font-size: 6.4pt;
      padding: 0 2.5px;
    }}

    .badge {{
      display: inline-block;
      font-size: 6.9pt;
      font-weight: 700;
      padding: 1.5px 6px;
      border-radius: 999px;
      white-space: nowrap;
    }}

    .badge-navy {{ background: #dbeafe; color: #0e296b; }}
    .badge-gold {{ background: #fef3c7; color: #92400e; }}
    .badge-green {{ background: #dcfce7; color: #166534; }}
    .badge-slate {{ background: #e2e8f0; color: #334155; }}

    /* === SCREENSHOTS === */
    .shot-grid {{
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
      margin: 8px 0;
    }}

    .shot-card {{
      border: 0.9pt solid #cbd5e1;
      border-radius: 9px;
      overflow: hidden;
      background: #ffffff;
      page-break-inside: avoid;
    }}

    .shot-card img {{
      display: block;
      width: 100%;
      height: auto;
      border-bottom: 0.7pt solid #e2e8f0;
    }}

    .shot-cap {{
      padding: 6px 9px;
      background: #f8fafc;
    }}

    .shot-cap strong {{
      display: block;
      font-size: 8.1pt;
      color: #071436;
    }}

    .shot-cap span {{
      font-size: 7.3pt;
      color: #475569;
    }}

    /* === DIAGRAMS === */
    .diagram-box {{
      border: 0.9pt solid #cbd5e1;
      border-radius: 10px;
      padding: 10px;
      background: #f8fafc;
      margin: 7px 0 10px 0;
      page-break-inside: avoid;
    }}

    .diagram-cap {{
      font-size: 7.6pt;
      color: #475569;
      text-align: center;
      margin-top: 5px;
      font-weight: 600;
    }}

    .step-strip {{
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 7px;
      margin: 8px 0;
      page-break-inside: avoid;
    }}

    .step-box {{
      border: 0.8pt solid #cbd5e1;
      border-top: 3px solid #ffb72b;
      border-radius: 7px;
      padding: 7px 8px;
      background: #ffffff;
    }}

    .step-box .sn {{
      font-size: 7pt;
      font-weight: 800;
      color: #0e296b;
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }}

    .step-box strong {{
      display: block;
      font-size: 8.3pt;
      color: #071436;
      margin: 2px 0;
    }}

    .step-box p {{
      font-size: 7.4pt;
      line-height: 1.35;
      color: #475569;
      text-align: left;
      margin: 0;
    }}
  </style>
</head>
<body>

  <!-- ================= HALAMAN 1: SAMPUL ================= -->
  <section class="cover">
    <img class="cover-bg" src="{building_uri}" alt="Gedung Kampus Pulomas Universitas Jayabaya" />
    <div class="cover-overlay"></div>
    <div class="cover-stripe"></div>
    <div class="cover-inner">
      <div class="cover-brand">
        <img class="cover-logo" src="{logo_uri}" alt="Logo Universitas Jayabaya" />
        <div>
          <div class="cover-brand-title">UNIVERSITAS JAYABAYA — FAKULTAS ILMU KOMPUTER</div>
          <div class="cover-brand-sub">Kampus Pulomas · Jl. Pulomas Selatan Kav. 23, Jakarta Timur 13210</div>
        </div>
      </div>

      <div class="cover-center">
        <div class="cover-kicker">Dokumentasi Website · Lomba Web Design 2026/2027</div>
        <h1 class="cover-title">
          Website Resmi<br />
          <span>Fakultas Ilmu Komputer</span><br />
          Universitas Jayabaya
        </h1>
        <p class="cover-subtitle">
          Dokumentasi teknis yang merangkum tujuan, fitur utama,
          arsitektur sistem, struktur database PostgreSQL, keamanan aplikasi,
          serta cara instalasi portal berbasis <strong>Next.js 16 (App Router)</strong>
          dengan <strong>Portal Admin CMS</strong> di <code>/admin</code>.
        </p>

        <div class="cover-kpi-row">
          <div class="cover-kpi">
            <div class="cover-kpi-val">16+</div>
            <div class="cover-kpi-lbl">Halaman Publik &amp; Admin</div>
          </div>
          <div class="cover-kpi">
            <div class="cover-kpi-val">15</div>
            <div class="cover-kpi-lbl">Tabel PostgreSQL</div>
          </div>
          <div class="cover-kpi">
            <div class="cover-kpi-val">2</div>
            <div class="cover-kpi-lbl">Bahasa (ID / EN)</div>
          </div>
          <div class="cover-kpi">
            <div class="cover-kpi-val">53/53</div>
            <div class="cover-kpi-lbl">Unit Test Lulus</div>
          </div>
        </div>
      </div>

      <div class="cover-meta">
        <div class="cover-meta-item">
          <label>Nama Peserta</label>
          <div>Qais Alfatih</div>
        </div>
        <div class="cover-meta-item">
          <label>Instansi / Program Studi</label>
          <div>FIK Universitas Jayabaya · S1 Sistem Informasi</div>
        </div>
        <div class="cover-meta-item">
          <label>Teknologi Utama</label>
          <div>Next.js 16 · React 19 · TypeScript · PostgreSQL</div>
        </div>
        <div class="cover-meta-item">
          <label>Periode Penyusunan</label>
          <div>Desember 2026 – Januari 2027</div>
        </div>
      </div>
    </div>
  </section>

  <!-- ================= HALAMAN 2: DAFTAR ISI & BAGIAN 1 ================= -->
  <div class="doc-header">
    <div class="doc-header-left">Dokumentasi Website · FIK Universitas Jayabaya</div>
    <div class="doc-header-right">Daftar Isi &amp; Deskripsi Umum</div>
  </div>

  <div class="sec-head" style="margin-top: 2px;">
    <span class="sec-num">≡</span>
    <h2 class="sec-title">Daftar Isi Dokumen</h2>
  </div>
  <p>
    Dokumen ini disusun mengikuti seluruh poin wajib pada <em>Submission Guideline – Lomba Web Design</em>
    dengan bahasa yang ringkas, runtut, dan mudah dipahami baik oleh penilai teknis maupun non-teknis.
  </p>

  <div class="toc-list">
    <div class="toc-item"><span><strong>1.</strong> Judul dan Deskripsi Website</span><span class="toc-tag">Hal. 2</span></div>
    <div class="toc-item"><span><strong>2.</strong> Latar Belakang dan Permasalahan yang Ingin Diselesaikan</span><span class="toc-tag">Hal. 3</span></div>
    <div class="toc-item"><span><strong>3.</strong> Tujuan dan Manfaat Website</span><span class="toc-tag">Hal. 3</span></div>
    <div class="toc-item"><span><strong>4.</strong> Target Pengguna</span><span class="toc-tag">Hal. 3</span></div>
    <div class="toc-item"><span><strong>5.</strong> Daftar Fitur Utama (Website Publik &amp; Portal Admin CMS)</span><span class="toc-tag">Hal. 4</span></div>
    <div class="toc-item"><span><strong>•</strong> Pratinjau Visual Antarmuka (Tangkapan Layar Nyata)</span><span class="toc-tag">Hal. 5</span></div>
    <div class="toc-item"><span><strong>6.</strong> Teknologi dan Framework yang Digunakan</span><span class="toc-tag">Hal. 6</span></div>
    <div class="toc-item"><span><strong>7.</strong> Arsitektur dan Diagram Sistem</span><span class="toc-tag">Hal. 7</span></div>
    <div class="toc-item"><span><strong>8.</strong> Struktur Database PostgreSQL (15 Tabel &amp; Relasi ERD)</span><span class="toc-tag">Hal. 8–9</span></div>
    <div class="toc-item"><span><strong>9.</strong> Keunggulan, Inovasi, dan Keamanan Berlapis</span><span class="toc-tag">Hal. 10</span></div>
    <div class="toc-item"><span><strong>•</strong> Panduan Instalasi Singkat &amp; Hasil Verifikasi Pengujian</span><span class="toc-tag">Hal. 11</span></div>
  </div>

  <div class="sec-head">
    <span class="sec-num">01</span>
    <h2 class="sec-title">Judul dan Deskripsi Website</h2>
  </div>

  <div class="callout">
    <div class="callout-title">Judul Resmi Proyek</div>
    <div style="font-size: 11pt; font-weight: 800; color: #0e296b;">
      Portal Informasi &amp; CMS Resmi Fakultas Ilmu Komputer (FASILKOM) Universitas Jayabaya
    </div>
  </div>

  <p>
    Website ini adalah <strong>portal informasi resmi satu pintu</strong> bagi <strong>Fakultas Ilmu Komputer Universitas Jayabaya</strong>
    (Program Studi <strong>S1 Sistem Informasi</strong>, Kampus Pulomas, Jakarta Timur). Aplikasi ini dirancang tidak hanya sebagai
    situs profil statis, melainkan sebagai <strong>portal informasi dinamis</strong> yang cepat dibuka,
    rapi di berbagai layar, ramah mesin pencari (SEO), dan bisa diperbarui sendiri lewat <strong>Portal Admin CMS (<code>/admin</code>)</strong>
    dengan database <strong>PostgreSQL</strong>.
  </p>

  <p>
    Melalui website ini, calon mahasiswa, mahasiswa aktif, dosen, alumni, maupun masyarakat umum dapat mengakses informasi
    sejarah fakultas, kurikulum dan prospek karier S1 Sistem Informasi, kalender akademik interaktif lengkap dengan unduhan PDF,
    direktori dosen, artikel dan berita kampus, penelitian &amp; pengabdian masyarakat (PKM), galeri kegiatan multi-foto, program
    kerja, agenda rapat, layanan digital resmi kampus (SIAKAD, LMS, E-Library, PMB), informasi beasiswa, organisasi kemahasiswaan
    (Senat Mahasiswa), serta peta lokasi kampus yang terhubung langsung ke Google Maps.
  </p>

  <h3 class="sub-title">Ringkasan Pilar Utama Desain &amp; Rekayasa</h3>
  <div class="grid-3">
    <div class="card card-soft">
      <div class="card-title">Identitas Visual Kampus</div>
      <p>Memakai palet resmi biru tua (<em>Jayabaya Navy</em>) dan emas akademik dengan tipografi modern, tata letak responsif untuk desktop, tablet, dan ponsel.</p>
    </div>
    <div class="card card-soft">
      <div class="card-title">Konten Dinamis (CMS)</div>
      <p>Seluruh artikel, pengumuman, kalender, galeri, dosen, alumni, proker, rapat, penelitian, beasiswa, dan hero dapat diperbarui langsung dari <code>/admin</code> tanpa mengubah kode.</p>
    </div>
    <div class="card card-soft">
      <div class="card-title">SEO &amp; Keamanan Tinggi</div>
      <p>Dibangun dengan Next.js 16 App Router (SSR + metadata per halaman + <code>sitemap.xml</code> + <code>robots.txt</code> + JSON-LD) serta autentikasi <code>scrypt</code>, CAPTCHA, dan audit log WIB.</p>
    </div>
  </div>

  <h3 class="sub-title">Ruang Lingkup Halaman &amp; Akses</h3>
  <table>
    <thead>
      <tr>
        <th style="width: 24%;">Area Sistem</th>
        <th style="width: 24%;">Alamat URL Utama</th>
        <th>Cakupan Informasi / Fungsi</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Website Publik</strong></td>
        <td><code>/</code>, <code>/profil</code>, <code>/sistem-informasi</code>, dll.</td>
        <td>15 halaman informasi publik yang terbuka bagi semua pengunjung, mendukung dwibahasa (ID/EN) dan pencarian global <code>Ctrl+K</code>.</td>
      </tr>
      <tr>
        <td><strong>Portal Admin CMS</strong></td>
        <td><code>/admin</code> (dilindungi login &amp; <code>noindex</code>)</td>
        <td>Ruang kerja internal staf &amp; pengelola fakultas untuk menambah, mengubah, mengarsipkan, serta memantau audit log aktivitas selama 30 hari.</td>
      </tr>
      <tr>
        <td><strong>Endpoint SEO &amp; API</strong></td>
        <td><code>/sitemap.xml</code>, <code>/robots.txt</code>, <code>/api/*</code></td>
        <td>Peta situs otomatis untuk mesin pencari, aturan crawler, API data portal, upload gambar aman, dan terjemahan otomatis ber-cache database.</td>
      </tr>
    </tbody>
  </table>

  <!-- ================= HALAMAN 3: BAGIAN 2, 3, 4 ================= -->
  <div class="page-break"></div>
  <div class="doc-header">
    <div class="doc-header-left">Dokumentasi Website · FIK Universitas Jayabaya</div>
    <div class="doc-header-right">Latar Belakang, Tujuan &amp; Target Pengguna</div>
  </div>

  <div class="sec-head" style="margin-top: 2px;">
    <span class="sec-num">02</span>
    <h2 class="sec-title">Latar Belakang dan Permasalahan yang Ingin Diselesaikan</h2>
  </div>
  <p>
    Di era transformasi digital, website fakultas merupakan wajah pertama yang dilihat calon mahasiswa, mitra industri, dan
    masyarakat. Informasi akademik yang tersebar di banyak media (grup pesan, dokumen PDF terpisah, atau unggahan media sosial
    yang cepat tenggelam) sering kali menyulitkan civitas academica menemukan data resmi secara cepat dan akurat.
  </p>

  <table>
    <thead>
      <tr>
        <th style="width: 28%;">Permasalahan Umum</th>
        <th style="width: 32%;">Dampak bagi Pengguna</th>
        <th>Solusi pada Website Ini</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Informasi akademik tersebar</strong></td>
        <td>Mahasiswa sulit mencari jadwal KRS/UAS, beasiswa, atau tautan SIAKAD &amp; LMS terbaru.</td>
        <td>Satu portal terpadu dengan menu rapi, halaman Kalender Akademik (daftar &amp; kalender + PDF), dan pusat Layanan Digital.</td>
      </tr>
      <tr>
        <td><strong>Pencarian konten lambat</strong></td>
        <td>Pengunjung harus membuka banyak halaman satu per satu untuk menemukan dosen, artikel, atau prospek karier.</td>
        <td>Fitur <strong>Pencarian Global (<code>Ctrl+K</code>)</strong> yang langsung mencari lintas seluruh halaman, berita, kalender, dosen, alumni, dan layanan.</td>
      </tr>
      <tr>
        <td><strong>Pembaruan konten bergantung pada tim IT</strong></td>
        <td>Berita kegiatan, pengumuman, atau jadwal rapat terlambat tayang karena harus mengedit kode program.</td>
        <td><strong>Portal Admin CMS (<code>/admin</code>)</strong> yang mudah digunakan staf non-teknis dengan formulir terstruktur dan pratinjau langsung.</td>
      </tr>
      <tr>
        <td><strong>Keterbatasan aksesibilitas bahasa &amp; SEO</strong></td>
        <td>Pengunjung asing sulit memahami profil fakultas dan halaman sulit ditemukan di Google.</td>
        <td>Pengalih bahasa <strong>Indonesia / Inggris</strong> ber-cache database serta SSR <strong>Next.js 16</strong> lengkap dengan <code>sitemap.xml</code> &amp; JSON-LD.</td>
      </tr>
      <tr>
        <td><strong>Risiko keamanan panel admin &amp; unggahan file</strong></td>
        <td>Panel admin rentan terhadap tebakan password, bot, atau unggahan file berbahaya (SVG/script).</td>
        <td>Proteksi berlapis: <code>scrypt</code>, CAPTCHA 1× pakai, <em>honeypot</em>, <em>rate limiting</em>, validasi <em>magic bytes</em>, CSP sandbox, dan audit log WIB.</td>
      </tr>
    </tbody>
  </table>

  <div class="sec-head">
    <span class="sec-num">03</span>
    <h2 class="sec-title">Tujuan dan Manfaat Website</h2>
  </div>
  <div class="grid-2">
    <div class="card">
      <div class="card-title">Tujuan Pengembangan</div>
      <ul>
        <li>Menyediakan <strong>sumber informasi resmi terpusat</strong> bagi Fakultas Ilmu Komputer dan Prodi S1 Sistem Informasi Universitas Jayabaya.</li>
        <li>Mempermudah pengelolaan konten akademik dan publikasi berita melalui <strong>CMS mandiri</strong> yang aman dan tercatat.</li>
        <li>Meningkatkan <strong>citra digital &amp; daya jangkau SEO</strong> fakultas di mesin pencari melalui arsitektur SSR Next.js 16.</li>
        <li>Memberikan pengalaman pengguna yang <strong>cepat, responsif, dan ramah dwibahasa</strong> di berbagai ukuran layar.</li>
      </ul>
    </div>
    <div class="card">
      <div class="card-title">Manfaat Nyata</div>
      <ul>
        <li><strong>Akses Cepat:</strong> Mahasiswa menemukan kalender akademik, unduhan PDF, beasiswa, dan portal SIAKAD/LMS dalam hitungan detik.</li>
        <li><strong>Transparansi &amp; Reputasi:</strong> Profil dosen, karya penelitian, pengabdian (PKM), dan kisah alumni tampil rapi dan tepercaya.</li>
        <li><strong>Efisiensi Staf:</strong> Admin memperbarui berita, galeri multi-foto, dan jadwal rapat sendiri tanpa mengubah kode sumber.</li>
        <li><strong>Akuntabilitas:</strong> Setiap perubahan data penting tercatat otomatis pada <strong>Audit Log (WIB)</strong> selama 30 hari.</li>
      </ul>
    </div>
  </div>

  <div class="sec-head">
    <span class="sec-num">04</span>
    <h2 class="sec-title">Target Pengguna</h2>
  </div>
  <table>
    <thead>
      <tr>
        <th style="width: 24%;">Kelompok Pengguna</th>
        <th style="width: 34%;">Kebutuhan Utama</th>
        <th>Fitur yang Paling Sering Digunakan</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Calon Mahasiswa &amp; Orang Tua</strong></td>
        <td>Mengenal profil fakultas, akreditasi, prodi S1 Sistem Informasi, prospek karier, beasiswa, dan cara mendaftar.</td>
        <td>Beranda, Profil &amp; Sejarah, S1 Sistem Informasi, Beasiswa, Kontak &amp; Peta Kampus, tautan PMB.</td>
      </tr>
      <tr>
        <td><strong>Mahasiswa Aktif</strong></td>
        <td>Memantau pengumuman, jadwal KRS/UTS/UAS, kegiatan Senat Mahasiswa, serta akses cepat SIAKAD &amp; E-Library.</td>
        <td>Kalender Akademik (+ PDF), Layanan Digital, Artikel &amp; Berita, Galeri Kampus, Senat Mahasiswa, <code>Ctrl+K</code>.</td>
      </tr>
      <tr>
        <td><strong>Dosen &amp; Peneliti</strong></td>
        <td>Menampilkan kepakaran, fokus riset, publikasi ilmiah, dan dokumentasi kegiatan pengabdian masyarakat (PKM).</td>
        <td>Direktori Dosen, Penelitian &amp; Publikasi, SIAKAD Dosen, Kalender Akademik, Agenda Rapat.</td>
      </tr>
      <tr>
        <td><strong>Alumni &amp; Mitra Industri</strong></td>
        <td>Melihat perkembangan fakultas, jejak lulusan, potensi kolaborasi, dan saluran komunikasi resmi sekretariat.</td>
        <td>Ikatan Alumni (IKA FIK), Artikel Prestasi, Prospek Karier Prodi, Kontak Resmi &amp; WhatsApp.</td>
      </tr>
      <tr>
        <td><strong>Staf Admin &amp; Pimpinan</strong></td>
        <td>Mengelola konten website secara mandiri, cepat, aman, serta memantau riwayat perubahan data.</td>
        <td>Portal Admin CMS (<code>/admin</code>), Manajemen Hero, Berita, Galeri, Dosen/Alumni, Audit Log WIB.</td>
      </tr>
    </tbody>
  </table>

  <div class="callout callout-gold">
    <div class="callout-title">Aksesibilitas Inklusif</div>
    Seluruh komponen interaktif menggunakan elemen HTML semantik (<code>&lt;button&gt;</code>, <code>&lt;a&gt;</code>, <code>&lt;nav&gt;</code>,
    <code>&lt;main&gt;</code>), label ARIA yang jelas, dukungan navigasi papan ketik (termasuk <code>Ctrl+K</code> dan <code>Esc</code>),
    serta menghormati preferensi <code>prefers-reduced-motion</code> bagi pengguna yang sensitif terhadap animasi.
  </div>

  <!-- ================= HALAMAN 4: BAGIAN 5 DAFTAR FITUR ================= -->
  <div class="page-break"></div>
  <div class="doc-header">
    <div class="doc-header-left">Dokumentasi Website · FIK Universitas Jayabaya</div>
    <div class="doc-header-right">Daftar Fitur Utama</div>
  </div>

  <div class="sec-head" style="margin-top: 2px;">
    <span class="sec-num">05</span>
    <h2 class="sec-title">Daftar Fitur Utama Website</h2>
  </div>
  <p>
    Seluruh fitur di bawah ini sudah aktif dan terhubung langsung ke basis data PostgreSQL (15 tabel), sehingga perubahan
    yang dilakukan melalui Portal Admin akan otomatis tampil di website publik tanpa perlu melakukan build ulang.
  </p>

  <h3 class="sub-title">A. Daftar Halaman &amp; Fitur Publik (15 Halaman Utama + Detail Artikel)</h3>
  <table class="tbl-compact">
    <thead>
      <tr>
        <th style="width: 22%;">Halaman / Modul</th>
        <th style="width: 17%;">Rute URL</th>
        <th>Fitur &amp; Konten Utama</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Beranda</strong></td>
        <td><code>/</code></td>
        <td>Hero carousel 4 slide (dengan efek ketik <em>typewriter</em> &amp; ringkasan metrik hitung naik), ticker Info Fakultas, Visi–Misi–Tujuan, Sambutan Dekan, Artikel &amp; Berita, Proker &amp; Rapat, Layanan Digital, Kalender, Karosel Alumni, dan Kontak + Peta Kampus.</td>
      </tr>
      <tr>
        <td><strong>Profil &amp; Sejarah</strong></td>
        <td><code>/profil</code></td>
        <td>Sejarah Fakultas Ilmu Komputer sejak AMIK Jayabaya (1996), Visi 2030, Misi, Tujuan, struktur pimpinan, dan fasilitas laboratorium.</td>
      </tr>
      <tr>
        <td><strong>S1 Sistem Informasi</strong></td>
        <td><code>/sistem-informasi</code></td>
        <td>Penjelasan program studi, perbandingan Sistem Informasi vs Ilmu Komputer murni, 144 SKS / 8 semester, konsentrasi, serta daftar prospek karier (seperti ERP, Data Analyst, Audit TI/COBIT).</td>
      </tr>
      <tr>
        <td><strong>Kalender Akademik</strong></td>
        <td><code>/kalender-akademik</code></td>
        <td>Tampilan <strong>Daftar</strong> (kelompok A–E) &amp; tampilan <strong>Kalender</strong>, filter kategori &amp; pencarian kegiatan, tombol <strong>Cetak</strong>, serta ekspor <strong>Unduh PDF</strong> (jsPDF) dengan penghitung jumlah unduhan tersimpan di database.</td>
      </tr>
      <tr>
        <td><strong>Artikel &amp; Berita</strong></td>
        <td><code>/artikel</code> &amp; <code>/artikel/[slug]</code></td>
        <td>Filter tipe (Artikel vs Berita) &amp; kategori (Akademik, Kegiatan, Prestasi, Pengabdian/PKM), pencarian, paginasi, estimasi waktu baca, serta halaman detail SEO-friendly dengan URL unik (<code>slug</code>).</td>
      </tr>
      <tr>
        <td><strong>Galeri Kampus</strong></td>
        <td><code>/galeri</code></td>
        <td>Album dokumentasi <strong>multi-foto</strong> (satu kegiatan memuat beberapa foto sekaligus), filter kategori, dan jendela <em>lightbox</em> dengan navigasi tombol panah.</td>
      </tr>
      <tr>
        <td><strong>Penelitian &amp; Publikasi</strong></td>
        <td><code>/penelitian</code></td>
        <td>Katalog riset, jurnal, dan <strong>Pengabdian Masyarakat (PKM)</strong> yang <strong>tersinkronisasi otomatis</strong> dari artikel berkategori Pengabdian.</td>
      </tr>
      <tr>
        <td><strong>Program Kerja</strong></td>
        <td><code>/proker</code></td>
        <td>Daftar program kerja fakultas lengkap dengan bidang, penanggung jawab, target peserta, foto, dan status (<em>Direncanakan / Berjalan / Terlaksana</em>).</td>
      </tr>
      <tr>
        <td><strong>Agenda Rapat</strong></td>
        <td><code>/rapat</code></td>
        <td>Jadwal rapat pimpinan &amp; fakultas dengan tanggal terurut terbaru, waktu, ruangan, pemimpin rapat, ringkasan agenda, dan status pelaksanaan.</td>
      </tr>
      <tr>
        <td><strong>Dosen &amp; Tendik</strong></td>
        <td><code>/dosen</code></td>
        <td>Direktori profil dosen lengkap dengan NIDN, jabatan, konsentrasi keahlian, pendidikan, fokus riset, foto, dan alamat email.</td>
      </tr>
      <tr>
        <td><strong>Ikatan Alumni</strong></td>
        <td><code>/alumni</code></td>
        <td>Kisah &amp; jejak alumni lintas angkatan, profil pengurus IKA FIK, serta formulir jaringan alumni dengan validasi masukan.</td>
      </tr>
      <tr>
        <td><strong>Layanan Digital</strong></td>
        <td><code>/layanan</code></td>
        <td>Pusat tautan resmi 6 layanan kampus: SIAKAD Mahasiswa, LMS E-Learning, SIAKAD Dosen, E-Library, PMB Jalur Reguler, dan PMB Jalur RPL.</td>
      </tr>
      <tr>
        <td><strong>Beasiswa</strong></td>
        <td><code>/beasiswa</code></td>
        <td>Informasi beasiswa kategori <em>Pemerintah, Pemprov DKI, Yayasan,</em> dan <em>Swasta</em> lengkap dengan manfaat dan syarat utama.</td>
      </tr>
      <tr>
        <td><strong>Senat Mahasiswa</strong></td>
        <td><code>/senat</code></td>
        <td>Profil organisasi kemahasiswaan Fakultas Ilmu Komputer, struktur peran, dan program kegiatan mahasiswa.</td>
      </tr>
      <tr>
        <td><strong>Kontak &amp; Peta</strong></td>
        <td><code>/kontak</code></td>
        <td>Alamat Kampus Pulomas, jam layanan, saluran resmi (Email, WhatsApp, Telepon), akses LRT/TransJakarta, serta <strong>peta interaktif Google Maps Embed (gratis tanpa API Key)</strong>.</td>
      </tr>
    </tbody>
  </table>

  <h3 class="sub-title">B. Fitur Lintas Halaman &amp; Portal Admin CMS (<code>/admin</code>)</h3>
  <div class="grid-2">
    <div class="card card-soft">
      <div class="card-title">Fitur Pintar Lintas Halaman</div>
      <ul>
        <li><strong>Pencarian Global (<code>Ctrl+K</code>):</strong> Modal pencarian cepat dengan sorotan hasil di seluruh artikel, dosen, prospek karier, kalender, proker, rapat, beasiswa, dan layanan.</li>
        <li><strong>Dwibahasa (ID / EN):</strong> Label UI diterjemahkan instan melalui kamus terstruktur, sedangkan konten dinamis diterjemahkan otomatis lalu <strong>di-cache di PostgreSQL</strong>.</li>
        <li><strong>Navigasi Dinamis:</strong> Bar navigasi atas rapi dengan dropdown terkelompok, menu mobile responsif, dan transisi halaman mulus tanpa reload penuh.</li>
      </ul>
    </div>
    <div class="card card-soft">
      <div class="card-title">9 Modul Portal Admin CMS (<code>/admin</code>)</div>
      <ul>
        <li><strong>Ringkasan &amp; Log:</strong> Statistik portal real-time &amp; <strong>Audit Log (WIB)</strong> kedaluwarsa otomatis 30 hari (tidak dapat dihapus manual dari UI).</li>
        <li><strong>Hero Beranda:</strong> Atur teks hero, foto latar, slide artikel pilihan, &amp; slide kustom.</li>
        <li><strong>Artikel &amp; Berita:</strong> CRUD lengkap + dukungan kolom PKM (Ketua &amp; Tahun).</li>
        <li><strong>Galeri Kampus:</strong> Unggah &amp; kelola album multi-foto (validasi file aman).</li>
        <li><strong>Penelitian, Kalender, Proker &amp; Rapat, Dosen &amp; Alumni, Beasiswa,</strong> serta <strong>Pengaturan &amp; Manajemen Akun Admin</strong> (khusus Akun Master).</li>
      </ul>
    </div>
  </div>

  <!-- ================= HALAMAN 5: PRATINJAU VISUAL ================= -->
  <div class="page-break"></div>
  <div class="doc-header">
    <div class="doc-header-left">Dokumentasi Website · FIK Universitas Jayabaya</div>
    <div class="doc-header-right">Pratinjau Antarmuka Website</div>
  </div>

  <div class="sec-head" style="margin-top: 2px;">
    <span class="sec-num">◎</span>
    <h2 class="sec-title">Pratinjau Visual Antarmuka Website</h2>
  </div>
  <p>
    Berikut adalah tangkapan layar asli dari website yang sedang berjalan pada <strong>Next.js 16 (App Router)</strong>
    dan terhubung ke basis data PostgreSQL. Seluruh halaman dirancang konsisten dengan identitas visual biru tua dan emas
    Universitas Jayabaya.
  </p>

  <div class="shot-grid">
    <div class="shot-card">
      <img src="{shot_home}" alt="Tampilan Beranda Fakultas Ilmu Komputer Universitas Jayabaya" />
      <div class="shot-cap">
        <strong>1. Beranda Utama (<code>/</code>)</strong>
        <span>Hero carousel interaktif, bar navigasi dwibahasa, pencarian global <code>Ctrl+K</code>, serta pengantar Kampus Pulomas.</span>
      </div>
    </div>
    <div class="shot-card">
      <img src="{shot_prodi}" alt="Tampilan Program Studi S1 Sistem Informasi" />
      <div class="shot-cap">
        <strong>2. Program Studi S1 Sistem Informasi (<code>/sistem-informasi</code>)</strong>
        <span>Kartu ringkasan gelar (S.Kom., 144 SKS, akreditasi) dan perbandingan fokus Sistem Informasi vs Ilmu Komputer murni.</span>
      </div>
    </div>
    <div class="shot-card">
      <img src="{shot_kalender}" alt="Tampilan Kalender Akademik Semester Genap TA 2026/2027" />
      <div class="shot-cap">
        <strong>3. Kalender Akademik (<code>/kalender-akademik</code>)</strong>
        <span>Mode Daftar &amp; Kalender, filter kelompok A–E, pencarian jadwal, cetak, serta unduhan PDF berpenghitung otomatis.</span>
      </div>
    </div>
    <div class="shot-card">
      <img src="{shot_admin}" alt="Tampilan Login Portal Admin CMS" />
      <div class="shot-cap">
        <strong>4. Halaman Login Portal Admin (<code>/admin</code>)</strong>
        <span>Layar khusus tanpa navbar publik, dilengkapi kode verifikasi keamanan (CAPTCHA) sekali pakai yang kedaluwarsa 3 menit.</span>
      </div>
    </div>
  </div>

  <div class="callout" style="margin-top: 10px;">
    <div class="callout-title">Catatan Pengumpulan Screenshot Lengkap</div>
    Tangkapan layar beresolusi penuh tambahan untuk halaman lainnya (Profil, Artikel &amp; Berita, Galeri, Penelitian, Dosen,
    Alumni, Layanan Digital, Beasiswa, Senat Mahasiswa, Kontak &amp; Peta Kampus, serta tampilan dalam Dashboard Admin)
    akan dikumpulkan secara terpisah di dalam folder <code>04_Screenshot/</code> sesuai struktur pengumpulan lomba.
  </div>

  <h3 class="sub-title">Konsistensi Desain &amp; Responsivitas</h3>
  <div class="grid-3">
    <div class="card card-navy">
      <div class="card-title">Palet Warna Resmi</div>
      <p>Biru Tua <code>#071436</code> &amp; <code>#0e296b</code> sebagai warna utama identitas akademik, dipadukan Emas <code>#ffb72b</code> untuk penekanan tombol aksi (CTA) dan aksen judul.</p>
    </div>
    <div class="card card-soft">
      <div class="card-title">Hierarki Tipografi</div>
      <p>Ukuran judul, subjudul, paragraf, dan angka tabular (<code>tabular-nums</code>) dibedakan tegas agar mudah dipindai pada layar desktop maupun ponsel.</p>
    </div>
    <div class="card card-soft">
      <div class="card-title">Mobile-First &amp; Bersih</div>
      <p>Seluruh grid kartu, tabel kalender, navigasi, dan modal otomatis menyesuaikan lebar layar (390px hingga 1440px+) tanpa teks terpotong.</p>
    </div>
  </div>

  <!-- ================= HALAMAN 6: BAGIAN 6 TEKNOLOGI ================= -->
  <div class="page-break"></div>
  <div class="doc-header">
    <div class="doc-header-left">Dokumentasi Website · FIK Universitas Jayabaya</div>
    <div class="doc-header-right">Teknologi &amp; Framework</div>
  </div>

  <div class="sec-head" style="margin-top: 2px;">
    <span class="sec-num">06</span>
    <h2 class="sec-title">Teknologi dan Framework yang Digunakan</h2>
  </div>
  <p>
    Website ini dibangun dengan tumpukan teknologi (<em>tech stack</em>) modern yang stabil, aman, dan direkomendasikan untuk
    portal institusi pendidikan masa kini:
  </p>

  <table>
    <thead>
      <tr>
        <th style="width: 22%;">Lapisan / Kategori</th>
        <th style="width: 24%;">Teknologi &amp; Versi</th>
        <th>Peran &amp; Alasan Pemilihan</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Framework Utama (Full-Stack)</strong></td>
        <td><strong>Next.js 16.5.3</strong><br /><span class="badge badge-navy">App Router + Turbopack</span></td>
        <td>Menyediakan <em>Server-Side Rendering</em> (SSR), metadata SEO otomatis per halaman, <code>sitemap.xml</code>, <code>robots.txt</code>, serta Route Handlers API dalam satu proyek terpadu yang cepat dan stabil.</td>
      </tr>
      <tr>
        <td><strong>Pustaka Antarmuka (UI)</strong></td>
        <td><strong>React 19.3.1</strong> + <strong>TypeScript</strong></td>
        <td>Membangun komponen modular yang mudah dirawat dan meminimalkan bug runtime berkat pengecekan tipe data statis (<code>tsc --noEmit</code>).</td>
      </tr>
      <tr>
        <td><strong>Styling &amp; Desain</strong></td>
        <td><strong>Tailwind CSS v4</strong><br /><span class="badge badge-slate">Lucide Icons · Motion</span></td>
        <td>Mempercepat penyusunan tata letak responsif yang konsisten, ikon vektor tajam (<code>lucide-react</code>), serta animasi transisi halus dan ringan (<code>motion</code>).</td>
      </tr>
      <tr>
        <td><strong>ORM &amp; Kueri Database</strong></td>
        <td><strong>Drizzle ORM 0.45.4</strong><br /><span class="badge badge-slate">pg · drizzle-kit</span></td>
        <td>Mendefinisikan skema 15 tabel secara aman bertipe TypeScript serta mencegah <em>SQL Injection</em> melalui kueri berparameter otomatis.</td>
      </tr>
      <tr>
        <td><strong>Basis Data (Database)</strong></td>
        <td><strong>PostgreSQL 15+</strong><br /><span class="badge badge-green">15 Tabel Relasional</span></td>
        <td>Database relasional berstandar industri yang andal, mendukung tipe <code>JSONB</code> untuk array foto/keahlian, foreign key, dan konsistensi transaksi ACID. <em>(Cadangan skema MySQL juga disediakan di <code>02_Database/database.sql</code>.)</em></td>
      </tr>
      <tr>
        <td><strong>Pembuatan Dokumen PDF</strong></td>
        <td><strong>jsPDF 4.2</strong> &amp; <strong>AutoTable 5</strong></td>
        <td>Menghasilkan file PDF Kalender Akademik resmi langsung dari data terbaru di browser tanpa memerlukan server tambahan.</td>
      </tr>
      <tr>
        <td><strong>Peta Lokasi Kampus</strong></td>
        <td><strong>Google Maps Embed (<code>iframe</code>)</strong></td>
        <td>Menampilkan lokasi interaktif Kampus Pulomas dan tautan petunjuk arah secara <strong>100% gratis tanpa API Key</strong> maupun risiko batas kuota.</td>
      </tr>
      <tr>
        <td><strong>Autentikasi &amp; Keamanan</strong></td>
        <td><strong>Node.js <code>crypto</code></strong> (<code>scrypt</code> + HMAC)<br /><span class="badge badge-gold">Opsional: Firebase Auth</span></td>
        <td>Hash kata sandi dengan salt unik (<code>scrypt</code>), token sesi bertanda tangan, perbandingan <em>constant-time</em>, CAPTCHA 1× pakai, dan pembatasan percobaan gagal.</td>
      </tr>
      <tr>
        <td><strong>Pengujian Otomatis</strong></td>
        <td><strong>Node Test Runner + <code>tsx</code></strong></td>
        <td>Menjalankan 53 skenario uji otomatis untuk routing, pencarian, validasi payload, filter, koneksi database SSL, validasi <code>APP_URL</code>, keamanan autentikasi, dan terjemahan.</td>
      </tr>
      <tr>
        <td><strong>Rekomendasi Deploy &amp; Edge</strong></td>
        <td><strong>Cloudflare</strong> (DNS, SSL, WAF)</td>
        <td>Ketika dipublikasikan secara online, Cloudflare direkomendasikan di depan server Next.js untuk SSL/HTTPS gratis, caching aset statis, dan perlindungan DDoS.</td>
      </tr>
    </tbody>
  </table>

  <h3 class="sub-title">Mengapa Memilih Next.js + PostgreSQL untuk Website Fakultas?</h3>
  <div class="grid-2">
    <div class="card card-soft">
      <div class="card-title">Keunggulan bagi Pengunjung &amp; Google (SEO)</div>
      <p>Berbeda dengan aplikasi SPA murni yang hanya mengirim halaman kosong ke mesin pencari, Next.js App Router mengirimkan HTML lengkap beserta judul, deskripsi, OpenGraph, dan data terstruktur (JSON-LD <code>CollegeOrUniversity</code>) sejak server merespons.</p>
    </div>
    <div class="card card-soft">
      <div class="card-title">Keunggulan bagi Pengembang &amp; Juri</div>
      <p>Kode frontend, backend API, validasi keamanan, skema database, dan pengujian berada dalam satu repositori TypeScript yang rapi dan mudah dijalankan di komputer lokal hanya dengan <code>npm install</code> dan <code>npm run dev</code>.</p>
    </div>
  </div>

  <!-- ================= HALAMAN 7: BAGIAN 7 ARSITEKTUR ================= -->
  <div class="page-break"></div>
  <div class="doc-header">
    <div class="doc-header-left">Dokumentasi Website · FIK Universitas Jayabaya</div>
    <div class="doc-header-right">Arsitektur &amp; Diagram Sistem</div>
  </div>

  <div class="sec-head" style="margin-top: 2px;">
    <span class="sec-num">07</span>
    <h2 class="sec-title">Arsitektur dan Diagram Sistem</h2>
  </div>
  <p>
    Aplikasi menggunakan arsitektur <strong>Full-Stack Terpadu (Monolith Modern)</strong> berbasis Next.js 16 App Router.
    Seluruh permintaan halaman publik maupun panggilan API melewati lapisan keamanan sebelum menyentuh basis data PostgreSQL
    atau penyimpanan berkas gambar.
  </p>

  <div class="diagram-box">
    <svg viewBox="0 0 760 285" width="100%" xmlns="http://www.w3.org/2000/svg" style="display:block;font-family:'Segoe UI',Arial,sans-serif;">
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0e296b" />
        </marker>
        <marker id="arrG" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#d97706" />
        </marker>
      </defs>

      <!-- Layer Backgrounds -->
      <rect x="10" y="12" width="132" height="258" rx="10" fill="#eef4fc" stroke="#93c5fd" stroke-width="1.2" />
      <text x="76" y="30" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0e296b">PENGGUNA &amp; BROWSER</text>

      <rect x="165" y="12" width="96" height="258" rx="10" fill="#fffbeb" stroke="#fcd34d" stroke-width="1.2" />
      <text x="213" y="30" text-anchor="middle" font-size="9" font-weight="800" fill="#92400e">EDGE / HEADERS</text>

      <rect x="285" y="12" width="245" height="258" rx="10" fill="#071436" stroke="#0e296b" stroke-width="1.5" />
      <text x="407" y="30" text-anchor="middle" font-size="9.5" font-weight="800" fill="#ffb72b">NEXT.JS 16 APP ROUTER (PORT 3000)</text>

      <rect x="556" y="12" width="194" height="258" rx="10" fill="#f0fdf4" stroke="#86efac" stroke-width="1.2" />
      <text x="653" y="30" text-anchor="middle" font-size="9.5" font-weight="800" fill="#166534">DATA &amp; LAYANAN LUAR</text>

      <!-- Pengguna Boxes -->
      <rect x="22" y="52" width="108" height="58" rx="7" fill="#ffffff" stroke="#3b82f6" stroke-width="1.1" />
      <text x="76" y="73" text-anchor="middle" font-size="9.5" font-weight="700" fill="#071436">Pengunjung Publik</text>
      <text x="76" y="87" text-anchor="middle" font-size="7.5" fill="#475569">Mahasiswa, Dosen,</text>
      <text x="76" y="98" text-anchor="middle" font-size="7.5" fill="#475569">Alumni, Calon Mhs</text>

      <rect x="22" y="128" width="108" height="58" rx="7" fill="#ffffff" stroke="#d97706" stroke-width="1.1" />
      <text x="76" y="149" text-anchor="middle" font-size="9.5" font-weight="700" fill="#071436">Admin / Operator</text>
      <text x="76" y="163" text-anchor="middle" font-size="7.5" fill="#475569">Kelola CMS /admin</text>
      <text x="76" y="174" text-anchor="middle" font-size="7.5" fill="#475569">(Master &amp; Admin)</text>

      <rect x="22" y="204" width="108" height="48" rx="7" fill="#ffffff" stroke="#64748b" stroke-width="1.1" />
      <text x="76" y="224" text-anchor="middle" font-size="9" font-weight="700" fill="#071436">Crawler / Google</text>
      <text x="76" y="238" text-anchor="middle" font-size="7.4" fill="#475569">sitemap · robots · SEO</text>

      <!-- Edge Boxes -->
      <rect x="176" y="64" width="74" height="72" rx="7" fill="#ffffff" stroke="#d97706" stroke-width="1" />
      <text x="213" y="84" text-anchor="middle" font-size="8.2" font-weight="800" fill="#92400e">Cloudflare*</text>
      <text x="213" y="97" text-anchor="middle" font-size="7" fill="#475569">HTTPS / SSL</text>
      <text x="213" y="108" text-anchor="middle" font-size="7" fill="#475569">DNS &amp; Cache</text>
      <text x="213" y="119" text-anchor="middle" font-size="7" fill="#475569">Anti-DDoS</text>

      <rect x="176" y="156" width="74" height="72" rx="7" fill="#ffffff" stroke="#0e296b" stroke-width="1" />
      <text x="213" y="174" text-anchor="middle" font-size="7.8" font-weight="800" fill="#0e296b">HTTP Headers</text>
      <text x="213" y="187" text-anchor="middle" font-size="6.8" fill="#475569">nosniff</text>
      <text x="213" y="198" text-anchor="middle" font-size="6.8" fill="#475569">Referrer-Policy</text>
      <text x="213" y="209" text-anchor="middle" font-size="6.8" fill="#475569">CSP sandbox</text>
      <text x="213" y="220" text-anchor="middle" font-size="6.8" fill="#475569">no-store API</text>

      <!-- Next.js Boxes -->
      <rect x="300" y="48" width="215" height="58" rx="7" fill="#132b6b" stroke="#60a5fa" stroke-width="1" />
      <text x="407" y="66" text-anchor="middle" font-size="9.2" font-weight="800" fill="#ffffff">Lapisan Presentasi (SSR + React 19)</text>
      <text x="407" y="80" text-anchor="middle" font-size="7.4" fill="#dbeafe">layout.tsx · [[...slug]]/page.tsx · PortalClientApp</text>
      <text x="407" y="92" text-anchor="middle" font-size="7.2" fill="#93c5fd">generateMetadata · JSON-LD · sitemap.ts · robots.ts</text>

      <rect x="300" y="122" width="215" height="62" rx="7" fill="#132b6b" stroke="#fbbf24" stroke-width="1.1" />
      <text x="407" y="140" text-anchor="middle" font-size="9.2" font-weight="800" fill="#ffb72b">API Route Handlers (/api/**)</text>
      <text x="407" y="153" text-anchor="middle" font-size="7.3" fill="#e2e8f0">/api/portal-data · /api/translate · /api/calendar/download</text>
      <text x="407" y="165" text-anchor="middle" font-size="7.3" fill="#e2e8f0">/api/auth/* (CAPTCHA, master-login, setup)</text>
      <text x="407" y="177" text-anchor="middle" font-size="7.3" fill="#fde68a">/api/admin/* · /api/admin/upload-image</text>

      <rect x="300" y="198" width="102" height="54" rx="7" fill="#1e3a8a" stroke="#93c5fd" stroke-width="0.9" />
      <text x="351" y="216" text-anchor="middle" font-size="8" font-weight="800" fill="#ffffff">Keamanan &amp; Validasi</text>
      <text x="351" y="228" text-anchor="middle" font-size="6.8" fill="#dbeafe">scrypt · Token Sesi</text>
      <text x="351" y="239" text-anchor="middle" font-size="6.8" fill="#dbeafe">Rate Limit · Magic Bytes</text>

      <rect x="413" y="198" width="102" height="54" rx="7" fill="#1e3a8a" stroke="#86efac" stroke-width="0.9" />
      <text x="464" y="216" text-anchor="middle" font-size="8" font-weight="800" fill="#ffffff">Drizzle ORM Repo</text>
      <text x="464" y="228" text-anchor="middle" font-size="6.8" fill="#dbeafe">src/db/portalRepo.ts</text>
      <text x="464" y="239" text-anchor="middle" font-size="6.8" fill="#dbeafe">src/db/schema.ts</text>

      <!-- Data & External Boxes -->
      <rect x="570" y="48" width="166" height="72" rx="7" fill="#ffffff" stroke="#16a34a" stroke-width="1.3" />
      <text x="653" y="68" text-anchor="middle" font-size="9.5" font-weight="800" fill="#166534">PostgreSQL 15+</text>
      <text x="653" y="82" text-anchor="middle" font-size="7.6" fill="#334155">db_fasilkom_jayabaya</text>
      <text x="653" y="95" text-anchor="middle" font-size="7.2" fill="#475569">15 Tabel Relasional · UTC/WIB</text>
      <text x="653" y="107" text-anchor="middle" font-size="7.1" fill="#16a34a" font-weight="700">Pool pg (max: 10 koneksi)</text>

      <rect x="570" y="136" width="166" height="52" rx="7" fill="#ffffff" stroke="#0e296b" stroke-width="1" />
      <text x="653" y="155" text-anchor="middle" font-size="8.6" font-weight="800" fill="#071436">Penyimpanan Media Aman</text>
      <text x="653" y="168" text-anchor="middle" font-size="7.1" fill="#475569">/uploads/[filename] (maks 4 MB)</text>
      <text x="653" y="179" text-anchor="middle" font-size="6.9" fill="#64748b">Allowlist: JPG, PNG, WebP</text>

      <rect x="570" y="204" width="166" height="48" rx="7" fill="#ffffff" stroke="#64748b" stroke-width="1" />
      <text x="653" y="223" text-anchor="middle" font-size="8.5" font-weight="800" fill="#071436">Layanan Eksternal Gratis</text>
      <text x="653" y="236" text-anchor="middle" font-size="7" fill="#475569">Google Maps iframe · Tautan SIAKAD/PMB</text>

      <!-- Arrows -->
      <line x1="130" y1="81" x2="174" y2="92" stroke="#0e296b" stroke-width="1.4" marker-end="url(#arr)" />
      <line x1="130" y1="157" x2="174" y2="178" stroke="#d97706" stroke-width="1.4" marker-end="url(#arrG)" />
      <line x1="130" y1="228" x2="174" y2="205" stroke="#0e296b" stroke-width="1.2" marker-end="url(#arr)" />

      <line x1="250" y1="95" x2="298" y2="78" stroke="#0e296b" stroke-width="1.4" marker-end="url(#arr)" />
      <line x1="250" y1="185" x2="298" y2="155" stroke="#d97706" stroke-width="1.4" marker-end="url(#arrG)" />

      <line x1="407" y1="106" x2="407" y2="120" stroke="#93c5fd" stroke-width="1.3" marker-end="url(#arr)" />
      <line x1="351" y1="184" x2="351" y2="196" stroke="#fbbf24" stroke-width="1.3" marker-end="url(#arrG)" />
      <line x1="464" y1="184" x2="464" y2="196" stroke="#86efac" stroke-width="1.3" marker-end="url(#arr)" />

      <line x1="515" y1="215" x2="568" y2="92" stroke="#0e296b" stroke-width="1.5" marker-end="url(#arr)" />
      <line x1="515" y1="158" x2="568" y2="162" stroke="#0e296b" stroke-width="1.4" marker-end="url(#arr)" />
      <line x1="515" y1="78" x2="568" y2="225" stroke="#64748b" stroke-width="1.1" stroke-dasharray="4 3" marker-end="url(#arr)" />
    </svg>
    <div class="diagram-cap">Gambar 1. Arsitektur sistem full-stack Website Fakultas Ilmu Komputer Universitas Jayabaya (*Cloudflare aktif saat deploy publik).</div>
  </div>

  <h3 class="sub-title">Alur Keamanan Login &amp; Pengelolaan Konten Admin (<code>/admin</code>)</h3>
  <div class="diagram-box">
    <svg viewBox="0 0 760 88" width="100%" xmlns="http://www.w3.org/2000/svg" style="display:block;font-family:'Segoe UI',Arial,sans-serif;">
      <defs>
        <marker id="arr2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0e296b" />
        </marker>
      </defs>
      <g transform="translate(8,14)">
        <rect width="108" height="58" rx="8" fill="#0e296b" />
        <text x="54" y="23" text-anchor="middle" font-size="8.2" font-weight="800" fill="#ffb72b">1. CAPTCHA</text>
        <text x="54" y="36" text-anchor="middle" font-size="7" fill="#ffffff">Kode 1× pakai</text>
        <text x="54" y="47" text-anchor="middle" font-size="6.8" fill="#bae6fd">kedaluwarsa 3 mnt</text>
      </g>
      <line x1="118" y1="43" x2="132" y2="43" stroke="#0e296b" stroke-width="1.6" marker-end="url(#arr2)" />

      <g transform="translate(135,14)">
        <rect width="108" height="58" rx="8" fill="#1e3a8a" />
        <text x="54" y="23" text-anchor="middle" font-size="8.2" font-weight="800" fill="#ffb72b">2. ANTI-BOT</text>
        <text x="54" y="36" text-anchor="middle" font-size="7" fill="#ffffff">Honeypot +</text>
        <text x="54" y="47" text-anchor="middle" font-size="6.8" fill="#bae6fd">Rate Limit login</text>
      </g>
      <line x1="245" y1="43" x2="259" y2="43" stroke="#0e296b" stroke-width="1.6" marker-end="url(#arr2)" />

      <g transform="translate(262,14)">
        <rect width="108" height="58" rx="8" fill="#0e296b" />
        <text x="54" y="23" text-anchor="middle" font-size="8.2" font-weight="800" fill="#ffb72b">3. VERIFIKASI</text>
        <text x="54" y="36" text-anchor="middle" font-size="7" fill="#ffffff">Hash scrypt +</text>
        <text x="54" y="47" text-anchor="middle" font-size="6.8" fill="#bae6fd">constant-time</text>
      </g>
      <line x1="372" y1="43" x2="386" y2="43" stroke="#0e296b" stroke-width="1.6" marker-end="url(#arr2)" />

      <g transform="translate(389,14)">
        <rect width="108" height="58" rx="8" fill="#1e3a8a" />
        <text x="54" y="23" text-anchor="middle" font-size="8.2" font-weight="800" fill="#ffb72b">4. TOKEN SESI</text>
        <text x="54" y="36" text-anchor="middle" font-size="7" fill="#ffffff">Signed token</text>
        <text x="54" y="47" text-anchor="middle" font-size="6.8" fill="#bae6fd">aktif 12 jam + pwdVer</text>
      </g>
      <line x1="499" y1="43" x2="513" y2="43" stroke="#0e296b" stroke-width="1.6" marker-end="url(#arr2)" />

      <g transform="translate(516,14)">
        <rect width="108" height="58" rx="8" fill="#0e296b" />
        <text x="54" y="23" text-anchor="middle" font-size="8.2" font-weight="800" fill="#ffb72b">5. OTORISASI</text>
        <text x="54" y="36" text-anchor="middle" font-size="7" fill="#ffffff">Peran ketat:</text>
        <text x="54" y="47" text-anchor="middle" font-size="6.8" fill="#bae6fd">master / admin / viewer</text>
      </g>
      <line x1="626" y1="43" x2="640" y2="43" stroke="#0e296b" stroke-width="1.6" marker-end="url(#arr2)" />

      <g transform="translate(643,14)">
        <rect width="108" height="58" rx="8" fill="#166534" />
        <text x="54" y="23" text-anchor="middle" font-size="8.2" font-weight="800" fill="#fef08a">6. AUDIT LOG</text>
        <text x="54" y="36" text-anchor="middle" font-size="7" fill="#ffffff">Tercatat (WIB)</text>
        <text x="54" y="47" text-anchor="middle" font-size="6.8" fill="#dcfce7">retensi 30 hari</text>
      </g>
    </svg>
    <div class="diagram-cap">Gambar 2. Alur autentikasi dan otorisasi berlapis pada Portal Admin CMS (<code>/admin</code>).</div>
  </div>

  <h3 class="sub-title">Ringkasan Struktur Direktori Proyek (<code>01_Source_Code/</code>)</h3>
  <pre>01_Source_Code/
├── next.config.ts              # Konfigurasi Next.js, security headers & devIndicators: false
├── scripts/dev-server.mjs      # Peluncur dev server lintas-platform (Win/Mac/Linux)
├── public/images/              # Aset statis kampus (logo, gedung, laboratorium)
└── src/
    ├── app/                    # App Router (layout, [[...slug]], robots, sitemap)
    │   ├── api/                # API portal, translate, calendar, auth, admin, upload
    │   └── uploads/[filename]/ # Penyaji unggahan aman (allowlist + CSP sandbox)
    ├── components/             # UI publik (Hero, Home, Prodi, Kalender, Galeri, Kontak)
    │   └── admin/              # 9 modul tab CMS Portal Admin
    ├── data/                   # Data awal resmi Fakultas Ilmu Komputer Unjaya
    ├── db/                     # Skema Drizzle (15 tabel), pool PG, repo & seed
    ├── lib/                    # Helper otorisasi API Next.js & autentikasi
    └── utils/                  # Logika murni (scrypt, validasi, WIB, cari) + *.test.ts</pre>

  <!-- ================= HALAMAN 8: BAGIAN 8 STRUKTUR DATABASE (ERD) ================= -->
  <div class="page-break"></div>
  <div class="doc-header">
    <div class="doc-header-left">Dokumentasi Website · FIK Universitas Jayabaya</div>
    <div class="doc-header-right">Struktur Database PostgreSQL (1/2)</div>
  </div>

  <div class="sec-head" style="margin-top: 2px;">
    <span class="sec-num">08</span>
    <h2 class="sec-title">Struktur Database (PostgreSQL — 15 Tabel)</h2>
  </div>
  <p>
    Basis data utama bernama <strong><code>db_fasilkom_jayabaya</code></strong> pada <strong>PostgreSQL 15+</strong> (skema aktif
    didefinisikan di <code>src/db/schema.ts</code> dan diekspor siap pakai di <code>02_Database/database_postgresql.sql</code>).
    Sesi koneksi PostgreSQL dipaksa memakai zona waktu <strong>UTC</strong> sehingga penyimpanan waktu konsisten dan dikonversi
    akurat ke <strong>WIB (Asia/Jakarta, UTC+7)</strong> saat ditampilkan di halaman Admin.
  </p>

  <h3 class="sub-title">Diagram Relasi Antar Tabel (ERD Ringkas)</h3>
  <div class="diagram-box">
    <svg viewBox="0 0 760 280" width="100%" xmlns="http://www.w3.org/2000/svg" style="display:block;font-family:'Segoe UI',Arial,sans-serif;">
      <!-- Relasi Lines -->
      <path d="M 192 84 L 258 64" stroke="#0e296b" stroke-width="1.6" fill="none" />
      <path d="M 192 104 L 258 148" stroke="#0e296b" stroke-width="1.6" fill="none" />
      <path d="M 192 124 L 258 228" stroke="#0e296b" stroke-width="1.6" fill="none" />

      <text x="215" y="66" font-size="7.2" font-weight="700" fill="#0e296b">1 : N</text>
      <text x="215" y="128" font-size="7.2" font-weight="700" fill="#0e296b">1 : N</text>
      <text x="215" y="192" font-size="7.2" font-weight="700" fill="#0e296b">1 : N</text>

      <!-- Tabel users -->
      <rect x="18" y="42" width="174" height="122" rx="8" fill="#071436" stroke="#ffb72b" stroke-width="1.6" />
      <rect x="18" y="42" width="174" height="24" rx="8" fill="#0e296b" />
      <text x="105" y="58" text-anchor="middle" font-size="9" font-weight="800" fill="#ffb72b">users (PK: id)</text>
      <text x="28" y="81" font-size="7.5" fill="#e2e8f0">• uid (UNIQUE) · email (UNIQUE)</text>
      <text x="28" y="95" font-size="7.5" fill="#e2e8f0">• display_name · photo_url</text>
      <text x="28" y="109" font-size="7.5" fill="#fde68a">• password_hash (scrypt)</text>
      <text x="28" y="123" font-size="7.5" fill="#e2e8f0">• role (admin / viewer)</text>
      <text x="28" y="137" font-size="7.5" fill="#93c5fd">• created_at · updated_at</text>
      <text x="28" y="152" font-size="6.8" fill="#94a3b8">ON DELETE SET NULL ke tabel anak</text>

      <!-- Tabel Berelasi FK -->
      <rect x="258" y="22" width="212" height="78" rx="7" fill="#ffffff" stroke="#0e296b" stroke-width="1.2" />
      <rect x="258" y="22" width="212" height="21" rx="7" fill="#dbeafe" />
      <text x="364" y="36" text-anchor="middle" font-size="8.4" font-weight="800" fill="#0e296b">articles</text>
      <text x="268" y="56" font-size="7.2" fill="#334155">PK id · UNIQUE external_id, slug</text>
      <text x="268" y="69" font-size="7.2" fill="#334155">judul, tipe, kategori, isi, foto, status</text>
      <text x="268" y="82" font-size="7.2" fill="#0e296b" font-weight="700">FK updated_by_user_id → users.id</text>
      <text x="268" y="93" font-size="6.8" fill="#64748b">+ ketua_pelaksana, tahun_pkm (PKM)</text>

      <rect x="258" y="114" width="212" height="68" rx="7" fill="#ffffff" stroke="#0e296b" stroke-width="1.2" />
      <rect x="258" y="114" width="212" height="21" rx="7" fill="#dbeafe" />
      <text x="364" y="128" text-anchor="middle" font-size="8.4" font-weight="800" fill="#0e296b">faculty_settings</text>
      <text x="268" y="148" font-size="7.2" fill="#334155">PK id · UNIQUE setting_key</text>
      <text x="268" y="161" font-size="7.2" fill="#334155">payload (JSONB: Hero, Profil, Statistik)</text>
      <text x="268" y="174" font-size="7.2" fill="#0e296b" font-weight="700">FK updated_by_user_id → users.id</text>

      <rect x="258" y="196" width="212" height="68" rx="7" fill="#ffffff" stroke="#d97706" stroke-width="1.3" />
      <rect x="258" y="196" width="212" height="21" rx="7" fill="#fef3c7" />
      <text x="364" y="210" text-anchor="middle" font-size="8.4" font-weight="800" fill="#92400e">admin_activity_logs</text>
      <text x="268" y="230" font-size="7.2" fill="#334155">PK id · actor_email, action, module</text>
      <text x="268" y="243" font-size="7.2" fill="#334155">target_label, created_at (retensi 30 hr)</text>
      <text x="268" y="256" font-size="7.2" fill="#92400e" font-weight="700">FK actor_user_id → users.id</text>

      <!-- Kelompok Tabel Mandiri -->
      <rect x="498" y="22" width="246" height="76" rx="7" fill="#f8fafc" stroke="#64748b" stroke-width="1" />
      <text x="510" y="39" font-size="8.2" font-weight="800" fill="#071436">Klaster Konten &amp; Publikasi</text>
      <text x="510" y="54" font-size="7.3" fill="#334155">• announcements (ticker &amp; info resmi)</text>
      <text x="510" y="67" font-size="7.3" fill="#334155">• gallery_items (album multi-foto JSONB)</text>
      <text x="510" y="80" font-size="7.3" fill="#334155">• research_items (riset, jurnal, PKM)</text>

      <rect x="498" y="110" width="246" height="76" rx="7" fill="#f8fafc" stroke="#64748b" stroke-width="1" />
      <text x="510" y="127" font-size="8.2" font-weight="800" fill="#071436">Klaster Akademik &amp; Tata Kelola</text>
      <text x="510" y="142" font-size="7.3" fill="#334155">• academic_calendar_events (bagian A–E)</text>
      <text x="510" y="155" font-size="7.3" fill="#334155">• work_programs (program kerja fakultas)</text>
      <text x="510" y="168" font-size="7.3" fill="#334155">• meeting_agendas (jadwal rapat)</text>

      <rect x="498" y="198" width="246" height="66" rx="7" fill="#f8fafc" stroke="#64748b" stroke-width="1" />
      <text x="510" y="215" font-size="8.2" font-weight="800" fill="#071436">Klaster SDM, Alumni &amp; Sistem</text>
      <text x="510" y="230" font-size="7.3" fill="#334155">• lecturers · alumni_stories · scholarships</text>
      <text x="510" y="244" font-size="7.3" fill="#334155">• content_translations (cache EN)</text>
      <text x="510" y="256" font-size="7.3" fill="#334155">• portal_counters (unduhan PDF)</text>
    </svg>
    <div class="diagram-cap">Gambar 3. Diagram Relasi Entitas (ERD) seluruh 15 tabel aktif pada PostgreSQL <code>db_fasilkom_jayabaya</code>.</div>
  </div>

  <div class="callout">
    <div class="callout-title">Catatan Penting File di Folder <code>02_Database/</code></div>
    Website Next.js ini menggunakan file utama <strong><code>02_Database/database_postgresql.sql</code></strong> (format <strong>PostgreSQL 15+</strong>,
    15 tabel identik dengan <code>src/db/schema.ts</code>). File cadangan <code>02_Database/database.sql</code> disediakan hanya
    untuk kompatibilitas phpMyAdmin / MySQL jika lingkungan pengujian hanya memiliki MySQL/MariaDB.
  </div>

  <h3 class="sub-title">Strategi Integritas Data &amp; Performa</h3>
  <div class="grid-3">
    <div class="card card-soft">
      <div class="card-title">Kunci Unik Anti-Duplikat</div>
      <p>Setiap entitas konten memakai <code>external_id</code> unik (dan <code>slug</code> unik pada <code>articles</code>) sehingga proses <em>seed</em> maupun pembaruan tidak menimbulkan data ganda.</p>
    </div>
    <div class="card card-soft">
      <div class="card-title">Fleksibilitas <code>JSONB</code></div>
      <p>Daftar keahlian dosen, album multi-foto galeri, manfaat/syarat beasiswa, dan konfigurasi hero disimpan terstruktur dalam kolom <code>JSONB</code> agar ringan di-query.</p>
    </div>
    <div class="card card-soft">
      <div class="card-title">Cache Terjemahan</div>
      <p>Tabel <code>content_translations</code> menyimpan hasil terjemahan berdasarkan <code>source_hash</code> agar terjemahan bahasa Inggris tidak memanggil layanan eksternal berulang kali.</p>
    </div>
  </div>

  <!-- ================= HALAMAN 9: BAGIAN 8 DAFTAR LENGKAP 15 TABEL ================= -->
  <div class="page-break"></div>
  <div class="doc-header">
    <div class="doc-header-left">Dokumentasi Website · FIK Universitas Jayabaya</div>
    <div class="doc-header-right">Struktur Database PostgreSQL (2/2)</div>
  </div>

  <h3 class="sub-title" style="margin-top: 2px;">Referensi Lengkap Seluruh 15 Tabel (<code>src/db/schema.ts</code>)</h3>
  <p>Tabel berikut merinci seluruh 15 tabel aktif beserta kolom kunci, tipe data khusus, dan perannya di dalam website:</p>

  <table class="tbl-compact">
    <thead>
      <tr>
        <th style="width: 4%;">#</th>
        <th style="width: 22%;">Nama Tabel</th>
        <th style="width: 39%;">Kolom Utama &amp; Constraint</th>
        <th>Fungsi pada Aplikasi</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>1</td>
        <td><code>users</code></td>
        <td><code>id</code> (PK), <code>uid</code> (UQ), <code>email</code> (UQ), <code>display_name</code>, <code>photo_url</code>, <code>password_hash</code>, <code>role</code>, <code>created_at</code>, <code>updated_at</code></td>
        <td>Menyimpan akun pengguna Portal Admin CMS (Master, Admin, Viewer) beserta hash kata sandi <code>scrypt</code>.</td>
      </tr>
      <tr>
        <td>2</td>
        <td><code>articles</code></td>
        <td><code>id</code> (PK), <code>external_id</code> (UQ), <code>slug</code> (UQ), <code>judul</code>, <code>tipe</code>, <code>kategori</code>, <code>isi</code>, <code>foto</code>, <code>caption</code>, <code>penulis</code>, <code>status</code>, <code>tanggal</code>, <code>ketua_pelaksana</code>, <code>tahun_pkm</code>, <code>updated_by_user_id</code> (FK)</td>
        <td>Seluruh artikel &amp; berita fakultas; artikel berkategori <em>Pengabdian</em> otomatis disinkronkan ke halaman Penelitian &amp; Publikasi.</td>
      </tr>
      <tr>
        <td>3</td>
        <td><code>announcements</code></td>
        <td><code>id</code> (PK), <code>external_id</code> (UQ), <code>label</code>, <code>judul</code>, <code>tanggal</code>, <code>ringkas</code>, <code>target_slug</code>, <code>target_view</code>, <code>sort_order</code></td>
        <td>Pengumuman resmi pada ticker Info Fakultas di beranda serta referensi slide kalender hero.</td>
      </tr>
      <tr>
        <td>4</td>
        <td><code>academic_calendar_events</code></td>
        <td><code>id</code> (PK), <code>external_id</code> (UQ), <code>bagian</code>, <code>kegiatan</code>, <code>periode</code>, <code>sort_order</code></td>
        <td>Jadwal kegiatan kalender akademik per kelompok (A–E dan bagian kustom) untuk tampilan daftar, kalender, dan ekspor PDF.</td>
      </tr>
      <tr>
        <td>5</td>
        <td><code>work_programs</code></td>
        <td><code>id</code> (PK), <code>external_id</code> (UQ), <code>judul</code>, <code>bidang</code>, <code>tanggal</code>, <code>status</code>, <code>foto</code>, <code>ringkasan</code>, <code>penanggung_jawab</code>, <code>target_peserta</code></td>
        <td>Program kerja fakultas beserta status pelaksanaan yang tampil di beranda dan halaman <code>/proker</code>.</td>
      </tr>
      <tr>
        <td>6</td>
        <td><code>meeting_agendas</code></td>
        <td><code>id</code> (PK), <code>external_id</code> (UQ), <code>hari</code>, <code>bulan</code>, <code>tahun</code>, <code>judul</code>, <code>waktu</code>, <code>tempat</code>, <code>pemimpin</code>, <code>ringkas</code>, <code>status</code></td>
        <td>Agenda rapat pimpinan dan fakultas pada beranda serta halaman <code>/rapat</code>.</td>
      </tr>
      <tr>
        <td>7</td>
        <td><code>lecturers</code></td>
        <td><code>id</code> (PK), <code>external_id</code> (UQ), <code>nama</code>, <code>nidn</code>, <code>jabatan</code>, <code>prodi</code>, <code>konsentrasi</code>, <code>keahlian</code> (JSONB), <code>pendidikan</code>, <code>email</code>, <code>foto</code>, <code>riset_fokus</code></td>
        <td>Direktori profil lengkap dosen dan tenaga kependidikan Fakultas Ilmu Komputer.</td>
      </tr>
      <tr>
        <td>8</td>
        <td><code>alumni_stories</code></td>
        <td><code>id</code> (PK), <code>external_id</code> (UQ), <code>nama</code>, <code>angkatan</code>, <code>prodi</code>, <code>konsentrasi</code>, <code>peran</code>, <code>perusahaan</code>, <code>kutipan</code>, <code>capaian</code>, <code>foto</code></td>
        <td>Kisah dan testimoni alumni untuk karosel beranda dan halaman <code>/alumni</code>.</td>
      </tr>
      <tr>
        <td>9</td>
        <td><code>scholarships</code></td>
        <td><code>id</code> (PK), <code>external_id</code> (UQ), <code>nama</code>, <code>penyelenggara</code>, <code>kategori</code>, <code>ringkas</code>, <code>manfaat</code> (JSONB), <code>syarat_utama</code> (JSONB)</td>
        <td>Katalog program beasiswa (Pemerintah, Pemprov DKI, Yayasan, Swasta) beserta manfaat dan syaratnya.</td>
      </tr>
      <tr>
        <td>10</td>
        <td><code>faculty_settings</code></td>
        <td><code>id</code> (PK), <code>setting_key</code> (UQ), <code>payload</code> (JSONB), <code>updated_by_user_id</code> (FK), <code>updated_at</code></td>
        <td>Pengaturan dinamis website: konfigurasi Hero, statistik sorotan, sambutan dekan, profil pimpinan, dan pengurus IKA FIK.</td>
      </tr>
      <tr>
        <td>11</td>
        <td><code>admin_activity_logs</code></td>
        <td><code>id</code> (PK), <code>actor_user_id</code> (FK), <code>actor_email</code>, <code>action</code>, <code>module</code>, <code>target_label</code>, <code>created_at</code></td>
        <td>Jejak audit keamanan setiap login &amp; perubahan data (zona waktu WIB, retensi otomatis 30 hari, tanpa tombol hapus manual di UI).</td>
      </tr>
      <tr>
        <td>12</td>
        <td><code>gallery_items</code></td>
        <td><code>id</code> (PK), <code>external_id</code> (UQ), <code>judul</code>, <code>kategori</code>, <code>tanggal</code>, <code>foto</code>, <code>fotos</code> (JSONB), <code>caption</code></td>
        <td>Album galeri foto kegiatan kampus; mendukung multi-foto per kegiatan dengan sampul utama di indeks ke-0.</td>
      </tr>
      <tr>
        <td>13</td>
        <td><code>research_items</code></td>
        <td><code>id</code> (PK), <code>external_id</code> (UQ), <code>judul</code>, <code>penulis</code>, <code>tahun</code>, <code>jenis</code>, <code>publikasi</code>, <code>tautan</code>, <code>abstrak</code>, <code>foto</code></td>
        <td>Arsip penelitian, jurnal, prosiding, dan pengabdian masyarakat pada halaman <code>/penelitian</code>.</td>
      </tr>
      <tr>
        <td>14</td>
        <td><code>content_translations</code></td>
        <td><code>id</code> (PK), <code>source_hash</code> (UQ), <code>target_lang</code>, <code>source_text</code>, <code>translated_text</code>, <code>updated_at</code></td>
        <td>Cache terjemahan otomatis Indonesia → Inggris agar pengalihan bahasa cepat dan hemat permintaan API.</td>
      </tr>
      <tr>
        <td>15</td>
        <td><code>portal_counters</code></td>
        <td><code>id</code> (PK), <code>counter_key</code> (UQ), <code>total_count</code>, <code>updated_at</code></td>
        <td>Penghitung statistik ringan, misalnya total unduhan file PDF Kalender Akademik.</td>
      </tr>
    </tbody>
  </table>

  <div class="callout callout-gold" style="margin-top: 8px;">
    <div class="callout-title">Skema Aman &amp; Siap Audit</div>
    Seluruh tabel di atas memakai <code>ON DELETE SET NULL</code> pada relasi kunci asing (<code>users.id</code>) sehingga
    menghapus atau menonaktifkan akun operator tidak akan merusak histori artikel maupun catatan audit log yang sudah tersimpan.
  </div>

  <!-- ================= HALAMAN 10: BAGIAN 9 KEUNGGULAN & KEAMANAN ================= -->
  <div class="page-break"></div>
  <div class="doc-header">
    <div class="doc-header-left">Dokumentasi Website · FIK Universitas Jayabaya</div>
    <div class="doc-header-right">Keunggulan, Inovasi &amp; Keamanan</div>
  </div>

  <div class="sec-head" style="margin-top: 2px;">
    <span class="sec-num">09</span>
    <h2 class="sec-title">Keunggulan, Inovasi, dan Keamanan Website</h2>
  </div>
  <p>
    Website ini menghadirkan kombinasi nilai tambah dari sisi pengalaman pengguna, efisiensi pengelolaan kampus,
    keandalan teknologi, dan perlindungan keamanan siber yang siap diuji oleh juri:
  </p>

  <h3 class="sub-title">A. Keunggulan &amp; Inovasi Utama</h3>
  <div class="grid-3">
    <div class="card">
      <div class="card-title">1. Pencarian Global <code>Ctrl+K</code></div>
      <p>Pengguna dapat langsung mencari lintas halaman, berita, kalimat di kalender akademik, prospek karier (seperti COBIT/ERP), dosen, alumni, dan beasiswa dari mana saja.</p>
    </div>
    <div class="card">
      <div class="card-title">2. Dwibahasa Ber-Cache DB</div>
      <p>Peralihan bahasa ID ↔ EN mengganti label UI secara instan sekaligus menerjemahkan konten dinamis dengan <em>term masking</em> (melindungi nama kampus, gelar S.Kom., akronim, email &amp; URL).</p>
    </div>
    <div class="card">
      <div class="card-title">3. Sinkronisasi PKM Otomatis</div>
      <p>Artikel berkategori <strong>Pengabdian (PKM)</strong> yang terbit otomatis terhubung ke halaman <strong>Penelitian &amp; Publikasi</strong> sehingga admin tidak perlu input dua kali.</p>
    </div>
    <div class="card">
      <div class="card-title">4. Kalender Interaktif + PDF</div>
      <p>Mahasiswa dapat berpindah antara tampilan Daftar dan Kalender, menyaring jadwal, lalu mengunduh PDF resmi yang selalu mengikuti data terbaru database.</p>
    </div>
    <div class="card">
      <div class="card-title">5. Peta Gratis Tanpa API Key</div>
      <p>Lokasi Kampus Pulomas ditampilkan dengan <strong>Google Maps Embed <code>iframe</code> gratis</strong> — tanpa ketergantungan kunci API berbayar atau risiko error batas kuota.</p>
    </div>
    <div class="card">
      <div class="card-title">6. SEO Teknis Lengkap</div>
      <p>Next.js App Router menghasilkan <code>generateMetadata</code> per rute, <code>sitemap.xml</code> dinamis, <code>robots.txt</code> (melindungi <code>/admin</code>), OpenGraph, dan JSON-LD <code>CollegeOrUniversity</code>.</p>
    </div>
  </div>

  <h3 class="sub-title">B. Keamanan Berlapis (<em>Defense-in-Depth</em>)</h3>
  <table>
    <thead>
      <tr>
        <th style="width: 26%;">Lapisan Keamanan</th>
        <th>Implementasi Nyata di Dalam Kode</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Autentikasi Kata Sandi</strong></td>
        <td>Seluruh kata sandi di-hash dengan algoritma <strong><code>scrypt</code> + salt acak unik 16-byte</strong> dan dicocokkan menggunakan perbandingan waktu konstan (<code>crypto.timingSafeEqual</code>) untuk mencegah <em>timing attack</em>.</td>
      </tr>
      <tr>
        <td><strong>Token Sesi &amp; Pembatalan Otomatis</strong></td>
        <td>Sesi login memakai token bertanda tangan (masa berlaku 12 jam) yang menyertakan sidik jari versi kata sandi (<code>pwdVer</code>), sehingga token lama otomatis tidak berlaku saat sandi diganti.</td>
      </tr>
      <tr>
        <td><strong>Anti-Bot &amp; Anti-Brute Force</strong></td>
        <td>Dilengkapi <strong>CAPTCHA sekali pakai</strong> (kedaluwarsa 3 menit), kolom jebakan bot <strong><em>honeypot</em></strong>, dan <strong><em>rate limiting</em></strong> yang mengunci sementara setelah percobaan login gagal berulang.</td>
      </tr>
      <tr>
        <td><strong>Audit Log Tak Terhapus Manual</strong></td>
        <td>Setiap aktivitas login dan perubahan data dicatat dalam zona waktu <strong>WIB</strong> dengan retensi otomatis <strong>30 hari</strong>. Tidak disediakan tombol hapus manual di tampilan web demi menjaga integritas jejak audit.</td>
      </tr>
      <tr>
        <td><strong>Proteksi Unggahan Gambar</strong></td>
        <td>Endpoint <code>/api/admin/upload-image</code> memvalidasi ukuran (maks. 4 MB) dan <strong><em>magic bytes</em></strong> asli file (hanya JPG, PNG, WebP). Penyaji <code>/uploads/[filename]</code> menolak ekstensi berbahaya (mis. SVG) dan menyematkan header <code>Content-Security-Policy: default-src 'none'; sandbox</code>.</td>
      </tr>
      <tr>
        <td><strong>Header Keamanan Global</strong></td>
        <td>Menyembunyikan header <code>X-Powered-By</code>, memasang <code>X-Content-Type-Options: nosniff</code>, <code>Referrer-Policy</code>, <code>Permissions-Policy</code>, <code>Cache-Control: no-store</code> pada <code>/api/*</code>, serta <code>noindex, nofollow</code> pada <code>/admin</code>.</td>
      </tr>
      <tr>
        <td><strong>Validasi Input &amp; Anti-XSS</strong></td>
        <td>Seluruh payload API diperiksa ketat di server (<code>serverValidation.ts</code>) dan URL gambar/tautan disaring dari skema berbahaya (<code>javascript:</code>, dll.) sebelum ditampilkan.</td>
      </tr>
    </tbody>
  </table>

  <!-- ================= HALAMAN 11: INSTALASI & VERIFIKASI ================= -->
  <div class="page-break"></div>
  <div class="doc-header">
    <div class="doc-header-left">Dokumentasi Website · FIK Universitas Jayabaya</div>
    <div class="doc-header-right">Panduan Instalasi &amp; Verifikasi Kualitas</div>
  </div>

  <div class="sec-head" style="margin-top: 2px;">
    <span class="sec-num">✓</span>
    <h2 class="sec-title">Panduan Instalasi Singkat &amp; Verifikasi Kualitas</h2>
  </div>
  <p>
    Panduan ringkas ini memudahkan juri maupun pengembang untuk menjalankan website di komputer lokal (Windows, macOS,
    atau Linux) dengan <strong>Node.js 20+</strong> (disarankan Node.js 22 LTS) dan <strong>PostgreSQL 15+</strong>.
  </p>

  <div class="step-strip">
    <div class="step-box">
      <div class="sn">Langkah 1</div>
      <strong>Import Database</strong>
      <p>Buat DB <code>db_fasilkom_jayabaya</code> di pgAdmin, lalu jalankan <code>02_Database/database_postgresql.sql</code> (15 tabel).</p>
    </div>
    <div class="step-box">
      <div class="sn">Langkah 2</div>
      <strong>Atur File <code>.env</code></strong>
      <p>Salin <code>.env.example</code> menjadi <code>.env</code> di dalam <code>01_Source_Code/</code> lalu isi kredensial PostgreSQL lokal.</p>
    </div>
    <div class="step-box">
      <div class="sn">Langkah 3</div>
      <strong>Install Paket</strong>
      <p>Buka terminal di <code>01_Source_Code/</code> lalu jalankan perintah <code>npm install</code> (cukup sekali).</p>
    </div>
    <div class="step-box">
      <div class="sn">Langkah 4</div>
      <strong>Jalankan Web</strong>
      <p>Jalankan <code>npm run dev</code>, lalu buka <code>http://localhost:3000</code> dan <code>/admin</code> di browser.</p>
    </div>
  </div>

  <h3 class="sub-title">Daftar Perintah Pengujian &amp; Build</h3>
  <table>
    <thead>
      <tr>
        <th style="width: 34%;">Perintah Terminal</th>
        <th>Kegunaan</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><code>npm run dev</code></td><td>Menjalankan server pengembangan Next.js 16 di port <code>3000</code> (memakai peluncur lintas-platform <code>scripts/dev-server.mjs</code>).</td></tr>
      <tr><td><code>npm run build</code></td><td>Membangun aplikasi Next.js mode produksi ke folder <code>.next/</code>.</td></tr>
      <tr><td><code>npm run start</code></td><td>Menjalankan hasil build produksi di port <code>3000</code>.</td></tr>
      <tr><td><code>npm run lint</code></td><td>Memeriksa seluruh tipe data TypeScript (<code>tsc --noEmit</code>).</td></tr>
      <tr><td><code>npx tsx --test src/utils/*.test.ts</code></td><td>Menjalankan 53 unit test logika murni (routing, pencarian, filter, validasi, koneksi DB SSL, validasi <code>APP_URL</code>, keamanan, terjemahan).</td></tr>
    </tbody>
  </table>

  <h3 class="sub-title">Hasil Verifikasi Kualitas Terakhir</h3>
  <div class="grid-3">
    <div class="card card-soft">
      <div class="card-title">Build &amp; TypeScript</div>
      <p><span class="badge badge-green">LULUS</span> <code>next build</code> sukses tanpa error dan <code>tsc --noEmit</code> bersih tanpa peringatan tipe.</p>
    </div>
    <div class="card card-soft">
      <div class="card-title">Unit Test Logika</div>
      <p><span class="badge badge-green">53 / 53 LULUS</span> Seluruh pengujian otomatis (kripto <code>scrypt</code>, CAPTCHA, rate limit, koneksi DB SSL, <code>APP_URL</code>, validasi, pencarian, kalender PDF, terjemahan) lulus.</p>
    </div>
    <div class="card card-soft">
      <div class="card-title">Uji Browser Langsung</div>
      <p><span class="badge badge-green">16 RUTE OK</span> Seluruh halaman publik &amp; <code>/admin</code> terverifikasi memuat normal tanpa error console maupun error hydration React.</p>
    </div>
  </div>

  <h3 class="sub-title">Struktur Folder Pengumpulan Lomba (ZIP)</h3>
  <pre>qais_alfatih/
├── 01_Source_Code/       # Source code Next.js lengkap (tanpa node_modules/, .next/, dan .env)
├── 02_Database/          # database_postgresql.sql (utama PostgreSQL 15+) &amp; database.sql (cadangan MySQL)
├── 03_Dokumentasi/       # dokumentasi.pdf (dokumen ini)
├── 04_Screenshot/        # Tangkapan layar halaman utama dan fitur penting
├── 05_Video_Demo/        # demo.mp4 (video singkat demo website)
├── 06_Presentasi/        # presentasi.pdf (materi presentasi untuk juri)
└── README.md             # Petunjuk instalasi dan penggunaan lengkap</pre>

  <div class="callout" style="margin-top: 12px;">
    <div class="callout-title">Penutup</div>
    Website <strong>Fakultas Ilmu Komputer Universitas Jayabaya</strong> dibangun supaya informasi kampus lebih mudah diakses
    mahasiswa maupun masyarakat, sekaligus memudahkan staf fakultas mengelola konten tanpa perlu menyentuh kode.
    Seluruh source code, file database, dan panduan instalasi sudah dirapikan agar bisa langsung dijalankan atau dipindahkan ke server kampus.
  </div>

</body>
</html>
"""

OUT_HTML.write_text(html, encoding='utf-8')
print(f'WROTE {OUT_HTML} ({len(html):,} bytes)')
