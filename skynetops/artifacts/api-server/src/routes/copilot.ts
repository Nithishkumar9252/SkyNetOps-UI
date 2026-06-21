import { Router } from "express";
import { CopilotChatBody } from "@workspace/api-zod";

const router = Router();

const RESPONSES: Record<string, string> = {
  cart: "Cart service is experiencing elevated error rates (4.2%). Root cause: Database connection pool exhaustion — 45/50 connections active. Recommending scale-out to 4 replicas and connection pool limit reduction to 20.",
  payment: "Payment service is healthy with 99.97% availability. Last deployment was 2 days ago (v1.4.2). No active incidents. P99 latency: 187ms.",
  pod: "Showing pod logs for production namespace. Latest issues: rabbitmq-deployment-7d4f9b pod in CrashLoopBackOff with 14 restarts. OOMKilled events detected.",
  restart: "Restart request received. This action requires SRE approval. Creating approval workflow for the requested deployment restart.",
  incident: "Incident INC0010047 — P1 CRITICAL: Cart service database connection pool exhaustion. Root cause: Memory leak in connection handler. ETA to resolution: 25 minutes. Assignee: sre-team.",
  deployment: "Last deployment: payment service v1.4.2 deployed 2 days ago by alice.chen. Changed files: src/handlers/payment.go, src/db/connection.go. Status: SUCCESS.",
  default: "Processing your request using live operational data. I have access to all service metrics, incident history, pod logs, and deployment records. Could you be more specific about which service or metric you need?",
};

router.post("/chat", async (req, res) => {
  try {
    const body = CopilotChatBody.parse(req.body);
    const msg = body.message.toLowerCase();

    let response = RESPONSES.default;
    if (msg.includes("cart") || msg.includes("failing")) response = RESPONSES.cart;
    else if (msg.includes("payment")) response = RESPONSES.payment;
    else if (msg.includes("pod") || msg.includes("log")) response = RESPONSES.pod;
    else if (msg.includes("restart")) response = RESPONSES.restart;
    else if (msg.includes("incident") || msg.includes("inc")) response = RESPONSES.incident;
    else if (msg.includes("deployment") || msg.includes("deploy")) response = RESPONSES.deployment;

    res.json({
      message: response,
      sessionId: body.sessionId,
      actions: msg.includes("restart")
        ? [{ type: "approval-required", label: "Request Restart Approval", data: null }]
        : msg.includes("incident")
        ? [{ type: "navigate", label: "View Incident Details", data: "/incidents/1" }]
        : [],
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
