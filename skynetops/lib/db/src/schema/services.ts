import { pgTable, serial, text, real, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const servicesTable = pgTable("services", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  status: text("status").notNull().default("healthy"),
  cpu: real("cpu").notNull().default(0),
  memory: real("memory").notNull().default(0),
  availability: real("availability").notNull().default(99.9),
  errorRate: real("error_rate").notNull().default(0),
  restartCount: integer("restart_count").notNull().default(0),
  version: text("version").notNull().default("1.0.0"),
  deploymentRevision: integer("deployment_revision").notNull().default(1),
  namespace: text("namespace").notNull().default("production"),
  type: text("type").notNull().default("app"),
  lastDeployedAt: timestamp("last_deployed_at"),
  replicas: integer("replicas").notNull().default(2),
  desiredReplicas: integer("desired_replicas").notNull().default(2),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertServiceSchema = createInsertSchema(servicesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertService = z.infer<typeof insertServiceSchema>;
export type Service = typeof servicesTable.$inferSelect;
