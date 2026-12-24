// # File validasi form Admin: memeriksa isian semua modul Admin sebelum dikirim ke server agar pesan galat muncul jelas per kolom
import type { FieldErrors } from './articleStore';
import { isSafeAssetUrl, isValidEmailAddress } from './serverValidation';

export function validateOptionalPhotoUrl(foto: string): string | undefined {
  const clean = foto.trim();
  if (!clean) return undefined;
  if (!isSafeAssetUrl(clean)) {
    return 'URL foto harus berupa path lokal (/uploads/... atau /images/...) atau URL https:// yang valid.';
  }
  return undefined;
}

export function validateAnnouncementForm(input: {
  label: string;
  judul: string;
  tanggal: string;
  ringkas: string;
}): FieldErrors<'label' | 'judul' | 'tanggal' | 'ringkas'> {
  const errors: FieldErrors<'label' | 'judul' | 'tanggal' | 'ringkas'> = {};
  if (input.label.trim().length < 2) {
    errors.label = 'Label pengumuman minimal 2 karakter.';
  }
  if (input.tanggal.trim().length < 3) {
    errors.tanggal = 'Tanggal atau periode wajib diisi (min. 3 karakter).';
  }
  if (input.judul.trim().length < 5) {
    errors.judul = 'Judul pengumuman minimal 5 karakter.';
  }
  if (input.ringkas.trim().length < 8) {
    errors.ringkas = 'Ringkasan pengumuman minimal 8 karakter.';
  }
  return errors;
}

export function validateCalendarEventForm(input: {
  bagian?: string;
  kegiatan: string;
  periode: string;
}): FieldErrors<'bagian' | 'kegiatan' | 'periode'> {
  const errors: FieldErrors<'bagian' | 'kegiatan' | 'periode'> = {};
  if (input.bagian !== undefined && input.bagian.trim().length < 2) {
    errors.bagian = 'Kelompok kalender minimal 2 karakter.';
  }
  if (input.kegiatan.trim().length < 3) {
    errors.kegiatan = 'Nama kegiatan minimal 3 karakter.';
  }
  if (input.periode.trim().length < 3) {
    errors.periode = 'Periode atau tanggal wajib diisi (min. 3 karakter).';
  }
  return errors;
}

export function validateCalendarMetaForm(input: {
  judul: string;
  subtitle: string;
  intro: string;
}): FieldErrors<'judul' | 'subtitle' | 'intro'> {
  const errors: FieldErrors<'judul' | 'subtitle' | 'intro'> = {};
  if (!input.judul.trim()) errors.judul = 'Judul kalender wajib diisi.';
  if (!input.subtitle.trim()) errors.subtitle = 'Subjudul lembaga wajib diisi.';
  if (!input.intro.trim()) errors.intro = 'Pengantar kalender wajib diisi.';
  return errors;
}

export function validateWorkProgramForm(input: {
  judul: string;
  bidang: string;
  tanggal: string;
  penanggungJawab: string;
  targetPeserta: string;
  ringkasan: string;
  foto: string;
}): FieldErrors<
  'judul' | 'bidang' | 'tanggal' | 'penanggungJawab' | 'targetPeserta' | 'ringkasan' | 'foto'
> {
  const errors: FieldErrors<
    'judul' | 'bidang' | 'tanggal' | 'penanggungJawab' | 'targetPeserta' | 'ringkasan' | 'foto'
  > = {};
  if (input.judul.trim().length < 4) {
    errors.judul = 'Judul program kerja minimal 4 karakter.';
  }
  if (input.bidang.trim().length < 2) {
    errors.bidang = 'Nama bidang minimal 2 karakter.';
  }
  if (input.tanggal.trim().length < 3) {
    errors.tanggal = 'Tanggal pelaksanaan minimal 3 karakter.';
  }
  if (input.penanggungJawab.trim().length < 2) {
    errors.penanggungJawab = 'Penanggung jawab minimal 2 karakter.';
  }
  if (input.targetPeserta.trim().length < 2) {
    errors.targetPeserta = 'Target peserta minimal 2 karakter.';
  }
  if (input.ringkasan.trim().length < 10) {
    errors.ringkasan = 'Ringkasan program kerja minimal 10 karakter.';
  }
  const fotoErr = validateOptionalPhotoUrl(input.foto);
  if (fotoErr) errors.foto = fotoErr;
  return errors;
}

