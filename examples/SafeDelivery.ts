/**
 * Example 3: Safe Action Ledger (`@loomer/core/delivery`) with CAS seal,
 * one-shot `permit()`, resend idempotency lock, and custom webhook transport.
 *
 * Run: npm run example:delivery
 */
import {
  ActionJournal,
  type DeliveryMaterial,
  type DeliverySelection,
  executeWithActionJournal,
  type TransportAdapterPort,
  verifyWithActionJournal,
} from "../src/delivery/Index.js";
import { hash, iso } from "../src/ldce/Index.js";

const now = Date.parse("2026-12-30T10:00:00Z");
const journal = new ActionJournal(":memory:", { now: () => now, locale: "en" });

const item: DeliverySelection = {
  id: hash("work-item", "deploy-42").slice(0, 32),
  revision: 1,
  proposal: hash("proposal", "notify-slack").slice(0, 32),
};

const action = hash("webhook-action", item.id, item.proposal);
const destination = hash("webhook-dest", "https://hooks.example.internal/deploys");
const body = "Deployment #42 verified and promoted to production.";
const output = hash("webhook-output", action, body);

const baseMaterial: Omit<DeliveryMaterial, "seal"> = {
  item,
  kind: "draft",
  title: "Notify #deploys webhook",
  target: "https://hooks.example.internal/deploys",
  from: "deploy-bot",
  subject: "Deployment #42",
  body,
  risk: "",
  source: "ci:deploy",
  origin: "orig-deploy-42",
  grant: 1,
  action,
  output,
  destination,
  refs: [],
  transportTarget: {
    transportId: "webhook:deploys",
    kind: "webhook",
    operation: "post_release_notice",
    endpoint: "https://hooks.example.internal/deploys",
  },
};
const material: DeliveryMaterial = { ...baseMaterial, seal: hash("seal", baseMaterial) };

// 1. Define a custom transport adapter that consumes the one-shot permit()
let deliveredCalls = 0;
const webhookAdapter: TransportAdapterPort = {
  id: "webhook:deploys",
  kind: "webhook",
  resolveRoute: (m) => hash("webhook-route", m.target, m.transportTarget?.endpoint ?? ""),
  async execute(req) {
    const permit = await req.acquirePermit();
    deliveredCalls += 1;
    console.log("Sending webhook with 1-shot permit status:", permit.receipt.status);
    return { status: "accepted", result: req.material.output, externalId: "wh-msg-9001" };
  },
  async verify(v) {
    return { verified: true, result: v.output };
  },
};

// 2. Authorize a ticket sealed to this exact material + route within a time window
const route = await webhookAdapter.resolveRoute(material);
const authResult = journal.handle(
  {
    op: "authorize",
    item,
    seal: material.seal,
    route,
    window: { notBefore: iso(now), expiresAt: iso(now + 3_600_000) },
  },
  () => material
);
const ticket = authResult.receipt?.ticket;
if (!ticket) throw new Error("Failed to authorize action ticket");

// 3. First delivery succeeds and verifies cleanly
const first = await executeWithActionJournal(journal, webhookAdapter, {
  ticket,
  namespace: "ops:release",
  principal: { id: "sre:oncall", role: "Release Manager" },
  material: () => material,
});
console.log("First delivery status:", first.receipt.status, "permitIssued:", first.permitIssued);

const verified = await verifyWithActionJournal(journal, webhookAdapter, ticket, () => material);
console.log("Verified receipt status:", verified.status);

// 4. Replaying the same ticket is automatically blocked by the idempotent resend lock
const replay = await executeWithActionJournal(journal, webhookAdapter, {
  ticket,
  namespace: "ops:release",
  material: () => material,
});
console.log(
  "Replay blocked — permitIssued:",
  replay.permitIssued,
  "status:",
  replay.receipt.status,
  "total transport calls:",
  deliveredCalls
);

journal.close();
