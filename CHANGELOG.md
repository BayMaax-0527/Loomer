# Changelog

All notable changes to **Loomer (`@loomer/core`)** are documented in this file.

## [0.1.0] - 2026-12-30

Initial standalone open-source release extracted from **[Veloom](https://github.com/BayMaax-0527/Veloom)** under **Apache-2.0** with zero native C++ build dependencies and `zod` as the sole runtime dependency.

### Added
- **`@loomer/core/ldce`**: Zod 4 tri-target schema compiler (OpenAI Strict / Gemini `responseJsonSchema` + `propertyOrdering` / Standard Tool Schema / Compact Type-DSL), anti-rubber-stamp guard, `LoomSignature` with 1-shot diagnostic self-healing, bilingual `en`/`zh-CN` compiled policies, 5 `DomainPreset`s (`neutral`, `personal_assistant`, `engineering_repo`, `ops_triage`, `customer_memory`), 6-round orthogonal `StructuredModelNegotiator`, `FetchSseModelDriver`, and `createCliModelDriver`.
- **`@loomer/core/storage`**: Cross-runtime `SyncSqliteDriver` (`node:sqlite`, `better-sqlite3`, `bun:sqlite`), dual-path `AdaptiveShortFts` (SQL UDF triggers + app-layer Bun/WASM fallback), `StorageExtensionPort`, `FileDisposalPort`, and pure 3-table core schema with arbitrary `Namespace` + `Principal` support.
- **`@loomer/core/privacy`**: Global PII & API secret redaction (`GlobalPiiRuleset` + `zh-CN` regional pack) and English/universal/Chinese conversational stopword filtering (zero `node:*` imports).
- **`@loomer/core/memory`**: Standalone 3+2 table `MemoryDb`, `MemoryExtractSignature`, entity alias disambiguation, 1-hop graph search, Principal correction lock, sleep consolidation, dual-format backup/restore (`loomer.backup.v1` + `veloom.loom-lite.1`), and Bring-Your-Own-Loop `createLoomerMemory()` (`compileContext` / `tools` / `ingest`).
- **`@loomer/core/proactive`**: Headless `TriageAndAttentionEngine`, optional `WorkCardProjectionPlugin`, 20–30m settling debounce, counter-evidence checks, 3-strike dismiss dampening, KV-Cache + CaMeL `ContextCompiler`, `AirGapResearchRunner`, `DeliverableFacetRegistry`, `MemoryToolset`, and `createProactiveAgent()`.
- **`@loomer/core/delivery`**: `ActionJournal` safe action ledger (one-shot `permit()`, CAS material sealing, idempotent resend lock, crash `unknown` suspension, scheduled recall), `ActionMandates`, non-retryable dual-model `MandateSignatures`, outbound `Disclosure` guards, and generic `TransportAdapterPort`.
- **`@loomer/core/mcp`**: Zero-extra-dependency `stdio` & Bearer-authenticated loopback `127.0.0.1` Streamable HTTP / REST MCP gateway (`createLoomerMcpServer`, `startMcpHttpServer`, `runMcpCli`), defaulting strictly to `externalModel: true`.
- **`@loomer/core/eval`**: 7-redline `ReplayMetrics` scorecard, bilingual GEPA-Lite `SignatureOptimizer`, `LoCoMoBridge`, and `LongMemEvalBridge`.
