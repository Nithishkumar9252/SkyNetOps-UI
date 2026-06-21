import { Router } from "express";
import { db } from "@workspace/db";
import { incidentsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { CreateIncidentBody, UpdateIncidentBody } from "@workspace/api-zod";

const router = Router();

const serialize = (i: typeof incidentsTable.$inferSelect) => ({
  ...i,
  recoveryEta: i.recoveryEta?.toISOString() ?? null,
  createdAt: i.createdAt.toISOString(),
  updatedAt: i.updatedAt.toISOString(),
});

router.get("/summary", async (_req, res) => {
  try {
    const all = await db.select().from(incidentsTable);
    const countBy = (key: string, val: string) => all.filter((i) => (i as any)[key] === val).length;
    res.json({
      total: all.length,
      byStatus: {
        open: countBy("status", "open"),
        investigating: countBy("status", "investigating"),
        resolved: countBy("status", "resolved"),
        closed: countBy("status", "closed"),
      },
      bySeverity: {
        P1: countBy("severity", "P1"),
        P2: countBy("severity", "P2"),
        P3: countBy("severity", "P3"),
        P4: countBy("severity", "P4"),
      },
    });
  } catch {
    res.status(500).json({ error: "Failed to fetch incident summary" });
  }
});

router.get("/", async (req, res) => {
  try {
    const { severity, status, service } = req.query as Record<string, string>;
    let rows = await db.select().from(incidentsTable);
    if (severity) rows = rows.filter((i) => i.severity === severity);
    if (status) rows = rows.filter((i) => i.status === status);
    if (service) rows = rows.filter((i) => i.service === service);
    res.json(rows.map(serialize));
  } catch {
    res.status(500).json({ error: "Failed to fetch incidents" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = CreateIncidentBody.parse(req.body);
    const counter = await db.select().from(incidentsTable);
    const incidentId = `INC${String(1000000 + counter.length + 1).slice(1)}`;
    const [created] = await db.insert(incidentsTable).values({
      incidentId,
      severity: body.severity,
      service: body.service,
      rootCause: body.rootCause,
      businessImpact: body.businessImpact,
      userImpact: body.userImpact,
      blastRadius: body.blastRadius,
      assignee: body.assignee ?? null,
      status: "open",
      confidenceScore: 78,
    }).returning();
    res.status(201).json(serialize(created));
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [incident] = await db.select().from(incidentsTable).where(eq(incidentsTable.id, id));
    if (!incident) return res.status(404).json({ error: "Incident not found" });
    res.json(serialize(incident));
  } catch {
    res.status(500).json({ error: "Failed to fetch incident" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const body = UpdateIncidentBody.parse(req.body);
    const updates: Record<string, any> = { updatedAt: new Date() };
    if (body.status) updates.status = body.status;
    if (body.assignee) updates.assignee = body.assignee;
    if (body.rootCause) updates.rootCause = body.rootCause;
    if (body.recoveryEta) updates.recoveryEta = new Date(body.recoveryEta);
    const [updated] = await db.update(incidentsTable).set(updates).where(eq(incidentsTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Incident not found" });
    res.json(serialize(updated));
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.get("/:id/rca", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [incident] = await db.select().from(incidentsTable).where(eq(incidentsTable.id, id));
    if (!incident) return res.status(404).json({ error: "Incident not found" });
    res.json({
      incidentId: incident.incidentId,
      summary: `${incident.service} service experienced a ${incident.severity} incident. ${incident.rootCause}`,
      rootCause: incident.rootCause,
      investigationFindings: [
        `Pod ${incident.service}-7d4f9b-xk2mn entered CrashLoopBackOff state at ${incident.createdAt.toISOString()}`,
        `Memory usage spiked to 94% before OOMKill event`,
        `No circuit breaker was triggered on upstream dependencies`,
        `Database connection pool exhausted — max 50 connections reached`,
      ],
      evidence: [
        `ERROR: FATAL: OOMKilled in container ${incident.service}`,
        `kubectl get events --namespace production | grep ${incident.service}`,
        `Prometheus alert: MemoryUsage > 90% for 5m (vector: pod=${incident.service}-prod)`,
        `Jaeger trace: p99 latency spike from 145ms → 4200ms at 14:32 UTC`,
      ],
      businessImpact: incident.businessImpact,
      userImpact: incident.userImpact,
      remediationSteps: [
        `Scale deployment to ${incident.service} from 2 → 4 replicas`,
        `Apply memory limit increase: resources.limits.memory: 512Mi → 1Gi`,
        `Deploy hotfix commit a7f3d9e to resolve connection pool leak`,
        `Enable circuit breaker on downstream service calls`,
        `Clear Redis cache keys matching pattern ${incident.service}:session:*`,
      ],
      preventiveActions: [
        `Implement memory leak detection in CI/CD pipeline using heapdump analysis`,
        `Set PodDisruptionBudget to ensure minimum 2 replicas during rollouts`,
        `Add automated rollback trigger when error rate exceeds 5% post-deployment`,
        `Introduce connection pool health checks in application startup sequence`,
      ],
      generatedAt: new Date().toISOString(),
    });
  } catch {
    res.status(500).json({ error: "Failed to generate RCA" });
  }
});

export default router;
