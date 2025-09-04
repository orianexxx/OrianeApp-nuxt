import { Pool, type QueryResultRow } from 'pg';

const pools = {
    app: {
        read: Pool | null,
        write: Pool | null,
    },
    admin: {
        read: Pool | null,
        write: Pool | null,
    },
}

export function getPool(useWrite = false, target: keyof typeof pools = "app"): Pool {
  if (!pools[target].read || !pools[target].write) {
    const { databases } = useRuntimeConfig();
    const db = databases[target];
    const common = {
      host: db.host,
      port: Number(db.port),
      database: db.name,
      user: db.user,
      password: db.password,
      ssl: { rejectUnauthorized: false },
    };
    pools[target].read = new Pool(common);
    pools[target].write = new Pool({ ...common, host: db.host });
  }
  return useWrite ? pools[target].write! : pools[target].read!;
}

export async function query<T extends QueryResultRow>(
  sql: string,
  params: unknown[] = [],
  useWrite = false,
  target: keyof typeof pools = "app"
): Promise<T[]> {
  const pool = getPool(useWrite, target);
  const { rows } = await pool.query<T>(sql, params);
  return rows;
}

export async function transaction<T>(
    fn: (tx: Pool) => Promise<T>,
    target: keyof typeof pools = "app"
): Promise<T> {
  const pool = getPool(true, target);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client as unknown as Pool);
    await client.query('COMMIT');
    return result;
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}
