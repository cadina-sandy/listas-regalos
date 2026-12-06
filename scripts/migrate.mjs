import pg from 'pg';
import { readFile } from 'node:fs/promises';
const db = new pg.Client({connectionString: (process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL).replace(/sslmode=require/, "sslmode=verify-full")});
try { await db.connect(); await db.query(await readFile(new URL('./schema.sql', import.meta.url),'utf8')); console.log('Esquema de listas preparado.'); }
finally { await db.end(); }
