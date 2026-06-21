import { Router } from "express";
import { db } from "@workspace/db";
import { servicesTable, incidentsTable, alertsTable } from "@workspace/db";
import { eq, and, not } from "drizzle-orm";

const router = Router();

router.get("/summary", async (_req, res) => {
  try {
    const services = await db.select().from(servicesTable);
    const healthy = services.filter((s) => s.status === "healthy").length;
    const openIncidents = await db.select().from(incidentsTable).where(
      not(eq(incidentsTable.status, "closed"))
    );
    const criticalAlerts = await db.select().from(alertsTable).where(
      and(eq(alertsTable.severity, "critical"), eq(alertsTable.acknowledged, false))
    );
    const activeDeployments = services.filter((s) => s.status !== "unknown").length;

    const avgAvailability = services.length
      ? services.reduce((sum, s) => sum + s.availability, 0) / services.length
      : 99.9;
    const avgErrorRate = services.length
      ? services.reduce((sum, s) => sum + s.errorRate, 0) / services.length
      : 0;

    res.json({
      totalServices: services.length,
      healthyServices: healthy,
      criticalAlerts: criticalAlerts.length,
      openIncidents: openIncidents.length,
      activeDeployments,
      mttr: 14.3,
      slaCompliance: 99.72,
      errorRate: parseFloat(avgErrorRate.toFixed(3)),
      availability: parseFloat(avgAvailability.toFixed(3)),
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch dashboard summary" });
  }
});

function generateTimeseries(baseValue: number, points: number, variance: number) {
  const now = Date.now();
  const interval = 5 * 60 * 1000;
  return Array.from({ length: points }, (_, i) => ({
    timestamp: new Date(now - (points - i) * interval).toISOString(),
    value: parseFloat(
      Math.max(0, baseValue + (Math.random() - 0.5) * variance).toFixed(2)
    ),
  }));
}

router.get("/metrics", async (req, res) => {
  const period = req.query.period as string || "1h";
  const points = period === "15m" ? 15 : period === "30m" ? 30 : period === "1h" ? 60 : period === "6h" ? 72 : 96;

  res.json({
    cpu: generateTimeseries(62, points, 20),
    memory: generateTimeseries(71, points, 15),
    disk: generateTimeseries(48, points, 5),
    network: generateTimeseries(340, points, 100),
    http4xx: generateTimeseries(12, points, 8),
    http5xx: generateTimeseries(3, points, 4),
    responseTime: generateTimeseries(145, points, 50),
    requestVolume: generateTimeseries(8400, points, 2000),
  });
});

export default router;
