import assert from 'node:assert/strict';
import test from 'node:test';
import {
  maskProtectedTerms,
  parseGoogleGtxResponse,
  unmaskProtectedTerms,
} from './translationHelper.ts';

test('maskProtectedTerms protects university names, degrees, acronyms, emails, and URLs', () => {
  const input =
    'Dr. Ir. Hendra Wijaya, M.Kom. mengajar di Universitas Jayabaya (FIK Unjaya) Kampus Pulomas, hubungi hendra@jayabaya.ac.id atau https://jayabaya.ac.id';
  const { masked, tokens } = maskProtectedTerms(input);

  assert.ok(!masked.includes('Universitas Jayabaya'));
  assert.ok(!masked.includes('M.Kom.'));
  assert.ok(!masked.includes('FIK Unjaya'));
  assert.ok(!masked.includes('hendra@jayabaya.ac.id'));
  assert.ok(!masked.includes('https://jayabaya.ac.id'));

  // Simulasikan teks sudah diterjemahkan ke bahasa Inggris dengan spasi sedikit berubah pada token
  const simulated = masked
    .replace('mengajar di', 'teaches at')
    .replace('[[KEEP_0]]', '[[ KEEP_0 ]]');
  const restored = unmaskProtectedTerms(simulated, tokens);

  assert.ok(restored.includes('Dr. Ir. Hendra Wijaya, M.Kom.'));
  assert.ok(restored.includes('teaches at Universitas Jayabaya'));
  assert.ok(restored.includes('FIK Unjaya'));
  assert.ok(restored.includes('Kampus Pulomas'));
  assert.ok(restored.includes('hendra@jayabaya.ac.id'));
  assert.ok(restored.includes('https://jayabaya.ac.id'));
});

test('maskProtectedTerms does not corrupt ordinary words containing short acronyms', () => {
  const input = 'Mahasiswa membuat grafik dan hasil analisis.';
  const { masked, tokens } = maskProtectedTerms(input);
  assert.equal(masked, input);
  assert.equal(tokens.length, 0);
});

test('parseGoogleGtxResponse merges translated sentence chunks safely', () => {
  const sample = [
    [
      ['Hello ', 'Halo '],
      ['academic world.', 'dunia akademik.'],
    ],
    null,
    'id',
  ];
  assert.equal(parseGoogleGtxResponse(sample), 'Hello academic world.');
  assert.equal(parseGoogleGtxResponse(null), null);
  assert.equal(parseGoogleGtxResponse({}), null);
});
