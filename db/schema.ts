import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
export const journals = sqliteTable("journals", {
  owner: text("owner").primaryKey(),
  revision: integer("revision").notNull(),
  document: text("document").notNull(),
});
