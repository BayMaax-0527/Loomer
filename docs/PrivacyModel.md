# Privacy & Trust Boundaries

Loomer is designed around **fail-closed, local-first security invariants**:

## 1. Three-Tier Privacy Closure (`local_only` Fence)
- Every source declares an `access_tier` (`full` vs `local_only`) and `collection_state` (`active`, `paused`, `removed`, `restored`).
- Whenever `externalModel: true` (the **mandatory default** in `@loomer/core/mcp` and cloud-connected workflows), Loomer physically excludes all `local_only` originals, facts derived from `local_only` citations, and cross-namespace records from search, context compilation, fact correction, and ingest probes.
- Only trusted local models with explicit `allowLocalOnly: true` / `--allow-local-only` may read `local_only` records.

## 2. CaMeL Data-Plane Taint Isolation
- External inputs (`origin_class !== "owner"`) are wrapped inside explicit `<untrusted_external_originals>` / `<untrusted_evidence>` boundaries with tag-escaping to mitigate prompt injection.
- `ContextCompiler` and `LoomerMemory` propagate a `taintedByExternal` boolean and fire the `onExternalTainted` callback whenever untrusted external originals enter the context window, allowing host runtimes to gate privileged tools automatically.

## 3. AirGap Outbound Research Firewall
- Before any outbound web verification query leaves the machine, `AirGapResearchRunner` applies:
  1. **Layer-1 Deterministic Firewall**: Blocks `local_only` private lexicon terms, internal subdomains (`*.corp`, `*.internal`, `*.local`), high-entropy secret tokens, and global PII via `@loomer/core/privacy`.
  2. **Layer-2 Semantic Audit**: Runs a non-retryable (`retryable: false`) LDCE signature audit with non-forced boolean verification.
  3. **HTTPS Public Host Allowlist**: Rejects non-HTTPS URLs, private IP literals, and unapproved domains.

## 4. Safe Action Ledger (`@loomer/core/delivery`)
- Outbound side effects (emails, file edits, webhooks, tickets) pass through `ActionJournal`:
  - **CAS Material Seal**: Any change to the underlying original or target invalidates the seal before execution.
  - **One-Shot `permit()`**: Permits are single-use; replaying or racing a ticket is rejected atomically.
  - **Crash Suspension (`unknown`)**: If the host crashes after crossing the submission boundary, the ticket transitions to `unknown` rather than silently retrying and double-sending.
  - **Non-Retryable Mandate Audit**: Dual-model delegation review gates enforce `retryable: false`.
