import { StorageError } from '@types';

export type SqlParam = string | number | null;

export interface QueryResult<T = Record<string, unknown>> {
  rows: T[];
  rowsAffected: number;
  insertId?: number;
}

export interface SqliteClient {
  execute<T = Record<string, unknown>>(
    sql: string,
    params?: ReadonlyArray<SqlParam>,
  ): Promise<QueryResult<T>>;
  transaction<T>(fn: (tx: SqliteClient) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

/**
 * Configures required SQLite connection pragmas (WAL + foreign keys).
 */
export async function configureSqliteConnection(client: SqliteClient): Promise<void> {
  try {
    await client.execute('PRAGMA foreign_keys = ON;');
    await client.execute('PRAGMA journal_mode = WAL;');
  } catch (err) {
    throw new StorageError('Failed to configure SQLite pragmas.', err);
  }
}

/**
 * TODO(ADR-003): Replace with actual JSI SQLite driver (e.g., op-sqlite)
 * once evaluated against React Native 0.89.0.
 */
export function createNativeSqliteClient(_dbName = 'water.db'): SqliteClient {
  throw new StorageError(
    'Native SQLite driver is not wired yet (TODO: ADR-003). Inject a SqliteClient implementation.',
  );
}
