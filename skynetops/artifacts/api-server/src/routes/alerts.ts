import { Router } from "express";
import { db } from "@workspace/db";
import { alertsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const serialize = (a: typeof alertsTable.$inferSelect) => ({
  ...a,
  alertTime: a.alertTime.toISOString(),
  acknowledgedAt: a.acknowledgedAt?.toISOString() ?? null,
  createdAt: a.createdAt.toISOString(),
});

router.get("/", async (req, res) => {
  try {
    const { severity, acknowledged, service } = req.query as Record<string, string>;
    let rows = await db.select().from(alertsTable);
    if (severity) rows = rows.filter((a) => a.severity === severity);
    if (acknowledged !== undefined) rows = rows.filter((a) => a.acknowledged === (acknowledged === "true"));
    if (service) rows = rows.filter((a) => a.service === service);
    res.json(rows.map(serialize));
  } catch {
    res.status(500).json({ error: "Failed to fetch alerts" });
  }
});

router.post("/:id/acknowledge", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [updated] = await db
      .update(alertsTable)
      .set({ acknowledged: true, acknowledgedAt: new Date(), acknowledgedBy: "sre-oncall" })
      .where(eq(alertsTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Alert not found" });
    res.json(serialize(updated));
  } catch {
    res.status(500).json({ error: "Failed to acknowledge alert" });
  }
});

export default router;
