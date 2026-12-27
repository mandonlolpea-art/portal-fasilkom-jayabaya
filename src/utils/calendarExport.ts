// # Utilitas ekspor Kalender Akademik: PDF berformat kop surat resmi universitas & file kalender (.ics) untuk Google/Apple Calendar
import type { AcademicCalendarData } from '../types/faculty';
import { parseIndonesianDateSpans } from './calendarMonths';

export interface PdfCalendarSection {
  code: string;
  title: string;
  subtitle?: string;
  col1Label: string;
  col2Label: string;
  rows: [string, string][];
  accentOrange?: boolean;
}

export interface CalendarKeyDate {
  label: string;
  value: string;
  tone: 'primary' | 'amber';
}

function extractSectionCode(title: string, fallbackIdx: number): string {
  const match = title.trim().match(/^([A-Z])\./i);
  if (match) return match[1].toUpperCase();
  return String.fromCharCode(65 + (fallbackIdx % 26));
}

function stripSectionPrefix(title: string): string {
  return title.trim().replace(/^[A-Z]\.\s*/i, '');
}

// # Fungsi murni pengambil 4 sorotan tanggal terpenting (dipakai bersama di web dan PDF)
export function extractKeyDates(
  calendar: AcademicCalendarData,
  lang: 'id' | 'en' = 'id',
): CalendarKeyDate[] {
  const isEn = lang === 'en';
  const findRow = (
    rows: AcademicCalendarData['praSemester'],
    keyword: string,
    fallbackIdx: number,
  ) =>
    rows.find((r) => r.kegiatan.toLowerCase().includes(keyword.toLowerCase())) ??
    rows[fallbackIdx];

  const krs = findRow(calendar.praSemester, 'krs', 0);
  const lecture = findRow(calendar.kegiatanAkademik, 'perkuliahan', 0);
  const uas = findRow(calendar.kegiatanAkademik, 'akhir semester', 3);
  const yudisium = findRow(calendar.batasPelaporan, 'yudisium', 0);

  const items: CalendarKeyDate[] = [];
  if (krs) {
    items.push({
      label: isEn ? 'KRS & Tuition' : 'KRS & Pembayaran',
      value: krs.periode,
      tone: 'primary',
    });
  }
  if (lecture) {
    items.push({
      label: isEn ? 'Lecture Period' : 'Masa Perkuliahan',
      value: lecture.periode,
      tone: 'primary',
    });
  }
  if (uas) {
    items.push({
      label: isEn ? 'Final Exams (UAS)' : 'Ujian Akhir (UAS)',
      value: uas.periode,
      tone: 'primary',
    });
  }
  if (yudisium) {
    items.push({
      label: isEn ? 'Graduation Deadline' : 'Batas Yudisium',
      value: yudisium.periode,
      tone: 'amber',
    });
  }
  return items;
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
      code: 'A',
      title: isEn ? 'A. Pre-Semester' : 'A. Pra Semester',
      subtitle: calendar.subtitle,
      col1Label: isEn ? 'Activity' : 'Kegiatan',
      col2Label: isEn ? 'Date / Period' : 'Tanggal / Periode',
      rows: calendar.praSemester.map((r) => [r.kegiatan, r.periode]),
    });
  }

  if (calendar.kegiatanAkademik.length > 0) {
    sections.push({
      code: 'B',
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
      code: 'C',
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
      code: 'D',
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
    calendar.extraSections.forEach((extra, idx) => {
      if (extra.rows.length === 0) return;
      sections.push({
        code: extractSectionCode(extra.title, 4 + idx),
        title: extra.title,
        col1Label: isEn ? 'Activity' : 'Kegiatan',
        col2Label: isEn ? 'Date / Period' : 'Tanggal / Periode',
        rows: extra.rows.map((r) => [r.kegiatan, r.periode]),
      });
    });
  }

  if (calendar.hariLibur.length > 0) {
    sections.push({
      code: 'E',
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

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

// # Fungsi murni pembentuk file RFC 5545 iCalendar (.ics) untuk diimpor ke Google/Apple/Outlook Calendar
export function buildAcademicCalendarIcs(
  calendar: AcademicCalendarData,
  lang: 'id' | 'en' = 'id',
): string {
  const isEn = lang === 'en';
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//FIK Universitas Jayabaya//Kalender Akademik//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(calendar.judul)}`,
    'X-WR-TIMEZONE:Asia/Jakarta',
  ];

  const allEntries: { uidPrefix: string; summary: string; periode: string; description: string }[] = [];

  for (const r of calendar.praSemester) {
    allEntries.push({
      uidPrefix: `pra-${r.id}`,
      summary: r.kegiatan,
      periode: r.periode,
      description: `${isEn ? 'Pre-Semester' : 'Pra Semester'} · ${calendar.subtitle}`,
    });
  }
  for (const r of calendar.kegiatanAkademik) {
    allEntries.push({
      uidPrefix: `keg-${r.id}`,
      summary: r.kegiatan,
      periode: r.periode,
      description: `${isEn ? 'Academic Activity' : 'Kegiatan Akademik'} · ${calendar.subtitle}`,
    });
  }
  for (const r of calendar.batasPelaporan) {
    allEntries.push({
      uidPrefix: `lap-${r.id}`,
      summary: `${isEn ? '[Deadline] ' : '[Batas] '}${r.kegiatan}`,
      periode: r.periode,
      description: `${isEn ? 'Academic Reporting Deadline' : 'Batas Akhir Pelaporan Akademik'} · ${calendar.subtitle}`,
    });
  }
  for (const r of calendar.hariLibur) {
    allEntries.push({
      uidPrefix: `lib-${r.id}`,
      summary: `${isEn ? '[Holiday] ' : '[Libur] '}${r.kegiatan}`,
      periode: r.periode,
      description: isEn ? 'Public Holiday / Collective Leave' : 'Hari Libur Nasional / Cuti Bersama',
    });
  }
  for (const sec of calendar.extraSections ?? []) {
    for (const r of sec.rows) {
      allEntries.push({
        uidPrefix: `ext-${r.id}`,
        summary: r.kegiatan,
        periode: r.periode,
        description: sec.title,
      });
    }
  }

  for (const entry of allEntries) {
    const spans = parseIndonesianDateSpans(entry.periode);
    spans.forEach((span, idx) => {
      const safeUid = `${entry.uidPrefix}-${idx}@fik-jayabaya.ac.id`.replace(/[^a-zA-Z0-9._@-]/g, '-');
      lines.push(
        'BEGIN:VEVENT',
        `UID:${safeUid}`,
        `DTSTAMP:${nowStamp}`,
        `DTSTART;VALUE=DATE:${span.start}`,
        `DTEND;VALUE=DATE:${span.end}`,
        `SUMMARY:${escapeIcsText(entry.summary)}`,
        `DESCRIPTION:${escapeIcsText(`${entry.description} (${entry.periode})`)}`,
        'END:VEVENT',
      );
    });
  }

  lines.push('END:VCALENDAR');
  return `${lines.join('\r\n')}\r\n`;
}

export function downloadAcademicCalendarIcs(
  calendar: AcademicCalendarData,
  lang: 'id' | 'en' = 'id',
): void {
  const icsContent = buildAcademicCalendarIcs(calendar, lang);
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'kalender-akademik-fik-unjaya.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// # Muat logo Universitas Jayabaya menjadi data URL PNG secara aman (jika gagal, PDF tetap dibuat rapi tanpa logo)
async function loadLogoDataUrl(src: string): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(src, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

// # Membuat & langsung mengunduh file PDF kop surat resmi Universitas Jayabaya (ramah HP, hemat tinta cetak)
export async function downloadAcademicCalendarPdf(
  calendar: AcademicCalendarData,
  lang: 'id' | 'en' = 'id',
): Promise<void> {
  const [{ jsPDF }, { default: autoTable }, logoDataUrl] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
    loadLogoDataUrl('/images/logo-unjaya.png'),
  ]);

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2;
  const isEn = lang === 'en';

  // Garis aksen atas kop surat (Royal Navy + Emas Akademik — bersih & hemat tinta cetak)
  doc.setFillColor(11, 35, 88);
  doc.rect(0, 0, pageWidth, 2.4, 'F');
  doc.setFillColor(217, 155, 28);
  doc.rect(0, 2.4, pageWidth, 0.8, 'F');

  // Kop Surat Resmi
  const headerTopY = 10;
  let titleStartX = marginX;
  if (logoDataUrl) {
    try {
      doc.addImage(logoDataUrl, 'PNG', marginX, headerTopY, 15, 15);
      titleStartX = marginX + 19;
    } catch {
      titleStartX = marginX;
    }
  }

  doc.setTextColor(180, 122, 12);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text(
    isEn
      ? 'FACULTY OF COMPUTER SCIENCE · UNIVERSITAS JAYABAYA'
      : 'FAKULTAS ILMU KOMPUTER · UNIVERSITAS JAYABAYA',
    titleStartX,
    headerTopY + 3.5,
  );

  doc.setTextColor(11, 35, 88);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  const titleLines = doc.splitTextToSize(
    calendar.judul,
    contentWidth - (titleStartX - marginX) - 2,
  );
  doc.text(titleLines, titleStartX, headerTopY + 9.2);

  const afterTitleY = headerTopY + 9.2 + Math.max(0, titleLines.length - 1) * 5 + 4.4;
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(
    `${calendar.subtitle} · ${isEn ? 'Pulomas Campus, East Jakarta' : 'Kampus Pulomas, Jakarta Timur'}`,
    titleStartX,
    afterTitleY,
  );

  const dividerY = Math.max(headerTopY + 18, afterTitleY + 4);
  doc.setDrawColor(11, 35, 88);
  doc.setLineWidth(0.5);
  doc.line(marginX, dividerY, pageWidth - marginX, dividerY);
  doc.setDrawColor(217, 155, 28);
  doc.setLineWidth(0.25);
  doc.line(marginX, dividerY + 0.9, pageWidth - marginX, dividerY + 0.9);

  // Paragraf pengantar singkat
  let currentY = dividerY + 6.5;
  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.7);
  const introLines = doc.splitTextToSize(calendar.intro, contentWidth);
  doc.text(introLines, marginX, currentY);
  currentY += introLines.length * 4 + 3.5;

  // Ringkasan 4 Tanggal Penting (Executive Strip)
  const keyDates = extractKeyDates(calendar, lang);
  if (keyDates.length > 0) {
    const stripHeight = 14.5;
    doc.setFillColor(244, 247, 252);
    doc.setDrawColor(219, 228, 242);
    doc.setLineWidth(0.25);
    doc.roundedRect(marginX, currentY, contentWidth, stripHeight, 1.5, 1.5, 'FD');

    const colW = contentWidth / keyDates.length;
    keyDates.forEach((kd, idx) => {
      const cellX = marginX + idx * colW;
      if (idx > 0) {
        doc.setDrawColor(219, 228, 242);
        doc.line(cellX, currentY + 3, cellX, currentY + stripHeight - 3);
      }
      if (kd.tone === 'amber') {
        doc.setFillColor(217, 155, 28);
        doc.rect(cellX, currentY, 1.1, stripHeight, 'F');
      }
      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.5);
      doc.text(kd.label.toUpperCase(), cellX + 3.5, currentY + 5.2);

      if (kd.tone === 'amber') {
        doc.setTextColor(180, 83, 9);
      } else {
        doc.setTextColor(11, 35, 88);
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.6);
      const valLines = doc.splitTextToSize(kd.value, colW - 6);
      doc.text(valLines[0] ?? kd.value, cellX + 3.5, currentY + 10.2);
    });

    currentY += stripHeight + 7;
  }

  // Render tiap kelompok sebagai tabel editorial minimalis (garis horizontal bersih tanpa kotak berat)
  const sections = buildCalendarPdfSections(calendar, lang);
  for (const section of sections) {
    if (currentY > pageHeight - 36) {
      doc.addPage();
      currentY = 16;
    }

    // Lencana huruf kelompok (A, B, C, D, E, ...)
    const badgeSize = 5.6;
    if (section.accentOrange) {
      doc.setFillColor(180, 83, 9);
    } else {
      doc.setFillColor(11, 35, 88);
    }
    doc.roundedRect(marginX, currentY - 4.2, badgeSize, badgeSize, 0.9, 0.9, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(section.code, marginX + badgeSize / 2, currentY - 0.3, { align: 'center' });

    doc.setTextColor(11, 35, 88);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.2);
    doc.text(stripSectionPrefix(section.title), marginX + badgeSize + 2.5, currentY - 0.2);

    if (section.subtitle) {
      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.6);
      doc.text(section.subtitle, marginX + badgeSize + 2.5, currentY + 3.5);
      currentY += 5.5;
    } else {
      currentY += 2.6;
    }

    autoTable(doc, {
      startY: currentY,
      head: [[section.col1Label.toUpperCase(), section.col2Label.toUpperCase()]],
      body: section.rows,
      theme: 'plain',
      margin: { left: marginX, right: marginX },
      styles: {
        font: 'helvetica',
        fontSize: 8.6,
        cellPadding: { top: 2.6, right: 2.5, bottom: 2.6, left: 2.5 },
        textColor: [30, 41, 59],
        overflow: 'linebreak',
      },
      headStyles: {
        fillColor: [248, 250, 252],
        textColor: [71, 85, 105],
        fontStyle: 'bold',
        fontSize: 7.2,
      },
      alternateRowStyles: {
        fillColor: [250, 252, 255],
      },
      columnStyles: {
        0: { cellWidth: contentWidth * 0.62 },
        1: {
          cellWidth: contentWidth * 0.38,
          halign: 'right',
          fontStyle: 'bold',
          textColor: section.accentOrange ? [180, 83, 9] : [11, 35, 88],
        },
      },
      didDrawCell: (data) => {
        if (data.section === 'head') {
          doc.setDrawColor(11, 35, 88);
          doc.setLineWidth(0.35);
          doc.line(
            data.cell.x,
            data.cell.y + data.cell.height,
            data.cell.x + data.cell.width,
            data.cell.y + data.cell.height,
          );
        } else if (data.section === 'body') {
          doc.setDrawColor(226, 232, 240);
          doc.setLineWidth(0.18);
          doc.line(
            data.cell.x,
            data.cell.y + data.cell.height,
            data.cell.x + data.cell.width,
            data.cell.y + data.cell.height,
          );
        }
      },
    });

    const lastAutoTable = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable;
    currentY = (lastAutoTable?.finalY ?? currentY + 10) + 8.2;
  }

  // Blok catatan penutup resmi
  if (currentY > pageHeight - 28) {
    doc.addPage();
    currentY = 18;
  }
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.line(marginX, currentY, pageWidth - marginX, currentY);
  currentY += 5;
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const closingLines = doc.splitTextToSize(`*) ${calendar.catatanPenutup}`, contentWidth);
  doc.text(closingLines, marginX, currentY);
  currentY += closingLines.length * 3.8 + 2.8;
  doc.setTextColor(11, 35, 88);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(calendar.penetapan, marginX, currentY);

  // Kaki halaman resmi & nomor halaman di setiap lembar PDF
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    doc.line(marginX, pageHeight - 12, pageWidth - marginX, pageHeight - 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(100, 116, 139);
    doc.text(
      isEn
        ? 'Dummy Website · Faculty of Computer Science, Universitas Jayabaya · Pulomas, East Jakarta'
        : 'Website Dummy · Fakultas Ilmu Komputer Universitas Jayabaya · Pulomas, Jakarta Timur',
      marginX,
      pageHeight - 7.5,
    );
    doc.setFont('helvetica', 'bold');
    doc.text(
      isEn ? `Page ${p} of ${totalPages}` : `Halaman ${p} dari ${totalPages}`,
      pageWidth - marginX,
      pageHeight - 7.5,
      { align: 'right' },
    );
  }

  doc.save('kalender-akademik-fik-unjaya.pdf');
}