export function validateMeetingAgendaForm(input: {
  hari: string;
  bulan: string;
  tahun: string;
  judul: string;
  waktu: string;
  tempat: string;
  pemimpin: string;
  ringkas: string;
}): FieldErrors<
  'hari' | 'bulan' | 'tahun' | 'judul' | 'waktu' | 'tempat' | 'pemimpin' | 'ringkas'
> {
  const errors: FieldErrors<
    'hari' | 'bulan' | 'tahun' | 'judul' | 'waktu' | 'tempat' | 'pemimpin' | 'ringkas'
  > = {};
  if (!input.hari.trim()) errors.hari = 'Tanggal wajib diisi.';
  if (!input.bulan.trim()) errors.bulan = 'Bulan wajib diisi.';
  if (!input.tahun.trim()) errors.tahun = 'Tahun wajib diisi.';
  if (input.judul.trim().length < 4) errors.judul = 'Judul rapat minimal 4 karakter.';
  if (!input.waktu.trim()) errors.waktu = 'Waktu rapat wajib diisi.';
  if (!input.tempat.trim()) errors.tempat = 'Tempat rapat wajib diisi.';
  if (!input.pemimpin.trim()) errors.pemimpin = 'Pemimpin rapat wajib diisi.';
  if (input.ringkas.trim().length < 8) {
    errors.ringkas = 'Pokok pembahasan minimal 8 karakter.';
  }
  return errors;
}

export function validateLecturerForm(input: {
  nama: string;
  jabatan: string;
  pendidikan: string;
  email: string;
  foto: string;
}): FieldErrors<'nama' | 'jabatan' | 'pendidikan' | 'email' | 'foto'> {
  const errors: FieldErrors<'nama' | 'jabatan' | 'pendidikan' | 'email' | 'foto'> = {};
  if (input.nama.trim().length < 3) {
    errors.nama = 'Nama dosen dan gelar minimal 3 karakter.';
  }
  if (input.jabatan.trim().length < 2) {
    errors.jabatan = 'Jabatan di kampus wajib diisi (min. 2 karakter).';
  }
  if (input.pendidikan.trim().length < 2) {
    errors.pendidikan = 'Gelar atau pendidikan terakhir wajib diisi.';
  }
  if (!isValidEmailAddress(input.email)) {
    errors.email = 'Format alamat email dosen belum valid.';
  }
  const fotoErr = validateOptionalPhotoUrl(input.foto);
  if (fotoErr) errors.foto = fotoErr;
  return errors;
}

export function validateAlumniForm(input: {
  nama: string;
  angkatan?: string;
  peran: string;
  perusahaan: string;
  kutipan: string;
  foto: string;
}): FieldErrors<'nama' | 'angkatan' | 'peran' | 'perusahaan' | 'kutipan' | 'foto'> {
  const errors: FieldErrors<'nama' | 'angkatan' | 'peran' | 'perusahaan' | 'kutipan' | 'foto'> = {};
  if (input.nama.trim().length < 3) errors.nama = 'Nama alumni minimal 3 karakter.';
  if (input.angkatan && input.angkatan.trim() !== '') {
    const thn = Number(input.angkatan);
    if (!Number.isInteger(thn) || thn < 1990 || thn > 2035) {
      errors.angkatan = 'Tahun angkatan harus di antara 1990 sampai 2035.';
    }
  }
  if (input.peran.trim().length < 2) errors.peran = 'Jabatan/peran minimal 2 karakter.';
  if (input.perusahaan.trim().length < 2) errors.perusahaan = 'Instansi/perusahaan minimal 2 karakter.';
  if (input.kutipan.trim().length < 8) errors.kutipan = 'Testimoni alumni minimal 8 karakter.';
  const fotoErr = validateOptionalPhotoUrl(input.foto);
  if (fotoErr) errors.foto = fotoErr;
  return errors;
}

export function validateScholarshipForm(input: {
  nama: string;
  penyelenggara: string;
  ringkas: string;
  manfaatText: string;
  syaratText: string;
}): FieldErrors<'nama' | 'penyelenggara' | 'ringkas' | 'manfaatText' | 'syaratText'> {
  const errors: FieldErrors<'nama' | 'penyelenggara' | 'ringkas' | 'manfaatText' | 'syaratText'> = {};
  if (input.nama.trim().length < 3) errors.nama = 'Nama program beasiswa minimal 3 karakter.';
  if (input.penyelenggara.trim().length < 3) errors.penyelenggara = 'Nama penyelenggara minimal 3 karakter.';
  if (input.ringkas.trim().length < 10) errors.ringkas = 'Deskripsi singkat minimal 10 karakter.';
  const manfaat = input.manfaatText
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  if (manfaat.length === 0) errors.manfaatText = 'Isi minimal satu poin manfaat beasiswa.';
  const syarat = input.syaratText
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  if (syarat.length === 0) errors.syaratText = 'Isi minimal satu syarat utama beasiswa.';
  return errors;
}

