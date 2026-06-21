import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const logsTable = pgTable("logs", {
  id: serial("id").primaryKey(),
  service: text("service").notNull(),
  namespace: text("namespace").notNull().default("production"),
  severity: text("severity").notNull(),
  type: text("type").notNull(),
  message: text("message").notNull(),
  traceId: text("trace_id"),
  podName: text("pod_name"),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const insertLogSchema = createInsertSchema(logsTable).omit({ id: true });
export type InsertLog = z.infer<typeof insertLogSchema>;
export type Log = typeof logsTable.$inferSelect;
