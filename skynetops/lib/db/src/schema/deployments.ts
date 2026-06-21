import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const deploymentsTable = pgTable("deployments", {
  id: serial("id").primaryKey(),
  service: text("service").notNull(),
  version: text("version").notNull(),
  status: text("status").notNull().default("success"),
  commitHash: text("commit_hash").notNull(),
  commitMessage: text("commit_message").notNull(),
  author: text("author").notNull(),
  changedFiles: text("changed_files").notNull().default("[]"),
  environment: text("environment").notNull().default("production"),
  deployedAt: timestamp("deployed_at").notNull().defaultNow(),
});

export const insertDeploymentSchema = createInsertSchema(deploymentsTable).omit({ id: true });
export type InsertDeployment = z.infer<typeof insertDeploymentSchema>;
export type Deployment = typeof deploymentsTable.$inferSelect;
