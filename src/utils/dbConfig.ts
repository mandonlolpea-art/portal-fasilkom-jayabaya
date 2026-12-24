// # Utilitas konfigurasi koneksi PostgreSQL (mendukung lokal & cloud SSL seperti Neon, Supabase, Render, atau server kampus)

export interface PostgresPoolConfig {
  connectionString?: string;
  host?: string;
  port?: number;
  user?: string;
  password?: string;
  database?: string;
  ssl?: false | { rejectUnauthorized: boolean };
  max: number;
  options: string;
  connectionTimeoutMillis: number;
}

export type DrizzleDbCredentials =
  | {
      url: string;
      ssl?: false | 'require' | { rejectUnauthorized: boolean };
    }
  | {
      host: string;
      port: number;
      user: string;
      password: string;
      database: string;
      ssl: false | { rejectUnauthorized: boolean };
    };

type EnvRecord = Record<string, string | undefined>;

/** Cek apakah host mengarah ke komputer lokal atau Unix socket */
export function isLocalHost(host?: string | null): boolean {
  const cleaned = (host ?? '').trim().toLowerCase();
  if (!cleaned) return true;
  return (
    cleaned === 'localhost' ||
    cleaned === '127.0.0.1' ||
    cleaned === '::1' ||
    cleaned.startsWith('/')
  );
}

/** Parsing boolean sederhana dari variabel environment */
function parseOptionalBool(value?: string | null): boolean | undefined {
  const cleaned = (value ?? '').trim().toLowerCase();
  if (!cleaned) return undefined;
  if (['true', '1', 'yes', 'require'].includes(cleaned)) return true;
  if (['false', '0', 'no', 'disable'].includes(cleaned)) return false;
  return undefined;
}

/** Parsing port PostgreSQL yang aman (default 5432 jika kosong atau tidak valid) */
export function parsePostgresPort(value?: string | null): number {
  const parsed = Number.parseInt((value ?? '').trim(), 10);
  if (!Number.isFinite(parsed) || parsed < 1 || parsed > 65535) {
    return 5432;
  }
  return parsed;
}

/** Tentukan apakah koneksi PostgreSQL harus memakai SSL */
function resolveSslOption(
  hostname: string | undefined,
  sslModeFromUrl: string | null,
  env: EnvRecord
): false | { rejectUnauthorized: boolean } {
  const explicitEnv = parseOptionalBool(env['SQL_SSL']);
  const rejectUnauthorized =
    parseOptionalBool(env['SQL_SSL_REJECT_UNAUTHORIZED']) ?? true;

  // Prioritas 1: pengaturan eksplisit di .env (SQL_SSL=true/false)
  if (explicitEnv === false) return false;
  if (explicitEnv === true) return { rejectUnauthorized };

  // Prioritas 2: parameter sslmode di dalam DATABASE_URL
  const mode = (sslModeFromUrl ?? '').trim().toLowerCase();
  if (mode === 'disable') return false;
  if (['require', 'verify-ca', 'verify-full', 'prefer'].includes(mode)) {
    return { rejectUnauthorized };
  }

  // Prioritas 3: host lokal tanpa SSL, host cloud/remote otomatis aktifkan SSL
  if (isLocalHost(hostname)) return false;
  return { rejectUnauthorized };
}

/** Cek apakah koneksi database sudah dikonfigurasi lewat DATABASE_URL atau SQL_HOST + SQL_DB_NAME */
export function isDatabaseConfigured(env: EnvRecord = process.env): boolean {
  const url = env['DATABASE_URL']?.trim();
  if (url) return true;
  return Boolean(env['SQL_HOST']?.trim() && env['SQL_DB_NAME']?.trim());
}

/** Bentuk objek konfigurasi Pool pg untuk lokal maupun cloud PostgreSQL */
export function resolvePostgresPoolConfig(
  env: EnvRecord = process.env
): PostgresPoolConfig {
  const base = {
    max: 10,
    // Paksa sesi PostgreSQL memakai UTC agar waktu konsisten saat dikonversi ke WIB
    options: '-c timezone=UTC',
    // Beri waktu 10 detik agar database cloud yang baru bangun tidak langsung timeout
    connectionTimeoutMillis: 10000,
  };

  const databaseUrl = env['DATABASE_URL']?.trim();
  if (databaseUrl) {
    let hostname: string | undefined;
    let sslMode: string | null = null;
    try {
      const parsed = new URL(databaseUrl);
      hostname = parsed.hostname;
      sslMode = parsed.searchParams.get('sslmode');
    } catch {
      // Biarkan driver pg menangani jika format URL khusus
    }

    return {
      ...base,
      connectionString: databaseUrl,
      ssl: resolveSslOption(hostname, sslMode, env),
    };
  }

  const host = env['SQL_HOST']?.trim();
  return {
    ...base,
    host,
    port: parsePostgresPort(env['SQL_PORT']),
    user: env['SQL_USER'],
    password: env['SQL_PASSWORD'],
    database: env['SQL_DB_NAME'],
    ssl: resolveSslOption(host, null, env),
  };
}

/** Bentuk kredensial Drizzle Kit (drizzle.config.ts) dari DATABASE_URL atau variabel SQL_* */
export function resolveDrizzleCredentials(
  env: EnvRecord = process.env
): DrizzleDbCredentials {
  const databaseUrl = env['DATABASE_URL']?.trim();
  if (databaseUrl) {
    let hostname: string | undefined;
    let sslMode: string | null = null;
    try {
      const parsed = new URL(databaseUrl);
      hostname = parsed.hostname;
      sslMode = parsed.searchParams.get('sslmode');
    } catch {
      // Gunakan fallback default
    }
    return {
      url: databaseUrl,
      ssl: resolveSslOption(hostname, sslMode, env),
    };
  }

  const sqlHost = env['SQL_HOST']?.trim();
  const sqlDbName = env['SQL_DB_NAME']?.trim();
  const user = (env['SQL_ADMIN_USER'] || env['SQL_USER'])?.trim();
  const password = env['SQL_ADMIN_PASSWORD'] || env['SQL_PASSWORD'];

  if (!sqlHost) {
    throw new Error('DATABASE_URL atau SQL_HOST wajib diisi di file .env.');
  }
  if (!sqlDbName) {
    throw new Error('SQL_DB_NAME wajib diisi di file .env.');
  }
  if (!user) {
    throw new Error('SQL_ADMIN_USER (atau SQL_USER) wajib diisi di file .env.');
  }
  if (!password) {
    throw new Error(
      'SQL_ADMIN_PASSWORD (atau SQL_PASSWORD) wajib diisi di file .env.'
    );
  }

  return {
    host: sqlHost,
    port: parsePostgresPort(env['SQL_PORT']),
    user,
    password,
    database: sqlDbName,
    ssl: resolveSslOption(sqlHost, null, env),
  };
}
