import { pgTable, serial, text, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const alertsTable = pgTable("alerts", {
  id: serial("id").primaryKey(),
  service: text("service").notNull(),
  severity: text("severity").notNull(),
  alertTime: timestamp("alert_time").notNull().defaultNow(),
  correlationId: text("correlation_id").notNull(),
  metric: text("metric").notNull(),
  currentValue: real("current_value").notNull(),
  threshold: real("threshold").notNull(),
  unit: text("unit").notNull().default("%"),
  acknowledged: boolean("acknowledged").notNull().default(false),
  acknowledgedAt: timestamp("acknowledged_at"),
  acknowledgedBy: text("acknowledged_by"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertAlertSchema = createInsertSchema(alertsTable).omit({ id: true, createdAt: true });
export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type Alert = typeof alertsTable.$inferSelect;
