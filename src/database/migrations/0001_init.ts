import type { SqliteClient } from '../client';
import { SCHEMA_STATEMENTS } from '../schema';

export const version = 1;

/**
 * Initial forward-only schema migration.
 */
export async function up(db: SqliteClient): Promise<void> {
  await db.execute(SCHEMA_STATEMENTS.userProfile);
  await db.execute(SCHEMA_STATEMENTS.appSettings);
  await db.execute(SCHEMA_STATEMENTS.waterEntries);
  await db.execute(SCHEMA_STATEMENTS.waterEntriesIndex);
  await db.execute(SCHEMA_STATEMENTS.reminders);
  await db.execute(SCHEMA_STATEMENTS.reminderEvents);
  await db.execute(SCHEMA_STATEMENTS.schemaMeta);
}
