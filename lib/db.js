import pg from 'pg';
let pool;
export function database() {
 if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
 return pool ||= new pg.Pool({ connectionString: process.env.DATABASE_URL.replace(/sslmode=require/, "sslmode=verify-full"), max: 3, idleTimeoutMillis: 10000, connectionTimeoutMillis: 15000 });
}
export async function transaction(fn) {
 const client = await database().connect();
 try { await client.query('BEGIN'); const result = await fn(client); await client.query('COMMIT'); return result; }
 catch (error) { await client.query('ROLLBACK'); throw error; }
 finally { client.release(); }
}
