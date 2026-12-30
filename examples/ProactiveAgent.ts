/**
 * Example 2: Proactive Personal / Ops Agent (`@loomer/core/proactive`).
 *
 * Demonstrates ingest -> headless triage + settling window -> KV-Cache-stable
 * foreground context compilation with CaMeL taint tracking.
 *
 * Run: npm run example:proactive
 */
import { createProactiveAgent } from "../src/proactive/Index.js";

const now = Date.parse("2026-12-30T10:00:00Z");

const agent = createProactiveAgent({
  dbPath: ":memory:",
  namespace: "work",
  principal: { id: "owner", displayName: "Alex" },
  domainPreset: "personal_assistant",
  locale: "en",
  cardProjection: true,
  now: () => now,
  onExternalTainted: (evt) => {
    console.log("CaMeL taint callback triggered:", evt.ref, evt.sourceId, `(${evt.originClass})`);
  },
});

const ingested = agent.ingest([
  {
    sourceId: "mail:inbox",
    externalObject: "msg-101",
    originClass: "direct",
    channelKind: "human",
    actorName: "Dana",
    title: "Q3 Budget Sign-off",
    text: "Hi Alex, could you review and approve the Q3 budget sheet before Friday 17:00?",
    occurredAt: now - 5 * 60_000,
  },
]);

console.log("Ingested work messages:", ingested.addedCount);

const fg1 = agent.compileForeground({
  query: "Q3 budget sign-off",
  currentUserMessage: "What needs my sign-off this week?",
});

const fg2 = agent.compileForeground({
  query: "Q3 budget sign-off",
  currentUserMessage: "Draft a short acknowledgement to Dana.",
  history: [
    { role: "user", content: "What needs my sign-off this week?" },
    { role: "assistant", content: "Dana requested your Q3 budget sign-off before Friday 17:00." },
  ],
});

console.log("Turn 1 staticPrefixHash:", fg1.prompt.staticPrefixHash);
console.log("Turn 2 staticPrefixHash:", fg2.prompt.staticPrefixHash);
console.log("KV-Cache prefix byte-identical:", fg1.prompt.staticPrefixHash === fg2.prompt.staticPrefixHash);
console.log("Tainted by external email:", fg1.prompt.taintedByExternal);

agent.close();
