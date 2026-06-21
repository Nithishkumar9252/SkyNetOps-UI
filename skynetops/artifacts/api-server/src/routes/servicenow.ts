import { Router } from "express";
import { db } from "@workspace/db";
import { ticketsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateTicketBody } from "@workspace/api-zod";

const router = Router();

const serialize = (t: typeof ticketsTable.$inferSelect) => ({
  ...t,
  createdAt: t.createdAt.toISOString(),
  updatedAt: t.updatedAt.toISOString(),
});

router.get("/tickets", async (req, res) => {
  try {
    const { status } = req.query as Record<string, string>;
    let rows = await db.select().from(ticketsTable);
    if (status) rows = rows.filter((t) => t.status === status);
    res.json(rows.map(serialize));
  } catch {
    res.status(500).json({ error: "Failed to fetch tickets" });
  }
});

router.post("/tickets", async (req, res) => {
  try {
    const body = CreateTicketBody.parse(req.body);
    const count = await db.select().from(ticketsTable);
    const ticketId = `INC${String(1000000 + count.length + 1).slice(1)}`;
    const [created] = await db.insert(ticketsTable).values({
      ticketId,
      title: body.title,
      description: body.description,
      priority: body.priority,
      assignee: body.assignee ?? null,
      relatedIncidentId: body.relatedIncidentId ?? null,
      status: "open",
    }).returning();
    res.status(201).json(serialize(created));
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
