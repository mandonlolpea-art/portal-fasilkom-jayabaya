// # File pengujian otomatis (unit test) untuk validasi form admin dan dukungan foto opsional tanpa foto contoh bawaan
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateAdminInviteForm,
  validateAlumniForm,
  validateAnnouncementForm,
  validateCalendarEventForm,
  validateFacultySettingsForm,
  validateGalleryForm,
  validateLecturerForm,
  validateMeetingAgendaForm,
  validateOptionalPhotoUrl,
  validatePasswordResetForm,
  validateResearchForm,
  validateScholarshipForm,
  validateWorkProgramForm,
} from './adminFormValidation';
import {
  parseArticlePayload,
  parseWorkProgramPayload,
} from './serverValidation';

test('serverValidation allows empty optional foto cleanly without inserting sample image paths', () => {
  const articleRes = parseArticlePayload({
    judul: 'Workshop Keamanan Sistem Informasi',
    kategori: 'Akademik',
    isi: 'Kegiatan workshop membahas pengelolaan keamanan jaringan dan sistem informasi kampus.',
    foto: '',
    caption: '',
    penulis: 'Humas FIK',
    status: 'terbit',
    tanggal: '2026-12-10',
  });
  assert.equal(articleRes.ok, true);
  if (articleRes.ok) {
    assert.equal(articleRes.data.foto, '');
  }

  const prokerRes = parseWorkProgramPayload({
    judul: 'Pelatihan UI/UX Terapan',
    bidang: 'Akademik',
    tanggal: '12 Januari 2027',
    status: 'Direncanakan',
    foto: '',
    ringkasan: 'Pelatihan praktik desain antarmuka web modern bagi mahasiswa baru.',
    penanggungJawab: 'Kaprodi SI',
    targetPeserta: 'Mahasiswa FIK',
  });
  assert.equal(prokerRes.ok, true);
  if (prokerRes.ok) {
    assert.equal(prokerRes.data.foto, '');
  }
});

test('validateOptionalPhotoUrl rejects unsafe urls and accepts empty or /uploads urls', () => {
  assert.equal(validateOptionalPhotoUrl(''), undefined);
  assert.equal(validateOptionalPhotoUrl('/uploads/media-123.jpg'), undefined);
  assert.equal(validateOptionalPhotoUrl('https://jayabaya.ac.id/foto.png'), undefined);
  assert.ok(validateOptionalPhotoUrl('javascript:alert(1)'));
});

