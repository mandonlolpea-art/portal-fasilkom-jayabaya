// # Utilitas pembuatan dokumen PDF Kalender Akademik yang rapi & nyaman dibuka di layar HP maupun komputer
// # Menggunakan jsPDF + jspdf-autotable secara gratis di browser tanpa butuh server ekspor khusus.
import type { AcademicCalendarData } from '../types/faculty';

export interface PdfCalendarSection {
  title: string;
  subtitle?: string;
  col1Label: string;
  col2Label: string;
  rows: [string, string][];
  accentOrange?: boolean;
}

// # Fungsi murni penyusun struktur tabel PDF (mudah diuji unit test tanpa membuka browser)
export function buildCalendarPdfSections(
  calendar: AcademicCalendarData,
  lang: 'id' | 'en' = 'id',
): PdfCalendarSection[] {
  const isEn = lang === 'en';
  const sections: PdfCalendarSection[] = [];

  if (calendar.praSemester.length > 0) {
    sections.push({
      title: isEn ? 'A. Pre-Semester' : 'A. Pra Semester',
      subtitle: calendar.subtitle,
      col1Label: isEn ? 'Activity' : 'Kegiatan',
      col2Label: isEn ? 'Date / Period' : 'Tanggal / Periode',
      rows: calendar.praSemester.map((r) => [r.kegiatan, r.periode]),
    });
  }

  if (calendar.kegiatanAkademik.length > 0) {
    sections.push({
      title: isEn ? 'B. Academic Activities' : 'B. Kegiatan Akademik',
      subtitle: isEn
        ? 'Lectures, Examinations, and Interim Semester'
        : 'Perkuliahan, Ujian, dan Semester Antara',
      col1Label: isEn ? 'Activity' : 'Kegiatan',
      col2Label: isEn ? 'Date / Period' : 'Tanggal / Periode',
      rows: calendar.kegiatanAkademik.map((r) => [r.kegiatan, r.periode]),
    });
  }

  if (calendar.semesterAntara.rincian.length > 0) {
    sections.push({
      title: isEn ? 'C. Interim Semester' : 'C. Semester Antara',
      subtitle: isEn
        ? `Period: ${calendar.semesterAntara.periode}`
        : `Periode ${calendar.semesterAntara.periode}`,
      col1Label: isEn ? 'Interim Semester Details' : 'Rincian Kegiatan Semester Antara',
      col2Label: isEn ? 'Date / Period' : 'Tanggal / Periode',
      rows: calendar.semesterAntara.rincian.map((item) => [
        item,
        calendar.semesterAntara.periode,
      ]),
    });
  }

  if (calendar.batasPelaporan.length > 0) {
    sections.push({
      title: isEn
        ? 'D. Academic Reporting Deadlines'
        : 'D. Batas Akhir Pelaporan Akademik',
      subtitle: isEn ? 'Judiciary & Neo Feeder Reporting' : 'Yudisium dan Pelaporan Neo Feeder',
      col1Label: isEn ? 'Activity' : 'Kegiatan',
      col2Label: isEn ? 'Deadline' : 'Batas Akhir',
      rows: calendar.batasPelaporan.map((r) => [r.kegiatan, r.periode]),
      accentOrange: true,
    });
  }

  if (calendar.extraSections && calendar.extraSections.length > 0) {
    for (const extra of calendar.extraSections) {
      if (extra.rows.length === 0) continue;
      sections.push({
        title: extra.title,
        col1Label: isEn ? 'Activity' : 'Kegiatan',
        col2Label: isEn ? 'Date / Period' : 'Tanggal / Periode',
        rows: extra.rows.map((r) => [r.kegiatan, r.periode]),
      });
    }
  }

  if (calendar.hariLibur.length > 0) {
    sections.push({
      title: isEn
        ? 'E. Public Holidays & Collective Leave'
        : 'E. Hari Libur dan Cuti Bersama',
      subtitle: isEn
        ? 'National Holiday Calendar & Collective Leave'
        : 'Kalender Nasional & Cuti Bersama',
      col1Label: isEn ? 'Holiday / Note' : 'Hari Libur / Keterangan',
      col2Label: isEn ? 'Date / Period' : 'Tanggal / Periode',
      rows: calendar.hariLibur.map((r) => [r.kegiatan, r.periode]),
    });
  }

  return sections;
}

