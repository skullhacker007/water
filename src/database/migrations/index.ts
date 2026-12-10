import { MigrationError } from '@types';
import type { SqliteClient } from '../client';
import type { SchemaMetaRow } from '../schema';
import * as m0001 from './0001_init';

export interface Migration {
  version: number;
  up(db: SqliteClient): Promise<void>;
}

const MIGRATIONS: ReadonlyArray<Migration> = [m0001];

export async function runMigrations(db: SqliteClient): Promise<number> {
  try {
    await db.execute(
      'CREATE TABLE IF NOT EXISTS schema_meta (version INTEGER NOT NULL);',
    );
    const currentRes = await db.execute<SchemaMetaRow>(
      'SELECT MAX(version) as version FROM schema_meta;',
    );
    const currentVersion = currentRes.rows[0]?.version ?? 0;

    let appliedVersion = currentVersion;
    for (const migration of MIGRATIONS) {
      if (migration.version > appliedVersion) {
        await db.transaction(async tx => {
          await migration.up(tx);
          await tx.execute('DELETE FROM schema_meta;');
          await tx.execute('INSERT INTO schema_meta (version) VALUES (?);', [
            migration.version,
          ]);
        });
        appliedVersion = migration.version;
      }
    }

    return appliedVersion;
  } catch (err) {
    throw new MigrationError('Database migration failed.', err);
  }
}
