// # Konfigurasi Drizzle Kit untuk migrasi/push skema PostgreSQL (lokal & cloud SSL)
import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';
import { resolveDrizzleCredentials } from '../utils/dbConfig.ts';

dotenv.config();

const dbCredentials = resolveDrizzleCredentials(process.env);

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  schemaFilter: ['public'],
  dbCredentials,
  verbose: true,
});
