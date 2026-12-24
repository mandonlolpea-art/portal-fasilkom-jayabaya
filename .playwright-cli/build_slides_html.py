import base64
from pathlib import Path

ROOT = Path(".")
OUT_HTML = ROOT / ".playwright-cli" / "slides.html"


def b64(rel_path: str, mime: str) -> str:
    data = (ROOT / rel_path).read_bytes()
    return f"data:{mime};base64,{base64.b64encode(data).decode('ascii')}"


logo = b64("public/images/logo-unjaya.png", "image/png")
gedung = b64("public/images/gedung-kampus-pulomas.png", "image/png")

s_hero = b64("04_Screenshot/01_beranda_hero.png", "image/png")
s_search = b64("04_Screenshot/02_pencarian_global_ctrl_k.png", "image/png")
s_prodi = b64("04_Screenshot/04_prodi_sistem_informasi.png", "image/png")
s_kalender = b64("04_Screenshot/05_kalender_akademik.png", "image/png")
s_artikel = b64("04_Screenshot/06_artikel_dan_berita.png", "image/png")
s_galeri = b64("04_Screenshot/07_galeri_kampus.png", "image/png")
s_dosen = b64("04_Screenshot/10_direktori_dosen.png", "image/png")
s_admin = b64("04_Screenshot/15_portal_admin_login.png", "image/png")
s_mobile = b64("04_Screenshot/16_tampilan_mobile_beranda.png", "image/png")
s_maps = b64("04_Screenshot/17_peta_google_maps_pulomas.png", "image/png")

