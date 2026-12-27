import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

const databaseUrl = process.env.DATABASE_URL;

export const hasDatabase = Boolean(databaseUrl && databaseUrl.startsWith('postgres'));

export const db = hasDatabase
  ? drizzle(neon(databaseUrl as string), { schema })
  : null;
