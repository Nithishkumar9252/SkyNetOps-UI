import { Router } from "express";

const router = Router();

const SERVICES = ["cart", "catalogue", "user", "shipping", "payment", "ratings", "dispatch", "redis", "mongodb", "rabbitmq"];

router.get("/", async (_req, res) => {
  const forecasts = SERVICES.flatMap((svc, i) => {
    const baseCpu = 40 + i * 5 + Math.random() * 10;
    const baseMem = 50 + i * 4 + Math.random() * 10;
    const cpuTrend = i % 3 === 0 ? "rising" : i % 3 === 1 ? "stable" : "falling";
    const memRisk = baseMem > 75 ? "high" : baseMem > 60 ? "medium" : "low";

    return [
      {
        service: svc,
        metric: "cpu",
        current: parseFloat(baseCpu.toFixed(1)),
        forecast15m: parseFloat((baseCpu + (cpuTrend === "rising" ? 4 : cpuTrend === "falling" ? -2 : 1)).toFixed(1)),
        forecast30m: parseFloat((baseCpu + (cpuTrend === "rising" ? 9 : cpuTrend === "falling" ? -4 : 0)).toFixed(1)),
        forecast60m: parseFloat((baseCpu + (cpuTrend === "rising" ? 18 : cpuTrend === "falling" ? -7 : -1)).toFixed(1)),
        confidence: parseFloat((75 + Math.random() * 20).toFixed(1)),
        trend: cpuTrend,
        risk: baseCpu > 80 ? "critical" : baseCpu > 70 ? "high" : baseCpu > 50 ? "medium" : "low",
      },
      {
        service: svc,
        metric: "memory",
        current: parseFloat(baseMem.toFixed(1)),
        forecast15m: parseFloat((baseMem + 2).toFixed(1)),
        forecast30m: parseFloat((baseMem + 5).toFixed(1)),
        forecast60m: parseFloat((baseMem + 8).toFixed(1)),
        confidence: parseFloat((80 + Math.random() * 15).toFixed(1)),
        trend: "rising",
        risk: memRisk,
      },
    ];
  });

  res.json(forecasts);
});

export default router;
