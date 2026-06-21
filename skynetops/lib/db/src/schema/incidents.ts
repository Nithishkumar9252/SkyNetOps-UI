import { pgTable, serial, text, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const incidentsTable = pgTable("incidents", {
  id: serial("id").primaryKey(),
  incidentId: text("incident_id").notNull().unique(),
  severity: text("severity").notNull(),
  service: text("service").notNull(),
  status: text("status").notNull().default("open"),
  rootCause: text("root_cause").notNull(),
  businessImpact: text("business_impact").notNull(),
  userImpact: text("user_impact").notNull(),
  confidenceScore: real("confidence_score").notNull().default(85),
  recoveryEta: timestamp("recovery_eta"),
  blastRadius: text("blast_radius").notNull(),
  assignee: text("assignee"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertIncidentSchema = createInsertSchema(incidentsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertIncident = z.infer<typeof insertIncidentSchema>;
export type Incident = typeof incidentsTable.$inferSelect;