// # Membuat & langsung mengunduh file kalender-akademik-fik-unjaya.pdf (ukuran A4 potret, pas dibaca di HP)
export async function downloadAcademicCalendarPdf(
  calendar: AcademicCalendarData,
  lang: 'id' | 'en' = 'id',
): Promise<void> {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 14;
  const isEn = lang === 'en';

  // Header resmi biru dongker dengan garis aksen emas tipis di bawahnya
  doc.setFillColor(11, 24, 54);
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(245, 166, 35);
  doc.rect(0, 34, pageWidth, 1.5, 'F');

  doc.setTextColor(255, 226, 181);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(
    isEn
      ? 'FACULTY OF COMPUTER SCIENCE · UNIVERSITAS JAYABAYA'
      : 'FAKULTAS ILMU KOMPUTER · UNIVERSITAS JAYABAYA',
    marginX,
    12,
  );

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14.5);
  const titleLines = doc.splitTextToSize(calendar.judul, pageWidth - marginX * 2);
  doc.text(titleLines, marginX, 20);

  doc.setTextColor(219, 234, 254);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(
    `${calendar.subtitle} · ${isEn ? 'Pulomas Campus, East Jakarta' : 'Kampus Pulomas, Jakarta Timur'}`,
    marginX,
    29,
  );

  // Paragraf pengantar singkat
  let currentY = 43;
  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const introLines = doc.splitTextToSize(calendar.intro, pageWidth - marginX * 2);
  doc.text(introLines, marginX, currentY);
  currentY += introLines.length * 4.5 + 5;

  // Render setiap kelompok jadwal sebagai tabel terstruktur yang otomatis pindah halaman dengan rapi
  const sections = buildCalendarPdfSections(calendar, lang);
  for (const section of sections) {
    if (currentY > pageHeight - 36) {
      doc.addPage();
      currentY = 18;
    }

    doc.setTextColor(11, 24, 54);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(section.title, marginX, currentY);
    currentY += 4.5;

    if (section.subtitle) {
      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.text(section.subtitle, marginX, currentY);
      currentY += 3;
    }

    autoTable(doc, {
      startY: currentY,
      head: [[section.col1Label, section.col2Label]],
      body: section.rows,
      margin: { left: marginX, right: marginX },
      styles: {
        font: 'helvetica',
        fontSize: 9,
        cellPadding: { top: 2.8, right: 3.5, bottom: 2.8, left: 3.5 },
        textColor: [30, 41, 59],
        lineColor: [219, 228, 242],
        lineWidth: 0.25,
        overflow: 'linebreak',
      },
      headStyles: {
        fillColor: [228, 237, 252],
        textColor: [11, 24, 54],
        fontStyle: 'bold',
        fontSize: 8.5,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 254],
      },
      columnStyles: {
        0: { cellWidth: (pageWidth - marginX * 2) * 0.6 },
        1: {
          cellWidth: (pageWidth - marginX * 2) * 0.4,
          fontStyle: 'bold',
          textColor: section.accentOrange ? [194, 97, 0] : [15, 23, 42],
        },
      },
    });

    const lastAutoTable = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable;
    currentY = (lastAutoTable?.finalY ?? currentY + 12) + 8;
  }

  // Catatan penutup resmi
  if (currentY > pageHeight - 32) {
    doc.addPage();
    currentY = 20;
  }
  doc.setDrawColor(203, 213, 225);
  doc.line(marginX, currentY, pageWidth - marginX, currentY);
  currentY += 5.5;
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const closingLines = doc.splitTextToSize(`*) ${calendar.catatanPenutup}`, pageWidth - marginX * 2);
  doc.text(closingLines, marginX, currentY);
  currentY += closingLines.length * 4 + 3;
  doc.setTextColor(11, 24, 54);
  doc.setFont('helvetica', 'bold');
  doc.text(calendar.penetapan, marginX, currentY);

  // Nomor halaman dan kaki halaman di setiap lembar PDF
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      isEn
        ? 'Official Document · Faculty of Computer Science, Universitas Jayabaya'
        : 'Dokumen Resmi · Fakultas Ilmu Komputer Universitas Jayabaya',
      marginX,
      pageHeight - 8,
    );
    doc.text(
      isEn ? `Page ${p} of ${totalPages}` : `Halaman ${p} dari ${totalPages}`,
      pageWidth - marginX,
      pageHeight - 8,
      { align: 'right' },
    );
  }

  doc.save('kalender-akademik-fik-unjaya.pdf');
}
