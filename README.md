<div align="center">

# Loomer (`@loomer/core`)

**Local-First Evidence Memory, Declarative Structured Cognition (LDCE), Proactive Triage & Safe Action Engine for Any AI Agent**

**English** · [简体中文](README.zh-CN.md) · [Architecture](docs/Architecture.md) · [MCP & HTTP Bridge](docs/McpIntegration.md) · [Privacy Model](docs/PrivacyModel.md) · [Changelog](CHANGELOG.md)

[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](LICENSE)
![Runtime Deps: zod only](https://img.shields.io/badge/Runtime%20Deps-zod%20only-2ea44f.svg)
![Node.js >= 22.13](https://img.shields.io/badge/Node.js-%3E%3D22.13%20%7C%2024%20%7C%20Bun-339933.svg)
![TypeScript ESM](https://img.shields.io/badge/TypeScript-100%25%20ESM-3178C6.svg)
![Zero Native C++](https://img.shields.io/badge/Native%20C%2B%2B%20Deps-0-555555.svg)

</div>

---

**Loomer** is the extracted, zero-lock-in cognitive engine powering **[Veloom](https://github.com/BayMaax-0527/Veloom)**'s proactive personal assistant (`Loomi`), generalized for **any TypeScript, Python, Go, or Rust AI agent** — from personal assistants to coding agents, SRE/on-call triage bots, and B2B customer memory workflows.

It ships with **zero native C++ build dependencies** and **only `zod` at runtime**, storing everything in a single local SQLite database with verifiable verbatim citations.

## Why Loomer?

Most agent memory libraries stop at "embed chunks into a vector database and hope top-k cosine similarity works." Real long-running agents break on five harder engineering problems that Loomer solves deterministically:

1. **Bi-Temporal Grounded Memory (`@loomer/core/memory`)** — Every extracted fact carries `valid_from` / `valid_until` / `recorded_at`, verbatim evidence citations checked against original text, cross-source entity alias disambiguation, 1-hop evidence graph expansion, and a **Principal correction lock** that prevents lower-authority sources from overwriting human-corrected truths.
2. **Declarative Structured Cognition — LDCE (`@loomer/core/ldce`)** — Replaces brittle system prompts with typed Zod 4 `LoomSignature` contracts compiled simultaneously to OpenAI Strict JSON Schema, Gemini `responseJsonSchema` + `propertyOrdering`, Standard Tool Schema, and Compact Type-DSL — backed by an anti-rubber-stamp guard, 1-shot diagnostic self-healing, and a 6-round orthogonal model negotiator.
3. **Proactive Triage & Anti-Interruption (`@loomer/core/proactive`)** — Decides *whether* an event deserves human attention using counter-evidence lookups (already handled / peer claimed), attribution checks, a 20–30 minute adaptive settling window for noisy group chats or alert storms, Net-VoI budgets, 3-strike dismiss dampening, KV-Cache-stable context compilation with CaMeL taint tracking, and an air-gapped outbound research firewall.
4. **Safe Action Ledger & Dual-Model Mandates (`@loomer/core/delivery`)** — Seals external writes/sends behind CAS material hashes, one-shot `permit()` tokens, idempotent resend locks, crash-safe `unknown` suspension, scheduled recall windows, and non-retryable dual-model mandate audit gates.
5. **Zero-Dep Cross-Language MCP & Loopback HTTP Bridge (`@loomer/core/mcp`)** — Exposes Loomer to OpenCode, Codex CLI, Gemini CLI, Cursor (`stdio`), and Python / Go / Rust frameworks (`--http 127.0.0.1:4318` with constant-time Bearer authentication). Defaults strictly to `externalModel: true` so `local_only` private records never leave your machine.

---

## Architecture

```mermaid
flowchart BT
  STORAGE["@loomer/core/storage<br/>SyncSqliteDriver (Node / BetterSqlite3 / Bun)<br/>AdaptiveShortFts · 3-Table Core Schema · Ports"]
  PRIVACY["@loomer/core/privacy<br/>GlobalPiiRuleset + zh-CN Pack · EN/ZH Stopwords"]
  LDCE["@loomer/core/ldce<br/>Zod 4 Tri-Target Compiler · LoomSignature<br/>Bilingual Policies · 5 DomainPresets · 6-Round Negotiator"]

  MEM["@loomer/core/memory<br/>3-Table Bi-Temporal Memory · Alias Graph · 1-Hop Search<br/>Principal Lock · Sleep Consolidation · BYO-Loop SDK"]
  PRO["@loomer/core/proactive<br/>Triage & 20-30m Settling · Optional Card Projection<br/>KV-Cache + CaMeL Compiler · AirGap Research Firewall"]
  DEL["@loomer/core/delivery<br/>ActionJournal CAS + 1-Shot permit() · Dual-Model Mandates<br/>Outbound Disclosure Guards · TransportAdapterPort"]

  MCP["@loomer/core/mcp<br/>Zero-Dep stdio & Loopback 127.0.0.1 HTTP/REST Gateway"]
  EVAL["@loomer/core/eval<br/>7-Redline ReplayMetrics · GEPA-Lite Optimizer<br/>LoCoMo & LongMemEval Bridges"]

  STORAGE --> MEM
  PRIVACY --> MEM
  LDCE --> MEM
  MEM --> PRO
  STORAGE --> DEL
  LDCE --> DEL
  MEM --> MCP
  DEL --> MCP
  MEM --> EVAL
  LDCE --> EVAL
```

## Subpath Exports

| Subpath | Purpose |
| :--- | :--- |
| `@loomer/core` | Unified top-level barrel (flat exports + `ldce`, `storage`, `privacy`, `memory`, `proactive`, `delivery`, `mcp`, `evalKit` namespaces) |
| `@loomer/core/ldce` | Zod 4 tri-target schema compiler, `LoomSignature`, bilingual `en`/`zh-CN` compiled policies, 5 `DomainPreset`s, 6-round `StructuredModelNegotiator`, `FetchSseModelDriver`, `createCliModelDriver` |
| `@loomer/core/storage` | Cross-runtime `SyncSqliteDriver`, dual-path `AdaptiveShortFts`, `StorageExtensionPort`, `FileDisposalPort`, pure 3-table schema with arbitrary `Namespace` + `Principal` |
| `@loomer/core/privacy` | Zero-Node-builtin global PII & secret redaction (`GlobalPiiRuleset` + `zh-CN` pack) and EN/universal/ZH stopword filtering |
| `@loomer/core/memory` | Standalone 3+2 table bi-temporal evidence memory (`createLoomerMemory`: `compileContext`, `tools`, `ingest`, `extractFacts`, `search`, `correctFact`, `consolidate`) |
| `@loomer/core/proactive` | Headless `TriageAndAttentionEngine`, optional `WorkCardProjectionPlugin`, `ContextCompiler` (KV-Cache + CaMeL), `AirGapResearchRunner`, `DeliverableFacetRegistry`, `createProactiveAgent()` |
| `@loomer/core/delivery` | `ActionJournal` (`permit()`, CAS sealing, resend lock, crash `unknown` guard), `ActionMandates`, `MandateSignatures` (`retryable: false`), `Disclosure`, `TransportAdapterPort` |
| `@loomer/core/mcp` | Zero-extra-dep `stdio` & Bearer-authenticated loopback `127.0.0.1` Streamable HTTP / REST MCP gateway (`createLoomerMcpServer`, `startMcpHttpServer`, `runMcpCli`) |
| `@loomer/core/eval` | 7-redline `ReplayMetrics` scorecard, bilingual GEPA-Lite `SignatureOptimizer`, `LoCoMoBridge`, and `LongMemEvalBridge` |

---

## Local Setup & Quick Verification

Requires **Node.js `>= 22.13.0`** (Node 24 recommended for native `node:sqlite`; Node 20 supported via `better-sqlite3`, Bun via `bun:sqlite`).

```bash
git clone https://github.com/BayMaax-0527/loomer.git
cd loomer
npm install
npm run typecheck
npm test
npm run build
```

Run the included standalone examples:

```bash
npm run example:memory      # Bring-Your-Own-Loop 3-table memory (coding repo namespace)
npm run example:proactive   # 10-line proactive agent with settling + KV-Cache + CaMeL
npm run example:delivery    # Safe ActionJournal CAS permit + custom webhook transport
```

---

## Quickstarts

### 1. Bring-Your-Own-Loop Memory (`@loomer/core/memory`)

Embed Loomer inside Vercel AI SDK, LangGraph.js, Mastra, or custom agent loops without handing over loop control:

```ts
import { createLoomerMemory } from "@loomer/core/memory";

const memory = createLoomerMemory({
  dbPath: "./repo-memory.sqlite",
  namespace: "repo:payments",
  principal: { id: "tech-lead", displayName: "Architecture ADR" },
  domainPreset: "engineering_repo",
  locale: "en",
  externalModel: true, // physically blocks `local_only` records
});

memory.ingest([
  {
    sourceId: "git:payments",
    externalObject: "adr-019",
    originClass: "owner",
    channelKind: "human",
    title: "ADR-019 Idempotency Keys",
    text: "All payment capture endpoints require a 24h client idempotency key.",
  },
]);

const ctx = memory.compileContext("payment capture idempotency policy");
const tools = memory.tools();
console.log(ctx.taintedByExternal, tools.map((t) => t.name));
memory.close();
```

### 2. Proactive Personal / Ops Agent (`@loomer/core/proactive`)

```ts
import { createProactiveAgent } from "@loomer/core/proactive";

const agent = createProactiveAgent({
  dbPath: "./personal-agent.sqlite",
  namespace: "work",
  principal: { id: "owner", displayName: "Alex" },
  domainPreset: "personal_assistant",
  locale: "en",
  cardProjection: true, // set false for headless SRE / workflow agents
});

agent.ingest([
  {
    sourceId: "mail:inbox",
    externalObject: "msg-101",
    originClass: "direct",
    channelKind: "human",
    actorName: "Dana",
    title: "Q3 Budget Sign-off",
    text: "Please review the Q3 budget sheet before Friday 17:00.",
  },
]);

const fg = agent.compileForeground({
  query: "Q3 budget deadline",
  currentUserMessage: "What needs my sign-off this week?",
});
console.log(fg.prompt.staticPrefixHash, fg.prompt.taintedByExternal);
agent.close();
```

### 3. Declarative Structured Cognition (`@loomer/core/ldce`)

```ts
import { createFetchSseModelDriver, runSignature, type LoomSignature } from "@loomer/core/ldce";
import { z } from "zod";

const driver = createFetchSseModelDriver({
  protocol: "openai-compatible",
  baseUrl: process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1",
  apiKey: process.env.OPENAI_API_KEY,
  model: "gpt-4o",
});

const TriageSchema = z.strictObject({
  decision: z.enum(["observe", "defer", "escalate"]),
  evidenceId: z.string().min(1),
  summary: z.string().min(1),
});

const TriageSignature: LoomSignature<{ allowedIds: Set<string> }, z.infer<typeof TriageSchema>> = {
  id: "TriageDecision",
  stage: "S2",
  kernel: "private_analyst",
  complexReasoning: true,
  retryable: true,
  wireSchema: TriageSchema,
  parseAndVerify: (wire, ctx) =>
    ctx.allowedIds.has(wire.evidenceId)
      ? { ok: true, value: wire }
      : { ok: false, diagnostics: [{ code: "unknown_ref", path: "evidenceId", message: "Ref not shown" }] },
};

const result = await runSignature(
  { now: Date.now(), principal: "owner", domainPreset: "ops_triage", locale: "en", infer: (req) => driver.infer(req) },
  TriageSignature,
  { allowedIds: new Set(["E1"]) },
  { items: [{ id: "E1", text: "Redis primary failover completed in 4.2s." }] }
);
console.log(result.value);
```

### 4. MCP (`stdio`) & Python / Go / Rust Loopback HTTP (`--http`)

Start `stdio` MCP for OpenCode, Codex CLI, Gemini CLI, or Cursor:

```bash
npm run mcp -- --db ./memory.sqlite --namespace repo:payments --preset engineering_repo
```

Or launch the loopback-only (`127.0.0.1`) Bearer-authenticated HTTP + REST bridge for Python (LangGraph / CrewAI / AutoGen) or Go/Rust agents (see [examples/PythonHttpClient.py](examples/PythonHttpClient.py) and [docs/McpIntegration.md](docs/McpIntegration.md)):

```bash
LOOMER_HTTP_TOKEN="replace-with-local-secret" \
  npm run mcp -- --db ./memory.sqlite --namespace service:checkout --preset ops_triage --http 127.0.0.1:4318
```

> **Privacy by Default**: `loomer-mcp` enforces `externalModel: true` by default, physically blocking `access_tier = "local_only"` records from leaving your machine unless `--allow-local-only` is explicitly passed for pure local models. Non-loopback bind hosts (`0.0.0.0`, LAN IPs) are rejected at startup.

---

## Relationship with Veloom

Loomer is maintained in lockstep with **[Veloom](https://github.com/BayMaax-0527/Veloom)** (`packages/loomer/`). Every release is continuously exercised inside Veloom's desktop workbench and automated regression suites before syncing to this standalone repository.

## Documentation & Community

- [简体中文文档 (README.zh-CN.md)](README.zh-CN.md)
- [Architecture Overview](docs/Architecture.md)
- [MCP & Cross-Language HTTP Guide](docs/McpIntegration.md)
- [Privacy & Trust Boundaries](docs/PrivacyModel.md)
- [Contributing](CONTRIBUTING.md) · [Security Policy](SECURITY.md) · [Code of Conduct](CODE_OF_CONDUCT.md) · [Changelog](CHANGELOG.md)

## License

Copyright © 2026 [BayMaax-0527](https://github.com/BayMaax-0527) and Loomer Contributors.

Licensed under the **[Apache License, Version 2.0](LICENSE)** (see also [NOTICE](NOTICE)).
