import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isDatabaseConfigured,
  isLocalHost,
  parsePostgresPort,
  resolveDrizzleCredentials,
  resolvePostgresPoolConfig,
} from './dbConfig.ts';

test('isLocalHost mengenali host lokal dan Unix socket', () => {
  assert.equal(isLocalHost('localhost'), true);
  assert.equal(isLocalHost('127.0.0.1'), true);
  assert.equal(isLocalHost('/cloudsql/proj:region:inst'), true);
  assert.equal(isLocalHost('ep-demo.ap-southeast-1.aws.neon.tech'), false);
});

test('parsePostgresPort memvalidasi port dan memakai default 5432', () => {
  assert.equal(parsePostgresPort(undefined), 5432);
  assert.equal(parsePostgresPort(''), 5432);
  assert.equal(parsePostgresPort('5433'), 5433);
  assert.equal(parsePostgresPort('99999'), 5432);
  assert.equal(parsePostgresPort('abc'), 5432);
});

test('isDatabaseConfigured mendukung DATABASE_URL maupun SQL_HOST + SQL_DB_NAME', () => {
  assert.equal(isDatabaseConfigured({}), false);
  assert.equal(
    isDatabaseConfigured({ DATABASE_URL: 'postgresql://u:p@host.neon.tech/db' }),
    true
  );
  assert.equal(
    isDatabaseConfigured({ SQL_HOST: '127.0.0.1', SQL_DB_NAME: 'db_fasilkom_jayabaya' }),
    true
  );
  assert.equal(isDatabaseConfigured({ SQL_HOST: '127.0.0.1' }), false);
});

test('resolvePostgresPoolConfig menonaktifkan SSL di localhost secara default', () => {
  const cfg = resolvePostgresPoolConfig({
    SQL_HOST: '127.0.0.1',
    SQL_PORT: '5433',
    SQL_USER: 'postgres',
    SQL_PASSWORD: 'secret',
    SQL_DB_NAME: 'db_fasilkom_jayabaya',
  });
  assert.equal(cfg.host, '127.0.0.1');
  assert.equal(cfg.port, 5433);
  assert.equal(cfg.ssl, false);
  assert.equal(cfg.options, '-c timezone=UTC');
});

test('resolvePostgresPoolConfig mengaktifkan SSL otomatis untuk DATABASE_URL cloud', () => {
  const cfg = resolvePostgresPoolConfig({
    DATABASE_URL: 'postgresql://user:pass@ep-cool.ap-southeast-1.aws.neon.tech/neondb?sslmode=require',
  });
  assert.equal(
    cfg.connectionString,
    'postgresql://user:pass@ep-cool.ap-southeast-1.aws.neon.tech/neondb?sslmode=require'
  );
  assert.deepEqual(cfg.ssl, { rejectUnauthorized: true });
});

test('resolvePostgresPoolConfig menghormati SQL_SSL=false dan sslmode=disable', () => {
  const byUrl = resolvePostgresPoolConfig({
    DATABASE_URL: 'postgresql://user:pass@remote.internal/db?sslmode=disable',
  });
  assert.equal(byUrl.ssl, false);

  const byEnv = resolvePostgresPoolConfig({
    SQL_HOST: 'db.kampus.ac.id',
    SQL_DB_NAME: 'db_fasilkom',
    SQL_SSL: 'false',
  });
  assert.equal(byEnv.ssl, false);
});

test('resolvePostgresPoolConfig mendukung SQL_SSL_REJECT_UNAUTHORIZED=false', () => {
  const cfg = resolvePostgresPoolConfig({
    SQL_HOST: 'db.kampus.ac.id',
    SQL_DB_NAME: 'db_fasilkom',
    SQL_SSL: 'true',
    SQL_SSL_REJECT_UNAUTHORIZED: 'false',
  });
  assert.deepEqual(cfg.ssl, { rejectUnauthorized: false });
});

test('resolveDrizzleCredentials mengembalikan url atau kredensial terpisah', () => {
  const fromUrl = resolveDrizzleCredentials({
    DATABASE_URL: 'postgresql://user:pass@ep-cool.neon.tech/neondb?sslmode=require',
  });
  assert.ok('url' in fromUrl);
  assert.deepEqual(fromUrl.ssl, { rejectUnauthorized: true });

  const fromParts = resolveDrizzleCredentials({
    SQL_HOST: '127.0.0.1',
    SQL_DB_NAME: 'db_fasilkom_jayabaya',
    SQL_ADMIN_USER: 'postgres',
    SQL_ADMIN_PASSWORD: 'pw',
  });
  assert.ok('host' in fromParts);
  assert.equal(fromParts.port, 5432);
  assert.equal(fromParts.ssl, false);
});
