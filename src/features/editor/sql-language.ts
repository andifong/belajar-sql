import { sql, SQLite } from '@codemirror/lang-sql';
import type { Skema } from '../../lib/db/schema';

/**
 * Bahasa SQL untuk editor: dialek SQLite, kata kunci huruf besar, dan autocomplete
 * nama tabel serta kolom dari `skema` (misalnya `FROM pe` → pelanggan, pesanan; `pelanggan.` → kolomnya).
 */
export function bahasaSql(skema: Skema = {}) {
  return sql({ dialect: SQLite, upperCaseKeywords: true, schema: skema });
}
