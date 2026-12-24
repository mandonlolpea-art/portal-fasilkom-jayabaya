// # Konfigurasi koneksi PostgreSQL menggunakan Drizzle ORM dan pool pg (mendukung lokal & cloud SSL)
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { resolvePostgresPoolConfig } from '../utils/dbConfig.ts';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

export const createPool = () => {
  if (!global._postgresPool) {
    // Otomatis membaca DATABASE_URL (cloud: Neon/Supabase/Vercel) atau SQL_HOST/SQL_PORT/SQL_USER/SQL_PASSWORD/SQL_DB_NAME (lokal/kampus)
    const poolConfig = resolvePostgresPoolConfig(process.env);
    global._postgresPool = new Pool(poolConfig);

    global._postgresPool.on('error', (err) => {
      console.error('Terjadi gangguan pada pool koneksi SQL:', err);
    });
  }
  return global._postgresPool;
};

const pool = createPool();
export const db = drizzle(pool, { schema });
