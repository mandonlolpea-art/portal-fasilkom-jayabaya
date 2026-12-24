import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_SITE_URL, resolveSiteUrl } from './siteUrl.ts';

test('resolveSiteUrl kembali ke default saat kosong atau placeholder', () => {
  assert.equal(resolveSiteUrl(undefined), DEFAULT_SITE_URL);
  assert.equal(resolveSiteUrl(''), DEFAULT_SITE_URL);
  assert.equal(resolveSiteUrl('   '), DEFAULT_SITE_URL);
  assert.equal(resolveSiteUrl('MY_APP_URL'), DEFAULT_SITE_URL);
  assert.equal(resolveSiteUrl('my_app_url'), DEFAULT_SITE_URL);
});

test('resolveSiteUrl kembali ke default untuk format URL tidak valid atau protokol tidak aman', () => {
  assert.equal(resolveSiteUrl('fasilkom.jayabaya.ac.id'), DEFAULT_SITE_URL);
  assert.equal(resolveSiteUrl('not a url'), DEFAULT_SITE_URL);
  assert.equal(resolveSiteUrl('javascript:alert(1)'), DEFAULT_SITE_URL);
  assert.equal(resolveSiteUrl('ftp://example.com'), DEFAULT_SITE_URL);
});

test('resolveSiteUrl menerima URL https/http valid dan menghapus garis miring di akhir', () => {
  assert.equal(
    resolveSiteUrl('https://fasilkom-jayabaya.vercel.app'),
    'https://fasilkom-jayabaya.vercel.app',
  );
  assert.equal(
    resolveSiteUrl('https://fasilkom-jayabaya.vercel.app/'),
    'https://fasilkom-jayabaya.vercel.app',
  );
  assert.equal(
    resolveSiteUrl('  http://localhost:3000///  '),
    'http://localhost:3000',
  );
  assert.equal(
    resolveSiteUrl('https://jayabaya.ac.id/fasilkom/'),
    'https://jayabaya.ac.id/fasilkom',
  );
});
