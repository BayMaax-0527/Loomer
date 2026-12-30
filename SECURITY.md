# Security Policy / 安全策略

**Loomer (`@loomer/core`)** is a local-first memory, structured cognition, and safe action ledger engine designed to handle sensitive personal and organizational context.

## Supported Versions

| Version | Supported |
| :--- | :--- |
| `0.1.x` / `main` | Yes |

## Reporting a Vulnerability / 漏洞上报

**Please do NOT open a public GitHub Issue for security vulnerabilities.**

Instead, please report privately via **[GitHub Security Advisories](https://github.com/BayMaax-0527/loomer/security/advisories/new)** with:
1. Affected version / commit and runtime (`Node.js` version, `Bun`, OS).
2. Minimal reproduction steps or proof of concept.
3. Security boundary affected (e.g., `local_only` privacy fence, namespace isolation, loopback/Bearer HTTP auth, CAS `ActionJournal` permit replay, or AirGap research firewall).

## Security & Trust Model

- **3-Tier Privacy Closure (`local_only` Fence)**: External cloud paths and `@loomer/core/mcp` default to `externalModel: true`, physically excluding `local_only` sources, originals, and derived facts unless explicitly overridden for trusted local models.
- **Loopback-Only HTTP Bridge**: `startMcpHttpServer` only permits `127.0.0.1`, `::1`, or `localhost` and validates Bearer tokens via SHA-256 + `crypto.timingSafeEqual` with payload size caps.
- **CaMeL Data-Plane Taint Isolation**: External originals are wrapped inside `<untrusted_external_originals>` / `<untrusted_evidence>` boundaries and trigger `onExternalTainted` hooks for downstream privilege gating.
- **One-Shot CAS Action Permits**: `ActionJournal` seals action materials with content hashes, issues single-use `permit()` tokens, blocks resend races, and fences interrupted post-permit executions as `unknown`.
- **Non-Retryable Security Signatures**: Mandate and outbound privacy audit signatures lock `retryable: false` and disallow forced boolean rubber-stamp gates.
