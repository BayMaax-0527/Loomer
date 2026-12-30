# Loomer Architecture Overview

Loomer (`@loomer/core`) is organized as an acyclic, layered toolkit with **zero native C++ dependencies** and **`zod`** as the sole runtime dependency. Every layer can be adopted independently via subpath imports.

## Layer Matrix

| Layer | Subpaths | Dependencies | Core Responsibility |
| :--- | :--- | :--- | :--- |
| **Foundation** | `./storage`, `./privacy`, `./ldce` | Node built-ins + `zod` (note: `./privacy` has **0** `node:*` imports and runs in browsers too) | Cross-runtime SQLite driver (`node:sqlite`, `better-sqlite3`, `bun:sqlite`), adaptive short-token FTS5, global PII/secret redaction, stopwords, Zod 4 tri-target JSON Schema compilation, declarative `LoomSignature` + 6-round model negotiation. |
| **Memory Kernel** | `./memory` | `./storage`, `./privacy`, `./ldce` | Pure **3+2 table** SQLite store (`sources_cursor`, `originals` + `originals_fts`, `narrative_facts` + `facts_fts`), multi-tenant `Namespace` + `Principal`, verbatim-grounded extraction (`MemoryExtractSignature`), cross-source entity alias disambiguation, 1-hop graph search, Principal correction lock, sleep consolidation, and Bring-Your-Own-Loop SDK (`createLoomerMemory`). |
| **Proactive Cognition** | `./proactive` | `./memory`, `./storage`, `./privacy`, `./ldce` | `WorkSchemaExtension` (+5 tables + 4 FTS5 via `StorageExtensionPort`), headless `TriageAndAttentionEngine` (`ObserveOnly` / `DeferSettling` / `ActionProposed`), optional `WorkCardProjectionPlugin`, 20–30m adaptive settling window, counter-evidence dedup, 3-strike dismiss dampening, KV-Cache + CaMeL `ContextCompiler`, `AirGapResearchRunner`, `DeliverableFacetRegistry`, and `createProactiveAgent()`. |
| **Safe Action Ledger** | `./delivery` | `./storage`, `./ldce` | Independent `actions.sqlite` ledger (`ActionJournal`) with CAS material seals, one-shot `permit()`, resend idempotency locks, crash-safe `unknown` suspension, scheduled recall, dual-model non-retryable `MandateSignatures`, outbound `Disclosure` guards, and generic `TransportAdapterPort`. |
| **Gateways & Eval** | `./mcp`, `./eval` | `./memory`, `./delivery`, `./ldce`, `./storage`, `./privacy` | Zero-extra-dep JSON-RPC 2.0 `stdio` & loopback `127.0.0.1` Bearer-auth HTTP/REST MCP server, 7-redline `ReplayMetrics`, GEPA-Lite `SignatureOptimizer`, and `LoCoMoBridge` / `LongMemEvalBridge`. |

## Hexagonal Extension Ports

Loomer isolates host-specific concerns behind explicit interfaces rather than hardcoding desktop/UI assumptions:

- **`SyncSqliteDriver`**: Adapts `node:sqlite`, `better-sqlite3`, or `bun:sqlite`. When `supportsScalarFunctions === false` (e.g., Bun or WASM), `AdaptiveShortFts` transparently switches from SQL UDF triggers to transactional app-layer tokenization with identical query semantics.
- **`StorageExtensionPort`**: Allows host applications (like Veloom mounting `surface_states`) to attach custom tables, mutation hooks (`onOriginalMutated`, `onFactsInvalidated`), and snapshot/restore filters cleanly without modifying `@loomer/core`.
- **`FileDisposalPort`**: Routes any file cleanup (e.g., rotated database backups) to host-provided safe disposal (such as OS Trash) with zero permanent `rm`/`unlink` calls inside `@loomer/core`.
- **`ModelPolicyHook`**: Lets hosts inject organization-wide model allow/deny rules cleanly at the LDCE boundary.
- **`DeliverableFacetRegistry`**: Registers domain-specific pre-built artifact planners (Office diffs, PR patches, incident runbooks) into the proactive runtime.
- **`TransportAdapterPort`**: Connects `ActionJournal`'s one-shot `permit()` verification to any external channel (email, Slack, webhook, issue tracker, or script executor).
