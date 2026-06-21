import { Router } from "express";

const router = Router();

const SERVICES = ["cart", "catalogue", "user", "shipping", "payment", "ratings", "dispatch", "redis", "mongodb", "rabbitmq"];
const STATUSES = ["Running", "Running", "Running", "Running", "Running", "Running", "Pending", "Running", "Running", "CrashLoopBackOff"];

router.get("/summary", async (_req, res) => {
  res.json({
    totalNodes: 3,
    readyNodes: 3,
    totalPods: 22,
    runningPods: 19,
    totalDeployments: 10,
    healthyDeployments: 9,
    totalServices: 10,
    totalIngresses: 3,
  });
});

router.get("/nodes", async (_req, res) => {
  res.json([
    { name: "k8s-node-master-01", status: "Ready", roles: ["control-plane", "master"], cpu: 34, memory: 61, pods: 8, age: "42d", version: "v1.28.4", os: "Ubuntu 22.04", internalIp: "10.0.0.1" },
    { name: "k8s-node-worker-01", status: "Ready", roles: ["worker"], cpu: 71, memory: 78, pods: 12, age: "42d", version: "v1.28.4", os: "Ubuntu 22.04", internalIp: "10.0.0.2" },
    { name: "k8s-node-worker-02", status: "Ready", roles: ["worker"], cpu: 58, memory: 64, pods: 10, age: "38d", version: "v1.28.4", os: "Ubuntu 22.04", internalIp: "10.0.0.3" },
  ]);
});

router.get("/pods", async (req, res) => {
  const { service } = req.query as Record<string, string>;
  const pods = SERVICES.flatMap((svc, i) => {
    if (service && svc !== service) return [];
    const suffix = Math.random().toString(36).slice(2, 9);
    return [{
      name: `${svc}-deployment-${suffix}`,
      namespace: "production",
      status: STATUSES[i],
      ready: STATUSES[i] === "Running" ? "2/2" : "0/2",
      restarts: i === 9 ? 14 : Math.floor(Math.random() * 3),
      age: `${Math.floor(Math.random() * 5) + 1}d`,
      node: i < 4 ? "k8s-node-worker-01" : "k8s-node-worker-02",
      service: svc,
      cpu: `${Math.floor(Math.random() * 300)}m`,
      memory: `${Math.floor(Math.random() * 400 + 100)}Mi`,
    }];
  });
  res.json(pods);
});

router.get("/deployments", async (_req, res) => {
  res.json(
    SERVICES.map((svc, i) => ({
      name: `${svc}-deployment`,
      namespace: "production",
      ready: i === 9 ? "0/2" : "2/2",
      upToDate: i === 9 ? 0 : 2,
      available: i === 9 ? 0 : 2,
      age: `${42 - i}d`,
      service: svc,
      image: `registry.skynetops.io/${svc}:v1.${4 - (i % 3)}.${i}`,
      revision: 4 - (i % 3),
    }))
  );
});

router.post("/deployments/:name/restart", async (req, res) => {
  const { approved, reason } = req.body;
  if (!approved) return res.status(400).json({ error: "Approval required" });
  res.json({
    success: true,
    message: `Deployment ${req.params.name} restart queued. Reason: ${reason}`,
    actionId: `act-${Date.now()}`,
  });
});

router.post("/deployments/:name/scale", async (req, res) => {
  const { approved, replicas, reason } = req.body;
  if (!approved) return res.status(400).json({ error: "Approval required" });
  res.json({
    success: true,
    message: `Deployment ${req.params.name} scaled to ${replicas} replicas. Reason: ${reason}`,
    actionId: `act-${Date.now()}`,
  });
});

router.post("/pods/:name/delete", async (req, res) => {
  const { approved, reason } = req.body;
  if (!approved) return res.status(400).json({ error: "Approval required" });
  res.json({
    success: true,
    message: `Pod ${req.params.name} deleted. Reason: ${reason}`,
    actionId: `act-${Date.now()}`,
  });
});

export default router;