test('admin form validators report accurate per-field errors and pass on complete valid inputs', () => {
  assert.ok(
    validateAnnouncementForm({ label: 'A', judul: 'Hi', tanggal: '1', ringkas: 'Pendek' }).judul,
  );
  assert.deepEqual(
    validateAnnouncementForm({
      label: 'Info Akademik',
      judul: 'Jadwal Pengisian KRS Semester Genap',
      tanggal: '15 Feb 2027',
      ringkas: 'Pengisian KRS dilaksanakan secara daring melalui portal SIAKAD.',
    }),
    {},
  );

  assert.ok(validateCalendarEventForm({ bagian: 'A', kegiatan: 'A', periode: 'B' }).bagian);
  assert.deepEqual(
    validateCalendarEventForm({
      bagian: 'F. Agenda Tambahan',
      kegiatan: 'Perkuliahan Minggu Pertama',
      periode: '1 Maret 2027',
    }),
    {},
  );

  assert.ok(
    validateWorkProgramForm({
      judul: 'ab',
      bidang: '',
      tanggal: '',
      penanggungJawab: '',
      targetPeserta: '',
      ringkasan: 'pendek',
      foto: '',
    }).ringkasan,
  );
  assert.deepEqual(
    validateWorkProgramForm({
      judul: 'Pelatihan Riset Mahasiswa',
      bidang: 'Riset',
      tanggal: '20 Februari 2027',
      penanggungJawab: 'Senat FIK',
      targetPeserta: 'Mahasiswa Angkatan 2025',
      ringkasan: 'Kegiatan bimbingan penulisan karya ilmiah dan proposal hibah mahasiswa.',
      foto: '',
    }),
    {},
  );

  assert.ok(
    validateMeetingAgendaForm({
      hari: '',
      bulan: '',
      tahun: '',
      judul: '',
      waktu: '',
      tempat: '',
      pemimpin: '',
      ringkas: '',
    }).judul,
  );
  assert.deepEqual(
    validateMeetingAgendaForm({
      hari: '12',
      bulan: 'Jan',
      tahun: '2027',
      judul: 'Rapat Koordinasi Kurikulum',
      waktu: '09.00 WIB',
      tempat: 'Ruang Rapat FIK',
      pemimpin: 'Dekan FIK',
      ringkas: 'Pembahasan kesiapan RPS dan jadwal dosen semester genap.',
    }),
    {},
  );

  assert.ok(
    validateLecturerForm({
      nama: 'A',
      jabatan: 'X',
      pendidikan: 'S',
      email: 'salah',
      foto: '',
    }).email,
  );
  assert.deepEqual(
    validateLecturerForm({
      nama: 'Dr. Hendra Wijaya, M.Kom.',
      jabatan: 'Dekan Fakultas',
      pendidikan: 'S3 Ilmu Komputer — UI',
      email: 'hendra@jayabaya.ac.id',
      foto: '',
    }),
    {},
  );

  assert.ok(
    validateAlumniForm({
      nama: 'A',
      angkatan: '1980',
      peran: 'X',
      perusahaan: 'Y',
      kutipan: 'Bagus',
      foto: '',
    }).angkatan,
  );
  assert.deepEqual(
    validateAlumniForm({
      nama: 'Nadia Kusuma, S.Kom.',
      angkatan: '',
      peran: 'Data Analyst',
      perusahaan: 'PT Nusantara',
      kutipan: 'Pengalaman kuliah di Fakultas Ilmu Komputer sangat membekali karier saya.',
      foto: '',
    }),
    {},
  );

  assert.ok(
    validateScholarshipForm({
      nama: 'A',
      penyelenggara: 'B',
      ringkas: 'Pendek',
      manfaatText: '',
      syaratText: '',
    }).manfaatText,
  );

  assert.ok(
    validateFacultySettingsForm({
      highlights: [],
      namaResmi: '',
      universitas: '',
      akreditasiInstitusi: '',
      visi: 'Singkat',
      misiText: '',
      goalsText: '',
      email: 'bukan-email',
      telepon: '',
      alamat: '',
    }).universitas,
  );

  assert.ok(validateAdminInviteForm({ email: 'salah', displayName: 'A', password: '123' }).password);
  assert.deepEqual(
    validateAdminInviteForm({
      email: 'operator@jayabaya.ac.id',
      displayName: 'Operator FIK',
      password: 'PasswordKuat2026',
    }),
    {},
  );

  assert.ok(validatePasswordResetForm({ password: 'abc', confirmPassword: 'def' }).confirmPassword);
  assert.deepEqual(
    validatePasswordResetForm({ password: 'PasswordKuat2026', confirmPassword: 'PasswordKuat2026' }),
    {},
  );

  // Validasi galeri multi-foto
  assert.ok(validateGalleryForm({ judul: 'Kegiatan FIK', tanggal: '2026-12-20', fotos: [] }).foto);
  assert.ok(
    validateGalleryForm({
      judul: 'Kegiatan FIK',
      tanggal: '2026-12-20',
      fotos: ['/images/lab-software-fik.jpg', 'data:text/html,<script>1</script>'],
    }).foto,
  );
  assert.deepEqual(
    validateGalleryForm({
      judul: 'Kegiatan FIK',
      tanggal: '2026-12-20',
      fotos: ['/images/lab-software-fik.jpg', '/images/gedung-kampus-pulomas.png'],
    }),
    {},
  );

  // Validasi foto wajib untuk penelitian jenis Pengabdian (PKM)
  assert.ok(
    validateResearchForm({
      judul: 'PKM Digitalisasi UMKM',
      penulis: 'Dr. Ratna',
      tahun: '2026',
      jenis: 'Pengabdian',
      publikasi: 'LPPM Universitas Jayabaya',
      tautan: '',
      foto: '',
    }).foto,
  );
  assert.deepEqual(
    validateResearchForm({
      judul: 'PKM Digitalisasi UMKM',
      penulis: 'Dr. Ratna',
      tahun: '2026',
      jenis: 'Pengabdian',
      publikasi: 'LPPM Universitas Jayabaya',
      tautan: '',
      foto: '/images/lab-software-fik.jpg',
    }),
    {},
  );
});
