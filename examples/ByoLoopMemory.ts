/**
 * Example 1: Bring-Your-Own-Loop (BYO-Loop) 3-Table Memory Middleware (`@loomer/core/memory`).
 *
 * Run: npm run example:memory
 */
import { createLoomerMemory } from "../src/memory/Index.js";

const memory = createLoomerMemory({
  dbPath: ":memory:",
  namespace: "repo:payments",
  principal: { id: "tech-lead", displayName: "Architecture ADR" },
  domainPreset: "engineering_repo",
  locale: "en",
  externalModel: true,
});

// 1. Ingest architecture decision records and review notes
const ingested = memory.ingest([
  {
    sourceId: "git:payments",
    externalObject: "adr-019",
    originClass: "owner",
    channelKind: "human",
    title: "ADR-019 Payment Idempotency",
    text: "All payment capture endpoints require a 24-hour client idempotency key and return HTTP 409 on payload mismatch.",
  },
  {
    sourceId: "secrets:local-notes",
    accessTier: "local_only",
    externalObject: "vault-note-1",
    originClass: "owner",
    channelKind: "human",
    title: "Local Staging Key Note",
    text: "Never leak staging vault credentials to cloud models.",
  },
]);

console.log("Ingested originals:", ingested.addedCount);

// 2. Commit a verbatim-grounded fact via built-in tool (no extra LLM API key needed)
const tools = memory.tools();
const commitTool = tools.find((t) => t.name === "loomer_commit_verified_facts");
if (commitTool) {
  const commitRes = await commitTool.execute({
    originalIds: [ingested.originalIds[0]!],
    memoryOps: [
      {
        op: "assert",
        factKind: "constraint",
        basisKind: "owner",
        topicKey: "payments-idempotency",
        narrative: "Payment capture endpoints require a 24-hour client idempotency key.",
        citations: [
          {
            originalId: "O1",
            quote: "All payment capture endpoints require a 24-hour client idempotency key",
          },
        ],
      },
    ],
  });
  console.log("Verified fact commit:", commitRes);
}

// 3. Compile budgeted context (notice `local_only` source is physically excluded under externalModel=true)
const ctx = memory.compileContext("payment capture idempotency");
console.log("Compiled facts:", ctx.facts.length);
console.log("Tainted by external:", ctx.taintedByExternal);
console.log("Exposed tool names:", tools.map((t) => t.name));

memory.close();
