import { sql } from "drizzle-orm";

/**
 * Builds a `column in ('a', 'b', ...)` CHECK expression from a static,
 * developer-controlled list of values (never user input).
 */
export function checkIn(column: string, values: readonly string[]) {
  const list = values.map((v) => `'${v}'`).join(", ");
  return sql.raw(`${column} in (${list})`);
}
