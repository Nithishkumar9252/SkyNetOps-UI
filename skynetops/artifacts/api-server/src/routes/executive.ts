import { Router } from "express";

const router = Router();

router.get("/summary", async (_req, res) => {
  res.json({
    sla: 99.72,
    mttr: 14.3,
    riskIndex: 23.4,
    costOptimizationSavings: 18400,
    totalIncidents: 47,
    resolvedIncidents: 43,
    availability: 99.72,
    errorBudget: 76.8,
  });
});

function trendPoints(base: number, days: number, variance: number, trend: "up" | "down" | "stable") {
  const now = Date.now();
  return Array.from({ length: days }, (_, i) => {
    const drift = trend === "up" ? (i / days) * variance : trend === "down" ? -(i / days) * variance : 0;
    return {
      timestamp: new Date(now - (days - i) * 86400000).toISOString(),
      value: parseFloat(Math.max(0, base + drift + (Math.random() - 0.5) * (variance * 0.3)).toFixed(2)),
    };
  });
}

router.get("/trends", async (req, res) => {
  const period = req.query.period as string || "30d";
  const days = period === "7d" ? 7 : period === "90d" ? 90 : 30;
  res.json({
    incidentTrend: trendPoints(4.2, days, 3, "down"),
    availabilityTrend: trendPoints(99.5, days, 0.8, "up"),
    mttrTrend: trendPoints(18, days, 8, "down"),
  });
});

export default router;
