import { Router } from "express";
import { db } from "@workspace/db";
import { deploymentsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const rows = await db.select().from(deploymentsTable);
    res.json(
      rows.map((d) => ({
        ...d,
        changedFiles: JSON.parse(d.changedFiles ?? "[]"),
        deployedAt: d.deployedAt.toISOString(),
      }))
    );
  } catch {
    res.status(500).json({ error: "Failed to fetch deployments" });
  }
});

router.get("/:id/defects", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    res.json([
      {
        id: 1,
        deploymentId: id,
        file: "src/handlers/payment.go",
        line: 147,
        description: "Potential nil pointer dereference in payment validation handler",
        severity: "critical",
        currentCode: `func processPayment(ctx context.Context, req *PaymentRequest) error {\n    card := req.Card\n    if card.CVV == "" {\n        return errors.New("invalid CVV")\n    }\n    return chargeCard(ctx, card)\n}`,
        suggestedCode: `func processPayment(ctx context.Context, req *PaymentRequest) error {\n    if req == nil || req.Card == nil {\n        return errors.New("nil request or card")\n    }\n    card := req.Card\n    if card.CVV == "" {\n        return errors.New("invalid CVV")\n    }\n    return chargeCard(ctx, card)\n}`,
        confidence: 94.2,
        category: "null-safety",
      },
      {
        id: 2,
        deploymentId: id,
        file: "src/db/connection.go",
        line: 89,
        description: "Database connection not released in error path — connection pool leak",
        severity: "high",
        currentCode: `func queryUser(id string) (*User, error) {\n    conn := pool.Get()\n    rows, err := conn.Query("SELECT * FROM users WHERE id=$1", id)\n    if err != nil {\n        return nil, err\n    }\n    defer conn.Close()\n    ...`,
        suggestedCode: `func queryUser(id string) (*User, error) {\n    conn := pool.Get()\n    defer conn.Close()\n    rows, err := conn.Query("SELECT * FROM users WHERE id=$1", id)\n    if err != nil {\n        return nil, err\n    }\n    ...`,
        confidence: 91.7,
        category: "resource-leak",
      },
    ]);
  } catch {
    res.status(500).json({ error: "Failed to fetch defects" });
  }
});

export default router;
