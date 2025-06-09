import { Pool } from 'pg';
import type { PoolClient, QueryResultRow } from 'pg';

let readPool: Pool | null = null;
let writePool: Pool | null = null;

export class DBService {
  private ensurePools() {
    if (readPool && writePool) return;

    const { db: dbCreds } = useRuntimeConfig();

    readPool = new Pool({
      host: dbCreds.readHost,
      port: Number(dbCreds.port),
      database: dbCreds.name,
      user: dbCreds.user,
      password: dbCreds.pass,
      ssl: { rejectUnauthorized: false },
    });

    writePool = new Pool({
      host: dbCreds.writeHost,
      port: Number(dbCreds.port),
      database: dbCreds.name,
      user: dbCreds.user,
      password: dbCreds.pass,
      ssl: { rejectUnauthorized: false },
    });
  }

  async query<T extends QueryResultRow>(
    text: string,
    params?: unknown[],
    useWrite = false,
  ): Promise<T[]> {
    this.ensurePools();
    const pool = useWrite ? writePool! : readPool!;
    const res = await pool.query<T>(text, params);
    return res.rows;
  }

  async transaction<T>(
    callback: (client: PoolClientWrapper) => Promise<T>,
  ): Promise<T> {
    this.ensurePools();
    const client = await writePool!.connect();
    try {
      await client.query('BEGIN');
      const wrapper = new PoolClientWrapper(client);
      const result = await callback(wrapper);
      await client.query('COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
}

class PoolClientWrapper {
  constructor(private client: PoolClient) {}

  async query<T extends QueryResultRow>(
    text: string,
    params?: unknown[],
  ): Promise<T[]> {
    const res = await this.client.query<T>(text, params);
    return res.rows;
  }
}

export const dbService = new DBService();