export function validateFacultySettingsForm(input: {
  highlights: { angka: string; label: string; keterangan: string }[];
  namaResmi: string;
  universitas: string;
  akreditasiInstitusi: string;
  visi: string;
  misiText: string;
  goalsText: string;
  email: string;
  telepon: string;
  alamat: string;
}): FieldErrors<
  'highlights' | 'namaResmi' | 'universitas' | 'akreditasiInstitusi' | 'visi' | 'misiText' | 'goalsText' | 'email' | 'telepon' | 'alamat'
> {
  const errors: FieldErrors<
    'highlights' | 'namaResmi' | 'universitas' | 'akreditasiInstitusi' | 'visi' | 'misiText' | 'goalsText' | 'email' | 'telepon' | 'alamat'
  > = {};
  if (
    input.highlights.length === 0 ||
    input.highlights.some((h) => !h.angka.trim() || !h.label.trim() || !h.keterangan.trim())
  ) {
    errors.highlights = 'Setiap kartu sorotan angka wajib memiliki angka, label, dan keterangan.';
  }
  if (!input.namaResmi.trim()) errors.namaResmi = 'Nama resmi fakultas wajib diisi.';
  if (!input.universitas.trim()) errors.universitas = 'Nama universitas wajib diisi.';
  if (!input.akreditasiInstitusi.trim()) {
    errors.akreditasiInstitusi = 'Akreditasi institusi wajib diisi.';
  }
  if (input.visi.trim().length < 15) errors.visi = 'Visi fakultas minimal 15 karakter.';
  if (
    input.misiText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean).length === 0
  ) {
    errors.misiText = 'Isi minimal satu butir misi fakultas.';
  }
  if (
    input.goalsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean).length === 0
  ) {
    errors.goalsText = 'Isi minimal satu butir tujuan strategis.';
  }
  if (!isValidEmailAddress(input.email)) errors.email = 'Format email sekretariat tidak valid.';
  if (!input.telepon.trim()) errors.telepon = 'Nomor telepon wajib diisi.';
  if (!input.alamat.trim()) errors.alamat = 'Alamat kampus wajib diisi.';
  return errors;
}

export function validateAdminInviteForm(input: {
  email: string;
  displayName: string;
  password?: string;
}): FieldErrors<'email' | 'displayName' | 'password'> {
  const errors: FieldErrors<'email' | 'displayName' | 'password'> = {};
  if (!isValidEmailAddress(input.email)) {
    errors.email = 'Format alamat email admin belum valid.';
  }
  if (input.displayName.trim().length > 0 && input.displayName.trim().length < 2) {
    errors.displayName = 'Nama pengelola minimal 2 karakter.';
  }
  if (input.password && input.password.length > 0 && (input.password.length < 8 || input.password.length > 128)) {
    errors.password = 'Kata sandi akun admin minimal 8 hingga 128 karakter.';
  }
  return errors;
}

export function validatePasswordResetForm(input: {
  password: string;
  confirmPassword: string;
}): FieldErrors<'password' | 'confirmPassword'> {
  const errors: FieldErrors<'password' | 'confirmPassword'> = {};
  if (input.password.length < 8 || input.password.length > 128) {
    errors.password = 'Kata sandi baru minimal 8 hingga 128 karakter.';
  }
  if (input.password !== input.confirmPassword) {
    errors.confirmPassword = 'Konfirmasi kata sandi tidak cocok.';
  }
  return errors;
}

