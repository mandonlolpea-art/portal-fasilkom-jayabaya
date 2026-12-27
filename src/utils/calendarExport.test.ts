import assert from 'node:assert/strict';
import test from 'node:test';
import { ACADEMIC_CALENDAR } from '../data/facultyData.ts';
import type { AcademicCalendarData } from '../types/faculty.ts';
import {
  buildAcademicCalendarIcs,
  buildCalendarPdfSections,
  extractKeyDates,
} from './calendarExport.ts';
import { parseIndonesianDateSpans } from './calendarMonths.ts';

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
  assert.ok(sectionsId.some((s) => s.title === 'A. Pra Semester' && s.code === 'A'));
  assert.ok(sectionsId.some((s) => s.title === 'B. Kegiatan Akademik' && s.code === 'B'));
  assert.ok(sectionsId.some((s) => s.title === 'C. Semester Antara' && s.code === 'C'));
  assert.ok(
    sectionsId.some((s) => s.title === 'D. Batas Akhir Pelaporan Akademik' && s.code === 'D'),
  );
  assert.ok(
    sectionsId.some((s) => s.title === 'E. Hari Libur dan Cuti Bersama' && s.code === 'E'),
  );
  assert.ok(sectionsId.some((s) => s.title === 'F. Agenda Khusus Wisuda' && s.code === 'F'));

  const sectionsEn = buildCalendarPdfSections(sampleCal, 'en');
  assert.ok(sectionsEn.some((s) => s.title === 'A. Pre-Semester'));
  assert.ok(sectionsEn.some((s) => s.title === 'E. Public Holidays & Collective Leave'));
});

test('extractKeyDates mengambil 4 sorotan tanggal terpenting secara dinamis', () => {
  const items = extractKeyDates(ACADEMIC_CALENDAR, 'id');
  assert.equal(items.length, 4);
  assert.equal(items[0]?.label, 'KRS & Pembayaran');
  assert.equal(items[3]?.tone, 'amber');
});

test('parseIndonesianDateSpans dan buildAcademicCalendarIcs mengurai tanggal tunggal, rentang, dan daftar hari', () => {
  assert.deepEqual(parseIndonesianDateSpans('8 Maret 2027'), [
    { start: '20270308', end: '20270309' },
  ]);
  assert.deepEqual(parseIndonesianDateSpans('26 – 30 April 2027'), [
    { start: '20270426', end: '20270501' },
  ]);
  assert.deepEqual(parseIndonesianDateSpans('15 Februari – 9 April 2027'), [
    { start: '20270215', end: '20270410' },
  ]);
  assert.deepEqual(parseIndonesianDateSpans('9, 12, dan 15 Maret 2027'), [
    { start: '20270309', end: '20270310' },
    { start: '20270312', end: '20270313' },
    { start: '20270315', end: '20270316' },
  ]);
  assert.deepEqual(parseIndonesianDateSpans('28 Desember 2026 – 3 Januari 2027'), [
    { start: '20261228', end: '20270104' },
  ]);

  const ics = buildAcademicCalendarIcs(ACADEMIC_CALENDAR, 'id');
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n'));
  assert.ok(ics.includes('BEGIN:VEVENT\r\n'));
  assert.ok(ics.includes('DTSTART;VALUE=DATE:20270301\r\n'));
  assert.ok(ics.includes('SUMMARY:Ujian Tengah Semester (UTS)\r\n'));
  assert.ok(ics.trimEnd().endsWith('END:VCALENDAR'));
});
