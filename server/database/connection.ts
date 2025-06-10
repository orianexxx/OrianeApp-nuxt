import { Pool } from 'pg';
import { useRuntimeConfig } from '#imports';

let writePool: Pool | null = null;
let readPool: Pool | null = null;

export function getPool(useWrite = false) {
  if (!writePool || !readPool) {
    const { db } = useRuntimeConfig();
    const common = {
      host: db.host,
      port: Number(db.port),
      database: db.name,
      user: db.user,
      password: db.pass,
      ssl: { rejectUnauthorized: false },
    };
    readPool = new Pool(common);
    writePool = new Pool({ ...common, host: db.host }); // here host===writeHost if you split hosts
  }
  return useWrite ? writePool! : readPool!;
}

export async function query<T = any>(sql: string, params: any[] = [], useWrite = false): Promise<T[]> {
  const pool = getPool(useWrite);
  const { rows } = await pool.query<T>(sql, params);
  return rows;
}

export async function transaction<T>(fn: (tx: Pool) => Promise<T>): Promise<T> {
  const pool = getPool(true);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}
