import assert from 'node:assert/strict';
import test from 'node:test';
import { ACADEMIC_CALENDAR } from '../data/facultyData.ts';
import type { AcademicCalendarData } from '../types/faculty.ts';
import { buildCalendarPdfSections } from './calendarExport.ts';

test('buildCalendarPdfSections menyusun seluruh kelompok standar A–E dan kelompok kustom Admin', () => {
  const sampleCal: AcademicCalendarData = {
    ...ACADEMIC_CALENDAR,
    extraSections: [
      {
        title: 'F. Agenda Khusus Wisuda',
        rows: [
          {
            id: 'extra-1',
            bagian: 'F. Agenda Khusus Wisuda',
            kegiatan: 'Geladi Resik Wisuda',
            periode: '14 Agustus 2027',
          },
        ],
      },
    ],
  };

  const sectionsId = buildCalendarPdfSections(sampleCal, 'id');
  assert.ok(sectionsId.some((s) => s.title === 'A. Pra Semester'));
  assert.ok(sectionsId.some((s) => s.title === 'B. Kegiatan Akademik'));
  assert.ok(sectionsId.some((s) => s.title === 'C. Semester Antara'));
  assert.ok(sectionsId.some((s) => s.title === 'D. Batas Akhir Pelaporan Akademik'));
  assert.ok(sectionsId.some((s) => s.title === 'E. Hari Libur dan Cuti Bersama'));
  assert.ok(sectionsId.some((s) => s.title === 'F. Agenda Khusus Wisuda'));

  const sectionsEn = buildCalendarPdfSections(sampleCal, 'en');
  assert.ok(sectionsEn.some((s) => s.title === 'A. Pre-Semester'));
  assert.ok(sectionsEn.some((s) => s.title === 'E. Public Holidays & Collective Leave'));
});
