import { Router } from "express";
import { db } from "@workspace/db";
import { servicesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const services = await db.select().from(servicesTable);
    res.json(
      services.map((s) => ({
        ...s,
        lastDeployedAt: s.lastDeployedAt?.toISOString() ?? null,
        createdAt: s.createdAt.toISOString(),
        updatedAt: s.updatedAt.toISOString(),
      }))
    );
  } catch {
    res.status(500).json({ error: "Failed to fetch services" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [service] = await db.select().from(servicesTable).where(eq(servicesTable.id, id));
    if (!service) return res.status(404).json({ error: "Service not found" });
    res.json({
      ...service,
      lastDeployedAt: service.lastDeployedAt?.toISOString() ?? null,
      createdAt: service.createdAt.toISOString(),
      updatedAt: service.updatedAt.toISOString(),
    });
  } catch {
    res.status(500).json({ error: "Failed to fetch service" });
  }
});

function generateTimeseries(baseValue: number, points = 60, variance = 15) {
  const now = Date.now();
  return Array.from({ length: points }, (_, i) => ({
    timestamp: new Date(now - (points - i) * 60000).toISOString(),
    value: parseFloat(Math.max(0, baseValue + (Math.random() - 0.5) * variance).toFixed(2)),
  }));
}

router.get("/:id/metrics", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [service] = await db.select().from(servicesTable).where(eq(servicesTable.id, id));
    if (!service) return res.status(404).json({ error: "Service not found" });
    res.json({
      serviceId: id,
      cpu: generateTimeseries(service.cpu, 60, 12),
      memory: generateTimeseries(service.memory, 60, 10),
      requestRate: generateTimeseries(420, 60, 80),
      errorRate: generateTimeseries(service.errorRate, 60, 0.5),
      responseTime: generateTimeseries(120, 60, 40),
    });
  } catch {
    res.status(500).json({ error: "Failed to fetch service metrics" });
  }
});

export default router;
