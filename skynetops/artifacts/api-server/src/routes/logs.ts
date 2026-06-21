import { Router } from "express";
import { db } from "@workspace/db";
import { logsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { sql } from "drizzle-orm";

const router = Router();

const serialize = (l: typeof logsTable.$inferSelect) => ({
  ...l,
  timestamp: l.timestamp.toISOString(),
});

router.get("/", async (req, res) => {
  try {
    const { query, service, namespace, severity, type, limit } = req.query as Record<string, string>;
    let rows = await db.select().from(logsTable);
    if (service) rows = rows.filter((l) => l.service === service);
    if (namespace) rows = rows.filter((l) => l.namespace === namespace);
    if (severity) rows = rows.filter((l) => l.severity === severity);
    if (type) rows = rows.filter((l) => l.type === type);
    if (query) rows = rows.filter((l) => l.message.toLowerCase().includes(query.toLowerCase()));
    const limitNum = limit ? parseInt(limit) : 100;
    rows = rows.slice(0, limitNum);
    res.json(rows.map(serialize));
  } catch {
    res.status(500).json({ error: "Failed to fetch logs" });
  }
});

router.get("/:id/analysis", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [log] = await db.select().from(logsTable).where(eq(logsTable.id, id));
    if (!log) return res.status(404).json({ error: "Log not found" });
    res.json({
      logId: id,
      probableRootCause: `Memory pressure in ${log.service} pod caused OOMKill. Connection pool exhaustion detected — 50/50 connections active for >30s`,
      confidence: 87.4,
      suggestedFix: `Increase memory limit from 256Mi to 512Mi. Set connection pool max from 50 to 25 per pod with retry logic. Add circuit breaker on DB calls.`,
      relatedLogs: [
        `${log.service}: WARN: Connection pool at 90% capacity (45/50)`,
        `${log.service}: ERROR: Database connection timeout after 30000ms`,
        `k8s: Pod ${log.podName ?? log.service + '-7d4f9b'} OOMKilled in namespace ${log.namespace}`,
        `prometheus: alert HighMemoryPressure fired for ${log.service}`,
      ],
    });
  } catch {
    res.status(500).json({ error: "Failed to analyze log" });
  }
});

export default router;