html = f"""<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>Presentasi — Website Fakultas Ilmu Komputer Universitas Jayabaya</title>
<style>
  @page {{
    size: 1280px 720px;
    margin: 0;
  }}
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  html, body {{
    font-family: "Inter", "Segoe UI", "DejaVu Sans", system-ui, -apple-system, sans-serif;
    background: #071436;
    color: #0f172a;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }}
  .slide {{
    width: 1280px;
    height: 720px;
    position: relative;
    overflow: hidden;
    page-break-after: always;
    break-after: page;
    background: #f8fafc;
    display: flex;
    flex-direction: column;
  }}
  .slide:last-child {{ page-break-after: auto; break-after: auto; }}

  /* Top accent line */
  .top-bar {{
    height: 6px;
    width: 100%;
    background: linear-gradient(90deg, #ffb72b 0%, #f59e0b 45%, #0e296b 100%);
    flex-shrink: 0;
  }}

  /* Header & Footer on light slides */
  .s-head {{
    padding: 28px 56px 14px;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    border-bottom: 1.5px solid #e2e8f0;
    flex-shrink: 0;
  }}
  .kicker {{
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #b45309;
    margin-bottom: 5px;
  }}
  .s-title {{
    font-size: 32px;
    font-weight: 800;
    color: #071436;
    line-height: 1.15;
  }}
  .s-sub {{
    font-size: 14px;
    color: #475569;
    margin-top: 4px;
  }}
  .s-num-pill {{
    background: #071436;
    color: #ffb72b;
    font-size: 13px;
    font-weight: 800;
    padding: 6px 14px;
    border-radius: 999px;
    letter-spacing: 0.06em;
  }}
  .s-body {{
    flex: 1;
    padding: 24px 56px 18px;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }}
  .s-foot {{
    height: 36px;
    padding: 0 56px;
    border-top: 1px solid #e2e8f0;
    background: #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11px;
    color: #475569;
    flex-shrink: 0;
  }}
  .s-foot strong {{ color: #071436; }}

  /* Dark Slide Theme */
  .slide.dark {{
    background: #071436;
    color: #f8fafc;
  }}
  .slide.dark .bg-photo {{
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0.16;
  }}
  .slide.dark .bg-grad {{
    position: absolute;
    inset: 0;
    background: linear-gradient(125deg, rgba(7,20,54,0.96) 0%, rgba(14,41,107,0.88) 60%, rgba(7,20,54,0.96) 100%);
  }}
  .dark-inner {{
    position: relative;
    z-index: 2;
    flex: 1;
    padding: 46px 68px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }}

  /* Helpers */
  .row {{ display: flex; gap: 24px; align-items: stretch; }}
  .col {{ flex: 1; display: flex; flex-direction: column; }}
  .grid-2 {{ display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }}
  .grid-3 {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }}
  .grid-4 {{ display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }}

  .card {{
    background: #ffffff;
    border: 1.5px solid #e2e8f0;
    border-radius: 14px;
    padding: 18px 20px;
    box-shadow: 0 4px 14px rgba(7,20,54,0.04);
  }}
  .card.navy {{
    background: #071436;
    border-color: #1e3a8a;
    color: #f8fafc;
  }}
  .card.gold-left {{ border-left: 5px solid #ffb72b; }}
  .card.blue-left {{ border-left: 5px solid #0e296b; }}
  .card h3 {{ font-size: 17px; font-weight: 800; color: #071436; margin-bottom: 6px; }}
  .card.navy h3 {{ color: #ffb72b; }}
  .card p, .card li {{ font-size: 13.5px; line-height: 1.5; color: #334155; }}
  .card.navy p, .card.navy li {{ color: #dbeafe; }}
  .card ul {{ padding-left: 18px; margin-top: 4px; }}
  .card li {{ margin-bottom: 4px; }}

  .shot-frame {{
    background: #0f172a;
    border-radius: 12px;
    overflow: hidden;
    border: 2px solid #cbd5e1;
    box-shadow: 0 10px 26px rgba(7,20,54,0.14);
  }}
  .shot-frame img {{ width: 100%; display: block; object-fit: cover; }}
  .shot-cap {{
    padding: 8px 12px;
    background: #ffffff;
    font-size: 12px;
    font-weight: 700;
    color: #071436;
    border-top: 1px solid #e2e8f0;
  }}
  .shot-cap span {{ font-weight: 400; color: #64748b; display: block; margin-top: 1px; font-size: 11px; }}

  .badge-list {{ display: flex; flex-wrap: wrap; gap: 10px; }}
  .kpi-box {{
    background: rgba(255,255,255,0.08);
    border: 1px solid rgba(255,255,255,0.18);
    border-radius: 12px;
    padding: 14px 20px;
    min-width: 175px;
  }}
  .kpi-val {{ font-size: 28px; font-weight: 800; color: #ffb72b; line-height: 1.1; }}
  .kpi-lbl {{ font-size: 12px; color: #cbd5e1; margin-top: 3px; }}

  .code-tag {{
    font-family: "DejaVu Sans Mono", ui-monospace, monospace;
    font-size: 11.5px;
    background: #eff6ff;
    color: #0e296b;
    padding: 2px 6px;
    border-radius: 5px;
    font-weight: 700;
  }}

  .phone-frame {{
    width: 248px;
    background: #0f172a;
    border-radius: 30px;
    padding: 10px;
    border: 3px solid #334155;
    box-shadow: 0 18px 36px rgba(7,20,54,0.22);
    margin: 0 auto;
  }}
  .phone-frame img {{ width: 100%; border-radius: 21px; display: block; }}

  .step-num {{
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px; height: 28px;
    border-radius: 8px;
    background: #071436;
    color: #ffb72b;
    font-weight: 800;
    font-size: 13px;
    margin-bottom: 8px;
  }}

  table.clean {{
    width: 100%;
    border-collapse: collapse;
    font-size: 12.5px;
    background: #ffffff;
    border-radius: 10px;
    overflow: hidden;
    border: 1.5px solid #e2e8f0;
  }}
  table.clean th {{
    background: #071436;
    color: #ffffff;
    text-align: left;
    padding: 9px 12px;
    font-size: 12px;
    letter-spacing: 0.03em;
  }}
  table.clean td {{
    padding: 8px 12px;
    border-bottom: 1px solid #e2e8f0;
    color: #1e293b;
    vertical-align: top;
    line-height: 1.4;
  }}
  table.clean tr:nth-child(even) td {{ background: #f8fafc; }}
  table.clean tr:last-child td {{ border-bottom: none; }}
</style>
</head>
<body>

<!-- ==================== SLIDE 1: COVER ==================== -->
<section class="slide dark">
  <div class="top-bar" style="position:relative;z-index:3;"></div>
  <img src="{gedung}" class="bg-photo" alt="" />
  <div class="bg-grad"></div>
  <div class="dark-inner">
    <div style="display:flex;align-items:center;justify-content:space-between;">
      <div style="display:flex;align-items:center;gap:14px;">
        <div style="background:#fff;padding:6px;border-radius:12px;display:flex;">
          <img src="{logo}" style="width:46px;height:46px;object-fit:contain;" alt="Logo Unjaya" />
        </div>
        <div>
          <div style="font-size:15px;font-weight:800;letter-spacing:0.06em;color:#fff;">UNIVERSITAS JAYABAYA</div>
          <div style="font-size:12.5px;color:#cbd5e1;">Fakultas Ilmu Komputer · Kampus Pulomas, Jakarta Timur</div>
        </div>
      </div>
      <div style="border:1.5px solid rgba(255,183,43,0.65);color:#ffb72b;padding:7px 16px;border-radius:999px;font-size:12px;font-weight:800;letter-spacing:0.1em;">
        PRESENTASI LOMBA WEB DESIGN 2026/2027
      </div>
    </div>

    <div style="max-width:960px;margin:auto 0;">
      <div style="font-size:14px;font-weight:700;letter-spacing:0.16em;color:#ffb72b;text-transform:uppercase;margin-bottom:14px;">
        Portal Informasi &amp; CMS Resmi Terpadu
      </div>
      <h1 style="font-size:56px;font-weight:800;line-height:1.1;color:#fff;margin-bottom:18px;">
        Website Resmi<br /><span style="color:#ffb72b;">Fakultas Ilmu Komputer</span><br />Universitas Jayabaya
      </h1>
      <p style="font-size:19px;color:#dbeafe;line-height:1.5;max-width:780px;margin-bottom:32px;">
        Solusi portal kampus modern berbasis <strong>Next.js 16 (App Router)</strong> dan <strong>PostgreSQL</strong> yang cepat, responsif, dwibahasa (ID/EN), ramah SEO, serta aman secara berlapis.
      </p>
      <div class="badge-list">
        <div class="kpi-box"><div class="kpi-val">16+</div><div class="kpi-lbl">Halaman Publik &amp; Admin</div></div>
        <div class="kpi-box"><div class="kpi-val">15</div><div class="kpi-lbl">Tabel Relasional PostgreSQL</div></div>
        <div class="kpi-box"><div class="kpi-val">ID / EN</div><div class="kpi-lbl">Dwibahasa Ber-Cache DB</div></div>
        <div class="kpi-box"><div class="kpi-val">53 / 53</div><div class="kpi-lbl">Pengujian Unit Lulus</div></div>
      </div>
    </div>

    <div style="display:flex;align-items:center;justify-content:space-between;background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.16);border-left:5px solid #ffb72b;border-radius:12px;padding:16px 24px;">
      <div>
        <div style="font-size:11px;letter-spacing:0.12em;color:#94a3b8;font-weight:700;">NAMA PESERTA</div>
        <div style="font-size:17px;font-weight:800;color:#fff;margin-top:2px;">Qais Alfatih</div>
      </div>
      <div>
        <div style="font-size:11px;letter-spacing:0.12em;color:#94a3b8;font-weight:700;">PROGRAM STUDI</div>
        <div style="font-size:15px;font-weight:700;color:#f8fafc;margin-top:2px;">S1 Sistem Informasi · FIK Universitas Jayabaya</div>
      </div>
      <div>
        <div style="font-size:11px;letter-spacing:0.12em;color:#94a3b8;font-weight:700;">TEKNOLOGI UTAMA</div>
        <div style="font-size:15px;font-weight:700;color:#ffb72b;margin-top:2px;">Next.js 16 · React 19 · PostgreSQL</div>
      </div>
    </div>
  </div>
</section>

<!-- ==================== SLIDE 2: LATAR BELAKANG & MASALAH ==================== -->
<section class="slide">
  <div class="top-bar"></div>
  <div class="s-head">
    <div>
      <div class="kicker">01 · Latar Belakang</div>
      <h2 class="s-title">Permasalahan yang Ingin Diselesaikan</h2>
      <p class="s-sub">Informasi kampus yang tersebar sering menyulitkan mahasiswa, calon pendaftar, maupun staf pengelola.</p>
    </div>
    <div class="s-num-pill">02 / 12</div>
  </div>
  <div class="s-body">
    <div class="grid-2" style="gap:20px;">
      <div class="card gold-left">
        <div class="step-num">1</div>
        <h3>Informasi Akademik Tersebar</h3>
        <p style="margin-bottom:8px;"><strong>Masalah:</strong> Jadwal KRS/UTS/UAS, beasiswa, dan tautan SIAKAD/LMS tercecer di grup chat dan file PDF terpisah.</p>
        <p><strong>Solusi:</strong> Portal satu pintu dengan Kalender Akademik interaktif (+ unduh PDF) dan pusat 6 Layanan Digital resmi.</p>
      </div>
      <div class="card gold-left">
        <div class="step-num">2</div>
        <h3>Pencarian Informasi Lambat</h3>
        <p style="margin-bottom:8px;"><strong>Masalah:</strong> Pengunjung harus membuka banyak halaman untuk mencari nama dosen, artikel, atau prospek karier.</p>
        <p><strong>Solusi:</strong> Fitur <strong>Pencarian Global (<span class="code-tag">Ctrl+K</span>)</strong> yang menelusuri seluruh konten portal secara instan dari mana saja.</p>
      </div>
      <div class="card blue-left">
        <div class="step-num">3</div>
        <h3>Update Konten Bergantung Tim IT</h3>
        <p style="margin-bottom:8px;"><strong>Masalah:</strong> Mengubah berita, foto galeri, atau jadwal rapat menuntut edit kode sumber secara manual.</p>
        <p><strong>Solusi:</strong> <strong>Portal Admin CMS (<span class="code-tag">/admin</span>)</strong> dengan 9 modul pengelolaan praktis untuk staf non-teknis.</p>
      </div>
      <div class="card blue-left">
        <div class="step-num">4</div>
        <h3>Celah Keamanan, Bahasa &amp; SEO</h3>
        <p style="margin-bottom:8px;"><strong>Masalah:</strong> Situs statis sulit ditemukan Google, kurang ramah pengguna asing, dan panel admin rentan bot.</p>
        <p><strong>Solusi:</strong> SSR Next.js 16 + <span class="code-tag">sitemap.xml</span>, mode dwibahasa <strong>ID/EN</strong>, serta proteksi CAPTCHA, <span class="code-tag">scrypt</span>, dan audit log.</p>
      </div>
    </div>
  </div>
  <div class="s-foot"><span><strong>FIK Universitas Jayabaya</strong> · Presentasi Lomba Web Design</span><span>Qais Alfatih · S1 Sistem Informasi</span></div>
</section>

<!-- ==================== SLIDE 3: TUJUAN, MANFAAT & TARGET PENGGUNA ==================== -->
<section class="slide">
  <div class="top-bar"></div>
  <div class="s-head">
    <div>
      <div class="kicker">02 · Tujuan &amp; Sasaran</div>
      <h2 class="s-title">Tujuan, Manfaat &amp; Target Pengguna</h2>
      <p class="s-sub">Dirancang untuk memberikan pengalaman terbaik bagi seluruh ekosistem sivitas akademika dan publik.</p>
    </div>
    <div class="s-num-pill">03 / 12</div>
  </div>
  <div class="s-body">
    <div class="row" style="gap:24px;">
      <div class="col" style="flex:0.95;gap:16px;">
        <div class="card navy" style="flex:1;">
          <h3>Tujuan Pengembangan</h3>
          <ul style="margin-top:8px;gap:6px;display:flex;flex-direction:column;">
            <li>Pusat informasi resmi terpadu FIK &amp; S1 Sistem Informasi Universitas Jayabaya.</li>
            <li>CMS mandiri yang mudah dipakai staf fakultas tanpa menyentuh kode.</li>
            <li>Meningkatkan citra digital &amp; visibilitas pencarian Google melalui SSR.</li>
            <li>Menghadirkan antarmuka cepat, responsif, dan ramah dwibahasa (ID/EN).</li>
          </ul>
        </div>
        <div class="card gold-left">
          <h3>Manfaat Utama</h3>
          <ul>
            <li><strong>Cepat:</strong> Kalender, PDF resmi &amp; SIAKAD ditemukan hitungan detik.</li>
            <li><strong>Transparan:</strong> Profil dosen, riset/PKM &amp; alumni terstruktur rapi.</li>
            <li><strong>Akuntabel:</strong> Setiap aksi admin tercatat otomatis selama 30 hari.</li>
          </ul>
        </div>
      </div>
      <div class="col" style="flex:1.15;">
        <table class="clean">
          <thead>
            <tr><th style="width:28%;">Kelompok Pengguna</th><th style="width:36%;">Kebutuhan Utama</th><th>Halaman Favorit</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>Calon Mahasiswa &amp; Orang Tua</strong></td><td>Profil fakultas, kurikulum, prospek karier, beasiswa, dan pendaftaran PMB.</td><td>Beranda, S1 SI, Beasiswa, Kontak &amp; Peta</td></tr>
            <tr><td><strong>Mahasiswa Aktif</strong></td><td>Jadwal KRS/UTS/UAS, unduh PDF kalender, info Senat &amp; tautan SIAKAD/LMS.</td><td>Kalender Akademik, Layanan, Ctrl+K</td></tr>
            <tr><td><strong>Dosen &amp; Peneliti</strong></td><td>Kepakaran, publikasi ilmiah, pengabdian masyarakat (PKM) &amp; jadwal rapat.</td><td>Dosen, Penelitian &amp; PKM, Rapat</td></tr>
            <tr><td><strong>Alumni &amp; Industri</strong></td><td>Jejak lulusan IKA FIK, potensi kolaborasi &amp; kontak resmi sekretariat.</td><td>Alumni, Artikel Prestasi, Kontak</td></tr>
            <tr><td><strong>Staf Admin &amp; Pimpinan</strong></td><td>Memperbarui konten portal secara mandiri, cepat, aman &amp; terekam log.</td><td>Portal Admin CMS (<span class="code-tag">/admin</span>)</td></tr>
          </tbody>
        </table>
        <div class="card blue-left" style="margin-top:14px;padding:13px 18px;">
          <p style="font-size:13px;"><strong>Aksesibilitas Inklusif:</strong> Mendukung HTML semantik, label ARIA jelas, pintasan papan ketik (<span class="code-tag">Ctrl+K</span>, <span class="code-tag">Esc</span>), serta <span class="code-tag">prefers-reduced-motion</span>.</p>
        </div>
      </div>
    </div>
  </div>
  <div class="s-foot"><span><strong>FIK Universitas Jayabaya</strong> · Presentasi Lomba Web Design</span><span>Qais Alfatih · S1 Sistem Informasi</span></div>
</section>

<!-- ==================== SLIDE 4: HALAMAN UTAMA (BERANDA) ==================== -->
<section class="slide">
  <div class="top-bar"></div>
  <div class="s-head">
    <div>
      <div class="kicker">03 · Antarmuka Publik</div>
      <h2 class="s-title">Beranda Dinamis &amp; Identitas Visual Kampus</h2>
      <p class="s-sub">Tampilan langsung dari website berjalan di Next.js 16 dengan palet resmi <em>Jayabaya Navy</em> &amp; emas akademik.</p>
    </div>
    <div class="s-num-pill">04 / 12</div>
  </div>
  <div class="s-body">
    <div class="row" style="align-items:center;gap:28px;">
      <div style="flex:1.45;">
        <div class="shot-frame">
          <img src="{s_hero}" alt="Tampilan Beranda Utama" style="height:430px;object-position:top;" />
          <div class="shot-cap">Beranda Utama (/) — Hero Carousel 4 Slide <span>Efek ketik halus, ringkasan metrik (1 Prodi · 26 Dosen &amp; Tendik · 144 SKS), &amp; navigasi dwibahasa</span></div>
        </div>
      </div>
      <div class="col" style="flex:0.95;gap:12px;">
        <div class="card gold-left" style="padding:14px 16px;">
          <h3>15 Halaman Publik + Detail Artikel</h3>
          <p>Beranda, Profil, S1 Sistem Informasi, Kalender, Artikel (<span class="code-tag">[slug]</span>), Galeri, Penelitian/PKM, Proker, Rapat, Dosen, Alumni, Layanan, Beasiswa, Senat &amp; Kontak.</p>
        </div>
        <div class="card blue-left" style="padding:14px 16px;">
          <h3>Navigasi &amp; Ticker Resmi</h3>
          <p>Menu atas terkelompok rapi dengan bar pengumuman bergerak (<em>Info Fakultas</em>), tombol cepat SIAKAD &amp; PMB.</p>
        </div>
        <div class="card blue-left" style="padding:14px 16px;">
          <h3>Konten 100% dari Database</h3>
          <p>Visi-Misi, Sambutan Dekan, berita, proker, rapat, hingga kisah alumni ditarik langsung dari <strong>PostgreSQL</strong> tanpa perlu build ulang.</p>
        </div>
      </div>
    </div>
  </div>
  <div class="s-foot"><span><strong>FIK Universitas Jayabaya</strong> · Presentasi Lomba Web Design</span><span>Qais Alfatih · S1 Sistem Informasi</span></div>
</section>

<!-- ==================== SLIDE 5: FITUR INTERAKTIF UNGGULAN ==================== -->
<section class="slide">
  <div class="top-bar"></div>
  <div class="s-head">
    <div>
      <div class="kicker">04 · Fitur Interaktif</div>
      <h2 class="s-title">Pencarian Cepat, Kalender PDF &amp; Peta Gratis</h2>
      <p class="s-sub">Tiga fitur yang paling sering dipakai mahasiswa, calon pendaftar, dan pengunjung umum.</p>
    </div>
    <div class="s-num-pill">05 / 12</div>
  </div>
  <div class="s-body">
    <div class="grid-3" style="gap:20px;align-items:stretch;">
      <div class="col" style="gap:10px;">
        <div class="shot-frame">
          <img src="{s_search}" style="height:260px;object-position:top right;" alt="Pencarian Ctrl+K" />
        </div>
        <div class="card gold-left" style="flex:1;">
          <h3>Pencarian Global (<span class="code-tag">Ctrl+K</span>)</h3>
          <p>Menelusuri seluruh artikel, profil dosen, jadwal kalender, prospek karier, beasiswa, dan layanan dalam satu ketikan cepat beserta pintasan rekomendasi.</p>
        </div>
      </div>
      <div class="col" style="gap:10px;">
        <div class="shot-frame">
          <img src="{s_kalender}" style="height:260px;object-position:top;" alt="Kalender Akademik" />
        </div>
        <div class="card blue-left" style="flex:1;">
          <h3>Kalender Interaktif + Ekspor PDF</h3>
          <p>Dukungan mode <strong>Daftar</strong> &amp; <strong>Kalender</strong>, filter kategori A–E, serta ekspor <strong>PDF resmi (jsPDF)</strong> dengan pencatat jumlah unduhan di PostgreSQL.</p>
        </div>
      </div>
      <div class="col" style="gap:10px;">
        <div class="shot-frame">
          <img src="{s_maps}" style="height:260px;object-position:center;" alt="Google Maps Embed" />
        </div>
        <div class="card blue-left" style="flex:1;">
          <h3>Peta Kampus Tanpa API Key</h3>
          <p>Menampilkan lokasi Kampus Pulomas via <strong>Google Maps Embed iframe</strong> yang 100% gratis, bebas kuota berbayar, lengkap dengan tombol petunjuk arah.</p>
        </div>
      </div>
    </div>
  </div>
  <div class="s-foot"><span><strong>FIK Universitas Jayabaya</strong> · Presentasi Lomba Web Design</span><span>Qais Alfatih · S1 Sistem Informasi</span></div>
</section>

<!-- ==================== SLIDE 6: MULTI-HALAMAN & RESPONSIF MOBILE ==================== -->
<section class="slide">
  <div class="top-bar"></div>
  <div class="s-head">
    <div>
      <div class="kicker">05 · Konsistensi &amp; Responsivitas</div>
      <h2 class="s-title">Tampilan Multi-Halaman &amp; Ramah Ponsel</h2>
      <p class="s-sub">Seluruh modul konten beradaptasi mulus dari layar desktop lebar (1440px) hingga ponsel (390px).</p>
    </div>
    <div class="s-num-pill">06 / 12</div>
  </div>
  <div class="s-body">
    <div class="row" style="align-items:center;gap:28px;">
      <div style="flex:1.55;">
        <div class="grid-2" style="gap:16px;">
          <div class="shot-frame">
            <img src="{s_prodi}" style="height:195px;object-position:top;" alt="Prodi SI" />
            <div class="shot-cap">Prodi S1 Sistem Informasi <span>/sistem-informasi</span></div>
          </div>
          <div class="shot-frame">
            <img src="{s_artikel}" style="height:195px;object-position:top;" alt="Artikel & Berita" />
            <div class="shot-cap">Artikel &amp; Berita Kampus <span>/artikel &amp; /artikel/[slug]</span></div>
          </div>
          <div class="shot-frame">
            <img src="{s_galeri}" style="height:195px;object-position:top;" alt="Galeri Kampus" />
            <div class="shot-cap">Galeri Album Multi-Foto <span>/galeri + Lightbox keyboard</span></div>
          </div>
          <div class="shot-frame">
            <img src="{s_dosen}" style="height:195px;object-position:top;" alt="Direktori Dosen" />
            <div class="shot-cap">Direktori Dosen &amp; Tendik <span>/dosen + pencarian instan</span></div>
          </div>
        </div>
      </div>
      <div style="flex:0.65;text-align:center;">
        <div class="phone-frame">
          <img src="{s_mobile}" alt="Tampilan Mobile 390x844" />
        </div>
        <div style="margin-top:10px;font-size:12px;font-weight:800;color:#071436;">Responsif Mobile (390×844 px)</div>
        <div style="font-size:11px;color:#64748b;">Tanpa teks terpotong atau geser samping</div>
      </div>
    </div>
  </div>
  <div class="s-foot"><span><strong>FIK Universitas Jayabaya</strong> · Presentasi Lomba Web Design</span><span>Qais Alfatih · S1 Sistem Informasi</span></div>
</section>

<!-- ==================== SLIDE 7: PORTAL ADMIN CMS ==================== -->
<section class="slide">
  <div class="top-bar"></div>
  <div class="s-head">
    <div>
      <div class="kicker">06 · Pengelolaan Mandiri</div>
      <h2 class="s-title">Portal Admin CMS Terintegrasi (<span class="code-tag">/admin</span>)</h2>
      <p class="s-sub">Memungkinkan staf fakultas mengelola seluruh konten website secara aman dengan rekam jejak otomatis.</p>
    </div>
    <div class="s-num-pill">07 / 12</div>
  </div>
  <div class="s-body">
    <div class="row" style="align-items:center;gap:28px;">
      <div style="flex:1.25;">
        <div class="shot-frame">
          <img src="{s_admin}" style="height:430px;object-position:center;" alt="Portal Admin Login" />
          <div class="shot-cap">Layar Login Khusus Admin (/admin) — <em>noindex</em> &amp; tanpa navbar publik <span>Dilengkapi CAPTCHA 1× pakai (kedaluwarsa 3 menit), honeypot anti-bot &amp; rate limiting</span></div>
        </div>
      </div>
      <div class="col" style="flex:1;gap:12px;">
        <div class="card navy" style="padding:16px 20px;">
          <h3>9 Modul CMS Terpadu</h3>
          <div class="grid-2" style="gap:6px 14px;margin-top:8px;font-size:13px;color:#dbeafe;">
            <div>• Ringkasan &amp; Audit Log</div>
            <div>• Hero Beranda (4 Slide)</div>
            <div>• Artikel, Berita &amp; PKM</div>
            <div>• Galeri Album Multi-Foto</div>
            <div>• Penelitian &amp; Publikasi</div>
            <div>• Kalender Akademik</div>
            <div>• Proker &amp; Agenda Rapat</div>
            <div>• Dosen &amp; Kisah Alumni</div>
            <div>• Info Beasiswa</div>
            <div>• Pengaturan &amp; Akun Admin</div>
          </div>
        </div>
        <div class="card gold-left" style="padding:14px 18px;">
          <h3>Audit Log 30 Hari (WIB) — Anti Hapus Manual</h3>
          <p>Setiap login, tambah, ubah, dan hapus data otomatis tercatat dengan zona waktu <strong>WIB (Asia/Jakarta)</strong>. Tidak ada tombol hapus log di tampilan web demi menjaga integritas jejak audit.</p>
        </div>
        <div class="card blue-left" style="padding:14px 18px;">
          <h3>Sinkronisasi PKM Otomatis</h3>
          <p>Artikel berkategori <strong>Pengabdian (PKM)</strong> langsung tampil otomatis di halaman <em>Penelitian &amp; Publikasi</em> — admin cukup input satu kali.</p>
        </div>
      </div>
    </div>
  </div>
  <div class="s-foot"><span><strong>FIK Universitas Jayabaya</strong> · Presentasi Lomba Web Design</span><span>Qais Alfatih · S1 Sistem Informasi</span></div>
</section>

<!-- ==================== SLIDE 8: TEKNOLOGI & FRAMEWORK ==================== -->
<section class="slide">
  <div class="top-bar"></div>
  <div class="s-head">
    <div>
      <div class="kicker">07 · Tech Stack</div>
      <h2 class="s-title">Teknologi &amp; Framework yang Digunakan</h2>
      <p class="s-sub">Dipilih untuk kestabilan produksi, keamanan data relasional, performa cepat, dan kemudahan pemeliharaan.</p>
    </div>
    <div class="s-num-pill">08 / 12</div>
  </div>
  <div class="s-body">
    <div class="grid-4" style="gap:16px;">
      <div class="card gold-left">
        <div class="kicker" style="margin-bottom:4px;">Full-Stack</div>
        <h3>Next.js 16.5</h3>
        <p>App Router + Turbopack, SSR untuk SEO kuat, <span class="code-tag">sitemap.xml</span>, serta Route Handlers API terpadu.</p>
      </div>
      <div class="card gold-left">
        <div class="kicker" style="margin-bottom:4px;">Antarmuka</div>
        <h3>React 19 + TS</h3>
        <p>Komponen modular berbasis TypeScript ketat (<span class="code-tag">tsc --noEmit</span>) untuk minimalkan bug runtime.</p>
      </div>
      <div class="card blue-left">
        <div class="kicker" style="margin-bottom:4px;">Styling</div>
        <h3>Tailwind CSS v4</h3>
        <p>Tata letak responsif rapi, ikon vektor tajam <strong>lucide-react</strong>, dan animasi halus <strong>motion</strong>.</p>
      </div>
      <div class="card blue-left">
        <div class="kicker" style="margin-bottom:4px;">ORM &amp; Query</div>
        <h3>Drizzle ORM 0.45</h3>
        <p>Definisi 15 tabel type-safe + kueri berparameter otomatis guna mencegah celah <em>SQL Injection</em>.</p>
      </div>
      <div class="card navy">
        <div class="kicker" style="color:#93c5fd;margin-bottom:4px;">Database</div>
        <h3>PostgreSQL 15+</h3>
        <p>Basis data relasional andal (<span class="code-tag" style="background:rgba(255,255,255,0.14);color:#ffb72b;">db_fasilkom_jayabaya</span>), dukungan <strong>JSONB</strong> &amp; transaksi ACID.</p>
      </div>
      <div class="card blue-left">
        <div class="kicker" style="margin-bottom:4px;">Dokumen PDF</div>
        <h3>jsPDF 4.2</h3>
        <p>Ekspor PDF Kalender Akademik resmi langsung dari browser menggunakan data terbaru database.</p>
      </div>
      <div class="card blue-left">
        <div class="kicker" style="margin-bottom:4px;">Keamanan</div>
        <h3>Node Crypto</h3>
        <p>Hash <strong>scrypt + salt unik</strong>, token sesi bertanda tangan, perbandingan <em>constant-time</em> &amp; CAPTCHA.</p>
      </div>
      <div class="card gold-left">
        <div class="kicker" style="margin-bottom:4px;">Testing</div>
        <h3>Node Test + tsx</h3>
        <p><strong>53 skenario uji otomatis</strong> memeriksa kripto, CAPTCHA, rate limit, DB SSL, <code>APP_URL</code>, validasi &amp; cari.</p>
      </div>
    </div>
    <div class="card" style="margin-top:18px;background:#eff6ff;border-color:#bfdbfe;padding:13px 20px;display:flex;align-items:center;justify-content:space-between;gap:28px;">
      <p style="font-size:13px;color:#0e296b;flex:1;line-height:1.45;"><strong>Bonus Kompatibilitas:</strong> Selain skema utama PostgreSQL (<span class="code-tag">database_postgresql.sql</span>), tersedia pula cadangan skema MySQL (<span class="code-tag">database.sql</span>) di folder <strong>02_Database/</strong>.</p>
      <div style="font-size:12px;font-weight:800;color:#ffb72b;background:#071436;padding:8px 14px;border-radius:999px;white-space:nowrap;flex-shrink:0;">Deploy: Cloudflare + HTTPS</div>
    </div>
  </div>
  <div class="s-foot"><span><strong>FIK Universitas Jayabaya</strong> · Presentasi Lomba Web Design</span><span>Qais Alfatih · S1 Sistem Informasi</span></div>
</section>

<!-- ==================== SLIDE 9: ARSITEKTUR SISTEM ==================== -->
<section class="slide">
  <div class="top-bar"></div>
  <div class="s-head">
    <div>
      <div class="kicker">08 · Arsitektur Sistem</div>
      <h2 class="s-title">Diagram Arsitektur &amp; Alur Keamanan Login</h2>
      <p class="s-sub">Arsitektur <em>Monolith Modern</em> berbasis Next.js 16 — setiap request melewati lapisan keamanan sebelum menyentuh data.</p>
    </div>
    <div class="s-num-pill">09 / 12</div>
  </div>
  <div class="s-body" style="gap:18px;">
    <div class="card" style="padding:18px 20px;">
      <svg viewBox="0 0 1120 265" width="100%" xmlns="http://www.w3.org/2000/svg" style="display:block;">
        <defs>
          <marker id="arw" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="#0e296b"/>
          </marker>
          <marker id="arwG" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="#d97706"/>
          </marker>
        </defs>
        <!-- Zones -->
        <rect x="8" y="8" width="210" height="248" rx="14" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.5"/>
        <text x="113" y="32" text-anchor="middle" font-size="12" font-weight="800" fill="#0e296b">PENGGUNA &amp; BROWSER</text>
        <rect x="26" y="48" width="174" height="54" rx="10" fill="#fff" stroke="#94a3b8"/>
        <text x="113" y="72" text-anchor="middle" font-size="13" font-weight="800" fill="#071436">Pengunjung Publik</text>
        <text x="113" y="90" text-anchor="middle" font-size="11" fill="#64748b">Mahasiswa · Dosen · Alumni</text>
        <rect x="26" y="114" width="174" height="54" rx="10" fill="#fff" stroke="#94a3b8"/>
        <text x="113" y="138" text-anchor="middle" font-size="13" font-weight="800" fill="#071436">Admin / Operator</text>
        <text x="113" y="156" text-anchor="middle" font-size="11" fill="#64748b">Kelola CMS (/admin)</text>
        <rect x="26" y="180" width="174" height="54" rx="10" fill="#fff" stroke="#94a3b8"/>
        <text x="113" y="204" text-anchor="middle" font-size="13" font-weight="800" fill="#071436">Mesin Pencari (SEO)</text>
        <text x="113" y="222" text-anchor="middle" font-size="11" fill="#64748b">sitemap · robots · JSON-LD</text>

        <!-- Edge -->
        <rect x="258" y="8" width="166" height="248" rx="14" fill="#fffbeb" stroke="#fcd34d" stroke-width="1.5"/>
        <text x="341" y="32" text-anchor="middle" font-size="12" font-weight="800" fill="#b45309">EDGE &amp; HEADERS</text>
        <rect x="276" y="54" width="130" height="80" rx="10" fill="#fff" stroke="#f59e0b"/>
        <text x="341" y="80" text-anchor="middle" font-size="13" font-weight="800" fill="#92400e">Cloudflare*</text>
        <text x="341" y="99" text-anchor="middle" font-size="11" fill="#78350f">HTTPS / SSL</text>
        <text x="341" y="116" text-anchor="middle" font-size="11" fill="#78350f">Cache · Anti-DDoS</text>
        <rect x="276" y="152" width="130" height="82" rx="10" fill="#fff" stroke="#f59e0b"/>
        <text x="341" y="177" text-anchor="middle" font-size="12.5" font-weight="800" fill="#92400e">HTTP Security</text>
        <text x="341" y="196" text-anchor="middle" font-size="11" fill="#78350f">nosniff · CSP Sandbox</text>
        <text x="341" y="213" text-anchor="middle" font-size="11" fill="#78350f">no-store API · noindex</text>

        <!-- Next.js Server -->
        <rect x="464" y="8" width="372" height="248" rx="14" fill="#071436" stroke="#1e3a8a" stroke-width="2"/>
        <text x="650" y="32" text-anchor="middle" font-size="12" font-weight="800" fill="#ffb72b">NEXT.JS 16 APP ROUTER (PORT 3000)</text>
        <rect x="484" y="48" width="332" height="58" rx="10" fill="#0e296b" stroke="#3b82f6"/>
        <text x="650" y="72" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">Lapisan Presentasi (SSR + React 19)</text>
        <text x="650" y="92" text-anchor="middle" font-size="11" fill="#bfdbfe">layout.tsx · [[...slug]]/page.tsx · generateMetadata</text>
        <rect x="484" y="118" width="332" height="58" rx="10" fill="#0e296b" stroke="#3b82f6"/>
        <text x="650" y="142" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">API Route Handlers (/api/*)</text>
        <text x="650" y="162" text-anchor="middle" font-size="11" fill="#bfdbfe">/portal-data · /translate · /auth/* · /admin/* · /upload</text>
        <rect x="484" y="188" width="158" height="52" rx="10" fill="#1e3a8a" stroke="#ffb72b"/>
        <text x="563" y="211" text-anchor="middle" font-size="12" font-weight="800" fill="#ffb72b">Keamanan &amp; Validasi</text>
        <text x="563" y="228" text-anchor="middle" font-size="10.5" fill="#e0f2fe">scrypt · Token · Rate Limit</text>
        <rect x="658" y="188" width="158" height="52" rx="10" fill="#1e3a8a" stroke="#ffb72b"/>
        <text x="737" y="211" text-anchor="middle" font-size="12" font-weight="800" fill="#ffb72b">Drizzle ORM Repo</text>
        <text x="737" y="228" text-anchor="middle" font-size="10.5" fill="#e0f2fe">schema.ts · portalRepo.ts</text>

        <!-- Data Layer -->
        <rect x="876" y="8" width="236" height="248" rx="14" fill="#f0fdf4" stroke="#86efac" stroke-width="1.5"/>
        <text x="994" y="32" text-anchor="middle" font-size="12" font-weight="800" fill="#166534">DATA &amp; LAYANAN LUAR</text>
        <rect x="896" y="48" width="196" height="62" rx="10" fill="#fff" stroke="#22c55e" stroke-width="1.5"/>
        <text x="994" y="73" text-anchor="middle" font-size="13" font-weight="800" fill="#14532d">PostgreSQL 15+</text>
        <text x="994" y="92" text-anchor="middle" font-size="11" fill="#166534">15 Tabel · UTC/WIB · Pool 10</text>
        <rect x="896" y="122" width="196" height="56" rx="10" fill="#fff" stroke="#22c55e"/>
        <text x="994" y="146" text-anchor="middle" font-size="12.5" font-weight="800" fill="#14532d">Upload Media Aman</text>
        <text x="994" y="164" text-anchor="middle" font-size="11" fill="#166534">JPG/PNG/WebP · Magic Bytes</text>
        <rect x="896" y="190" width="196" height="50" rx="10" fill="#fff" stroke="#22c55e"/>
        <text x="994" y="212" text-anchor="middle" font-size="12.5" font-weight="800" fill="#14532d">Integrasi Eksternal</text>
        <text x="994" y="229" text-anchor="middle" font-size="10.5" fill="#166534">Google Maps · SIAKAD · PMB</text>

        <!-- Arrows -->
        <line x1="218" y1="132" x2="255" y2="132" stroke="#0e296b" stroke-width="3" marker-end="url(#arw)"/>
        <line x1="424" y1="132" x2="461" y2="132" stroke="#d97706" stroke-width="3" marker-end="url(#arwG)"/>
        <line x1="836" y1="80" x2="893" y2="80" stroke="#0e296b" stroke-width="2.5" marker-end="url(#arw)"/>
        <line x1="836" y1="150" x2="893" y2="150" stroke="#0e296b" stroke-width="2.5" marker-end="url(#arw)"/>
        <line x1="836" y1="215" x2="893" y2="215" stroke="#0e296b" stroke-width="2.5" marker-end="url(#arw)"/>
      </svg>
    </div>

    <div class="card" style="padding:16px 24px;background:#ffffff;">
      <div style="font-size:12px;font-weight:800;letter-spacing:0.1em;color:#0e296b;text-transform:uppercase;margin-bottom:10px;text-align:center;">Alur Autentikasi 6 Lapis pada Portal Admin CMS (/admin)</div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <div style="flex:1;background:#071436;color:#fff;padding:12px 10px;border-radius:10px;text-align:center;"><div style="font-size:12.5px;font-weight:800;color:#ffb72b;">1. CAPTCHA</div><div style="font-size:10.5px;color:#cbd5e1;margin-top:2px;">1× pakai · 3 menit</div></div>
        <div style="color:#d97706;font-weight:900;font-size:18px;">▸</div>
        <div style="flex:1;background:#0e296b;color:#fff;padding:12px 10px;border-radius:10px;text-align:center;"><div style="font-size:12.5px;font-weight:800;color:#ffb72b;">2. ANTI-BOT</div><div style="font-size:10.5px;color:#dbeafe;margin-top:2px;">Honeypot &amp; Rate Limit</div></div>
        <div style="color:#d97706;font-weight:900;font-size:18px;">▸</div>
        <div style="flex:1;background:#071436;color:#fff;padding:12px 10px;border-radius:10px;text-align:center;"><div style="font-size:12.5px;font-weight:800;color:#ffb72b;">3. VERIFIKASI</div><div style="font-size:10.5px;color:#cbd5e1;margin-top:2px;">scrypt + timingSafe</div></div>
        <div style="color:#d97706;font-weight:900;font-size:18px;">▸</div>
        <div style="flex:1;background:#0e296b;color:#fff;padding:12px 10px;border-radius:10px;text-align:center;"><div style="font-size:12.5px;font-weight:800;color:#ffb72b;">4. TOKEN SESI</div><div style="font-size:10.5px;color:#dbeafe;margin-top:2px;">Signed 12 jam + pwdVer</div></div>
        <div style="color:#d97706;font-weight:900;font-size:18px;">▸</div>
        <div style="flex:1;background:#071436;color:#fff;padding:12px 10px;border-radius:10px;text-align:center;"><div style="font-size:12.5px;font-weight:800;color:#ffb72b;">5. OTORISASI</div><div style="font-size:10.5px;color:#cbd5e1;margin-top:2px;">Master / Admin / Viewer</div></div>
        <div style="color:#d97706;font-weight:900;font-size:18px;">▸</div>
        <div style="flex:1;background:#0e296b;color:#fff;padding:12px 10px;border-radius:10px;text-align:center;"><div style="font-size:12.5px;font-weight:800;color:#ffb72b;">6. AUDIT LOG</div><div style="font-size:10.5px;color:#dbeafe;margin-top:2px;">WIB · retensi 30 hari</div></div>
      </div>
    </div>
  </div>
  <div class="s-foot"><span><strong>FIK Universitas Jayabaya</strong> · Presentasi Lomba Web Design</span><span>Qais Alfatih · S1 Sistem Informasi</span></div>
</section>

<!-- ==================== SLIDE 10: DATABASE POSTGRESQL ==================== -->
<section class="slide">
  <div class="top-bar"></div>
  <div class="s-head">
    <div>
      <div class="kicker">09 · Basis Data Relasional</div>
      <h2 class="s-title">Struktur Database PostgreSQL (15 Tabel)</h2>
      <p class="s-sub">Database <span class="code-tag">db_fasilkom_jayabaya</span> terdefinisi rapi di <span class="code-tag">src/db/schema.ts</span> dan diekspor siap pakai di <strong>02_Database/</strong>.</p>
    </div>
    <div class="s-num-pill">10 / 12</div>
  </div>
  <div class="s-body" style="gap:16px;">
    <div class="row" style="gap:20px;align-items:stretch;">
      <div class="card navy" style="flex:0.8;justify-content:center;">
        <div class="kicker" style="color:#93c5fd;">Entitas Pusat</div>
        <h3 style="font-size:20px;margin-bottom:8px;">users (PK: id)</h3>
        <p style="font-size:12.5px;margin-bottom:10px;">Menyimpan akun admin (Master, Admin, Viewer) &amp; hash kata sandi <span class="code-tag" style="background:rgba(255,255,255,0.14);color:#ffb72b;">scrypt</span>.</p>
        <div style="border-top:1px solid rgba(255,255,255,0.18);padding-top:10px;font-size:12px;color:#bfdbfe;line-height:1.55;">
          Relasi <strong>1 : N</strong> dengan <strong style="color:#ffb72b;">ON DELETE SET NULL</strong> menuju:<br/>
          → <code style="color:#fff;">articles.updated_by_user_id</code><br/>
          → <code style="color:#fff;">faculty_settings.updated_by_user_id</code><br/>
          → <code style="color:#fff;">admin_activity_logs.actor_user_id</code>
        </div>
        <p style="font-size:11.5px;color:#93c5fd;margin-top:10px;">Menghapus akun admin tidak akan merusak histori konten maupun catatan audit log.</p>
      </div>
      <div class="col" style="flex:1.5;gap:14px;">
        <div class="grid-3" style="gap:14px;flex:1;">
          <div class="card gold-left">
            <h3>Konten &amp; Publikasi (5)</h3>
            <ul>
              <li><span class="code-tag">articles</span> (slug + PKM)</li>
              <li><span class="code-tag">announcements</span></li>
              <li><span class="code-tag">gallery_items</span> (JSONB)</li>
              <li><span class="code-tag">research_items</span></li>
              <li><span class="code-tag">faculty_settings</span> (JSONB)</li>
            </ul>
          </div>
          <div class="card blue-left">
            <h3>Akademik &amp; Tata Kelola (3)</h3>
            <ul>
              <li><span class="code-tag">academic_calendar_events</span> (A–E)</li>
              <li><span class="code-tag">work_programs</span> (/proker)</li>
              <li><span class="code-tag">meeting_agendas</span> (/rapat)</li>
            </ul>
          </div>
          <div class="card blue-left">
            <h3>SDM, Alumni &amp; Sistem (7)</h3>
            <ul>
              <li><span class="code-tag">users</span> (autentikasi)</li>
              <li><span class="code-tag">lecturers</span> (JSONB)</li>
              <li><span class="code-tag">alumni_stories</span></li>
              <li><span class="code-tag">scholarships</span> (JSONB)</li>
              <li><span class="code-tag">admin_activity_logs</span></li>
              <li><span class="code-tag">content_translations</span></li>
              <li><span class="code-tag">portal_counters</span></li>
            </ul>
          </div>
        </div>
        <div class="grid-3" style="gap:14px;">
          <div class="card" style="padding:12px 16px;background:#f0fdf4;border-color:#86efac;"><strong style="font-size:12.5px;color:#14532d;">Anti-Duplikat</strong><p style="font-size:11.5px;margin-top:2px;">Kolom <span class="code-tag">external_id</span> &amp; <span class="code-tag">slug</span> unik mencegah data ganda.</p></div>
          <div class="card" style="padding:12px 16px;background:#eff6ff;border-color:#93c5fd;"><strong style="font-size:12.5px;color:#0e296b;">Fleksibilitas JSONB</strong><p style="font-size:11.5px;margin-top:2px;">Album foto, keahlian dosen &amp; syarat beasiswa ringan di-query.</p></div>
          <div class="card" style="padding:12px 16px;background:#fffbeb;border-color:#fcd34d;"><strong style="font-size:12.5px;color:#92400e;">Cache Terjemahan</strong><p style="font-size:11.5px;margin-top:2px;">Hasil ID→EN disimpan per <span class="code-tag">source_hash</span> di database.</p></div>
        </div>
      </div>
    </div>
  </div>
  <div class="s-foot"><span><strong>FIK Universitas Jayabaya</strong> · Presentasi Lomba Web Design</span><span>Qais Alfatih · S1 Sistem Informasi</span></div>
</section>

<!-- ==================== SLIDE 11: KEUNGGULAN, INOVASI & KEAMANAN ==================== -->
<section class="slide">
  <div class="top-bar"></div>
  <div class="s-head">
    <div>
      <div class="kicker">10 · Nilai Tambah</div>
      <h2 class="s-title">Keunggulan, Inovasi &amp; Keamanan Berlapis</h2>
      <p class="s-sub">Menggabungkan kemudahan bagi pengguna dengan perlindungan keamanan standar industri (<em>Defense-in-Depth</em>).</p>
    </div>
    <div class="s-num-pill">11 / 12</div>
  </div>
  <div class="s-body">
    <div class="row" style="gap:24px;">
      <div class="col" style="flex:1;gap:12px;">
        <div class="card gold-left">
          <h3>Inovasi Pengalaman Pengguna</h3>
          <ul style="margin-top:6px;display:flex;flex-direction:column;gap:6px;">
            <li><strong>Pencarian Global <span class="code-tag">Ctrl+K</span></strong> lintas seluruh modul kampus.</li>
            <li><strong>Dwibahasa ID/EN Cerdas</strong> dengan <em>term masking</em> (melindungi gelar S.Kom., akronim &amp; nama kampus).</li>
            <li><strong>Sinkronisasi PKM Otomatis</strong> dari Artikel ke halaman Penelitian.</li>
            <li><strong>Kalender Akademik PDF</strong> dinamis langsung dari database.</li>
            <li><strong>Google Maps Embed Gratis</strong> tanpa risiko biaya atau batas kuota API.</li>
            <li><strong>SEO Teknis Lengkap</strong>: SSR, <span class="code-tag">sitemap.xml</span>, OpenGraph &amp; JSON-LD.</li>
          </ul>
        </div>
      </div>
      <div class="col" style="flex:1.15;">
        <table class="clean">
          <thead>
            <tr><th style="width:34%;">Lapisan Keamanan</th><th>Implementasi Nyata di Kode</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>Hash Kata Sandi</strong></td><td><span class="code-tag">scrypt</span> + salt acak 16-byte &amp; verifikasi <em>timingSafeEqual</em>.</td></tr>
            <tr><td><strong>Token Sesi &amp; pwdVer</strong></td><td>Token bertanda tangan 12 jam — otomatis batal jika sandi diubah.</td></tr>
            <tr><td><strong>Anti-Bot &amp; Brute Force</strong></td><td>CAPTCHA 1× pakai (3 mnt), <em>honeypot</em>, &amp; kunci otomatis percobaan gagal.</td></tr>
            <tr><td><strong>Audit Log Permanen UI</strong></td><td>Retensi otomatis 30 hari (WIB) tanpa tombol hapus manual di UI.</td></tr>
            <tr><td><strong>Validasi Upload Media</strong></td><td>Cek ukuran (maks 4 MB), ekstensi &amp; <strong>magic bytes</strong> (hanya JPG/PNG/WebP).</td></tr>
            <tr><td><strong>Header Keamanan Global</strong></td><td><span class="code-tag">nosniff</span>, <span class="code-tag">CSP sandbox</span>, <span class="code-tag">no-store</span> API &amp; <span class="code-tag">noindex</span> admin.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
  <div class="s-foot"><span><strong>FIK Universitas Jayabaya</strong> · Presentasi Lomba Web Design</span><span>Qais Alfatih · S1 Sistem Informasi</span></div>
</section>

<!-- ==================== SLIDE 12: VERIFIKASI & PENUTUP ==================== -->
<section class="slide dark">
  <div class="top-bar" style="position:relative;z-index:3;"></div>
  <img src="{gedung}" class="bg-photo" alt="" />
  <div class="bg-grad"></div>
  <div class="dark-inner" style="justify-content:center;gap:28px;">
    <div style="text-align:center;">
      <div style="font-size:13px;font-weight:800;letter-spacing:0.16em;color:#ffb72b;text-transform:uppercase;margin-bottom:8px;">
        Hasil Verifikasi Kualitas Akhir
      </div>
      <h2 style="font-size:42px;font-weight:800;color:#fff;margin-bottom:24px;">Siap Dijalankan, Diuji &amp; Dikembangkan</h2>
      <div class="grid-3" style="max-width:980px;margin:0 auto 24px;gap:18px;">
        <div style="background:rgba(255,255,255,0.08);border:1.5px solid rgba(255,183,43,0.5);border-radius:14px;padding:22px;">
          <div style="font-size:34px;font-weight:800;color:#ffb72b;">LULUS</div>
          <div style="font-size:14px;font-weight:700;color:#fff;margin-top:4px;">Build &amp; TypeScript</div>
          <div style="font-size:12px;color:#cbd5e1;margin-top:4px;">next build &amp; tsc --noEmit bersih 0 error</div>
        </div>
        <div style="background:rgba(255,255,255,0.08);border:1.5px solid rgba(59,130,246,0.6);border-radius:14px;padding:22px;">
          <div style="font-size:34px;font-weight:800;color:#60a5fa;">53 / 53</div>
          <div style="font-size:14px;font-weight:700;color:#fff;margin-top:4px;">Unit Test Logika</div>
          <div style="font-size:12px;color:#cbd5e1;margin-top:4px;">Kripto, CAPTCHA, filter, validasi &amp; cari</div>
        </div>
        <div style="background:rgba(255,255,255,0.08);border:1.5px solid rgba(34,197,94,0.6);border-radius:14px;padding:22px;">
          <div style="font-size:34px;font-weight:800;color:#4ade80;">16 Rute</div>
          <div style="font-size:14px;font-weight:700;color:#fff;margin-top:4px;">Uji Browser Langsung</div>
          <div style="font-size:12px;color:#cbd5e1;margin-top:4px;">0 error console &amp; 0 error hydration React</div>
        </div>
      </div>

      <div style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.16);border-radius:12px;padding:16px 28px;max-width:980px;margin:0 auto;display:flex;justify-content:space-between;align-items:center;font-size:13px;color:#dbeafe;">
        <span><strong style="color:#ffb72b;">1.</strong> Import <code>database_postgresql.sql</code></span>
        <span>→</span>
        <span><strong style="color:#ffb72b;">2.</strong> Salin <code>.env.example</code> → <code>.env</code></span>
        <span>→</span>
        <span><strong style="color:#ffb72b;">3.</strong> Jalankan <code>npm install</code></span>
        <span>→</span>
        <span><strong style="color:#ffb72b;">4.</strong> Jalankan <code>npm run dev</code></span>
      </div>
    </div>

    <div style="text-align:center;border-top:1px solid rgba(255,255,255,0.18);padding-top:26px;">
      <h1 style="font-size:46px;font-weight:800;color:#ffb72b;margin-bottom:8px;">Terima Kasih</h1>
      <p style="font-size:17px;color:#e2e8f0;margin-bottom:18px;">Sesi Tanya Jawab &amp; Demonstrasi Langsung</p>
      <div style="display:inline-flex;align-items:center;gap:12px;background:rgba(255,255,255,0.1);padding:10px 22px;border-radius:999px;">
        <img src="{logo}" style="width:26px;height:26px;background:#fff;border-radius:50%;padding:2px;" alt="" />
        <span style="font-size:14px;font-weight:700;color:#fff;">Qais Alfatih · S1 Sistem Informasi · FIK Universitas Jayabaya</span>
      </div>
    </div>
  </div>
</section>

</body>
</html>
"""

OUT_HTML.parent.mkdir(parents=True, exist_ok=True)
OUT_HTML.write_text(html, encoding="utf-8")
print(f"Wrote {OUT_HTML} ({len(html):,} bytes)")