// # Validasi form Galeri Kampus di Dashboard Admin (mendukung banyak foto dalam 1 kegiatan)
export function validateGalleryForm(input: {
  judul: string;
  tanggal: string;
  foto?: string;
  fotos?: string[];
}): FieldErrors<'judul' | 'tanggal' | 'foto'> {
  const errors: FieldErrors<'judul' | 'tanggal' | 'foto'> = {};
  if (input.judul.trim().length < 4) {
    errors.judul = 'Judul kegiatan galeri minimal 4 karakter.';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.tanggal.trim())) {
    errors.tanggal = 'Format tanggal harus YYYY-MM-DD.';
  }
  const list = (input.fotos && input.fotos.length > 0
    ? input.fotos
    : input.foto
      ? [input.foto]
      : []
  ).map((u) => u.trim()).filter(Boolean);

  if (list.length === 0) {
    errors.foto = 'Silakan unggah minimal satu foto kegiatan terlebih dahulu.';
  } else if (list.length > 20) {
    errors.foto = 'Maksimal 20 foto dalam satu kegiatan galeri.';
  } else {
    const invalid = list.find((u) => !isSafeAssetUrl(u));
    if (invalid) {
      errors.foto = 'Semua URL foto harus berupa path lokal (/uploads/... atau /images/...) atau URL https:// yang valid.';
    }
  }
  return errors;
}

// # Validasi form Penelitian & Publikasi Ilmiah di Dashboard Admin
export function validateResearchForm(input: {
  judul: string;
  penulis: string;
  tahun: string;
  jenis?: string;
  publikasi: string;
  tautan: string;
  foto?: string;
}): FieldErrors<'judul' | 'penulis' | 'tahun' | 'publikasi' | 'tautan' | 'foto'> {
  const errors: FieldErrors<'judul' | 'penulis' | 'tahun' | 'publikasi' | 'tautan' | 'foto'> = {};
  if (input.judul.trim().length < 6) {
    errors.judul = 'Judul penelitian minimal 6 karakter.';
  }
  if (input.penulis.trim().length < 3) {
    errors.penulis = 'Nama penulis wajib diisi.';
  }
  const yr = Number(input.tahun);
  if (!Number.isInteger(yr) || yr < 1995 || yr > 2035) {
    errors.tahun = 'Tahun harus di antara 1995 sampai 2035.';
  }
  if (input.publikasi.trim().length < 3) {
    errors.publikasi = 'Nama jurnal, penerbit, atau konferensi wajib diisi.';
  }
  if (input.tautan.trim()) {
    const cleanTautan = input.tautan.trim();
    const isSafeInternal = cleanTautan.startsWith('/artikel/') && !/[\s<>"'`]/.test(cleanTautan);
    if (!isSafeInternal) {
      try {
        const parsed = new URL(cleanTautan);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          errors.tautan = 'Tautan harus diawali https:// atau http://.';
        }
      } catch {
        errors.tautan = 'Format URL tautan belum valid.';
      }
    }
  }
  if (input.jenis === 'Pengabdian' && !input.foto?.trim()) {
    errors.foto = 'Kegiatan Pengabdian (PKM) wajib menyertakan foto dokumentasi.';
  } else if (input.foto) {
    const fotoErr = validateOptionalPhotoUrl(input.foto);
    if (fotoErr) errors.foto = fotoErr;
  }
  return errors;
}

// # Validasi form profil Ikatan Alumni di Dashboard Admin
export function validateIkatanAlumniForm(input: {
  nama: string;
  singkatan: string;
  tentang: string;
  visi: string;
  email: string;
  tautanDaftar: string;
}): FieldErrors<'nama' | 'singkatan' | 'tentang' | 'visi' | 'email' | 'tautanDaftar'> {
  const errors: FieldErrors<'nama' | 'singkatan' | 'tentang' | 'visi' | 'email' | 'tautanDaftar'> = {};
  if (input.nama.trim().length < 4) {
    errors.nama = 'Nama organisasi ikatan alumni minimal 4 karakter.';
  }
  if (input.singkatan.trim().length < 2) {
    errors.singkatan = 'Singkatan wajib diisi.';
  }
  if (input.tentang.trim().length < 20) {
    errors.tentang = 'Deskripsi tentang ikatan alumni minimal 20 karakter.';
  }
  if (input.visi.trim().length < 15) {
    errors.visi = 'Visi ikatan alumni minimal 15 karakter.';
  }
  if (input.email.trim() && !isValidEmailAddress(input.email)) {
    errors.email = 'Format email ikatan alumni belum valid.';
  }
  if (input.tautanDaftar.trim()) {
    try {
      const parsed = new URL(input.tautanDaftar.trim());
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        errors.tautanDaftar = 'Tautan harus diawali https:// atau http://.';
      }
    } catch {
      errors.tautanDaftar = 'Format tautan pendaftaran belum valid.';
    }
  }
  return errors;
}

