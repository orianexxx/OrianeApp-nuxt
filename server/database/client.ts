import type { Pool, QueryResultRow } from 'pg';
import { query, transaction }        from '~/server/database/connection';

/**
 * DBClient provides basic CRUD operations and raw SQL querying.
 */
export class DBClient {
  target: "app" | "admin";

  constructor(target: typeof target = "app") {
    this.target = target;
  }

  /**
   * Executes a raw SQL query.
   */
  async raw<T extends QueryResultRow>(
    sql: string,
    params: unknown[] = [],
  ): Promise<T[]> {
    return query<T>(sql, params, false, this.target);
  }

  /**
   * Inserts a record into the given table.
   * @param table - table name
   * @param data - object with column:value pairs
   */
  async insert<T extends QueryResultRow = QueryResultRow>(
    table: string,
    data: Record<string, unknown>,
  ): Promise<T> {
    const columns = Object.keys(data);
    const values = Object.values(data);
    const placeholders = columns.map((_, i) => `$${i + 1}`).join(', ');
    const sql = `INSERT INTO ${
      table} (${columns.join(', ')}) VALUES (${placeholders}) RETURNING *`;
    const [row] = await query<T>(sql, values, true, this.target);
    return row;
  }

  /**
   * Deletes a record by key from the given table.
   * @param table - table name
   * @param keyField - primary key column
   * @param keyValue - primary key value
   */
  async remove(
    table: string,
    keyField: string,
    keyValue: unknown,
  ): Promise<void> {
    const sql = `DELETE FROM ${table} WHERE ${keyField} = $1`;
    await query(sql, [keyValue], true, this.target);
  }

  /**
   * Updates (replaces) a record by key.
   * @param table - table name
   * @param keyField - primary key column
   * @param keyValue - primary key value
   * @param data - object with column:value pairs
   */
  async put<T extends QueryResultRow = QueryResultRow>(
    table: string,
    keyField: string,
    keyValue: unknown,
    data: Record<string, unknown>,
  ): Promise<T> {
    const columns = Object.keys(data);
    const values = Object.values(data);
    const setClause = columns.map((col, i) => `${col} = $${i + 1}`).join(', ');
    const sql = `UPDATE ${table} SET ${
      setClause} WHERE ${keyField} = $${columns.length + 1} RETURNING *`;
    const params = [...values, keyValue];
    const [row] = await query<T>(sql, params, true, this.target);
    return row;
  }

  /**
   * Patches (partial update) a record by key.
   * @param table - table name
   * @param keyField - primary key column
   * @param keyValue - primary key value
   * @param data - object with column:value pairs
   */
  async patch<T extends QueryResultRow = QueryResultRow>(
    table: string,
    keyField: string,
    keyValue: unknown,
    data: Partial<Record<string, unknown>>,
  ): Promise<T> {
    return this.put(table, keyField, keyValue, data as Record<string, unknown>);
  }

  /**
   * Finds multiple records matching a simple WHERE clause of equality conditions.
   * @param table - table name
   * @param where - object of column:value pairs
   */
  async find<T extends QueryResultRow = QueryResultRow>(
    table: string,
    where: Record<string, unknown> = {},
  ): Promise<T[]> {
    const keys = Object.keys(where);
    const values = Object.values(where);
    const clause = keys.length
      ? 'WHERE ' + keys.map((k, i) => `${k} = $${i + 1}`).join(' AND ')
      : '';
    const sql = `SELECT * FROM ${table} ${clause}`;
    return query<T>(sql, values, false, this.target);
  }

  /**
   * Finds one record matching the WHERE clause or null.
   */
  async findOne<T extends QueryResultRow = QueryResultRow>(
    table: string,
    where: Record<string, unknown>,
  ): Promise<T | null> {
    const rows = await this.find<T>(table, where);
    return rows[0] ?? null;
  }

  /**
   * Runs multiple operations in a transaction.
   */
  async transaction<T>(
    fn: (tx: ReturnType<typeof transaction>) => Promise<T>,
  ): Promise<T> {
    return transaction(fn as unknown as (tx: Pool) => Promise<T>, this.target);
  }
}

export const appDbClient = new DBClient("app");
export const adminDbClient = new DBClient("admin");
