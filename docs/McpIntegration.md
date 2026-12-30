# MCP & Cross-Language HTTP Integration Guide

`@loomer/core/mcp` provides a **zero-extra-dependency** MCP server and loopback REST bridge implemented directly on `node:http`, `node:crypto`, `node:readline`, and `zod`.

## 1. `stdio` Mode (OpenCode, Codex CLI, Gemini CLI, Cursor)

Launch `loomer-mcp` over `stdio`:

```bash
npm run mcp -- \
  --db ./memory.sqlite \
  --namespace repo:payments \
  --preset engineering_repo
```

Example MCP client JSON config (after `npm run build` in your `loomer` checkout):

```json
{
  "mcpServers": {
    "loomer": {
      "command": "node",
      "args": [
        "/absolute/path/to/loomer/bin/LoomerMcp.mjs",
        "--db",
        "/absolute/path/to/memory.sqlite",
        "--namespace",
        "repo:payments",
        "--preset",
        "engineering_repo"
      ]
    }
  }
}
```

## 2. Loopback HTTP + REST Mode (Python, Go, Rust, LangGraph, CrewAI, AutoGen)

Start the local daemon bound strictly to loopback (`127.0.0.1`, `::1`, or `localhost`):

```bash
LOOMER_HTTP_TOKEN="local-dev-secret-token" \
  npm run mcp -- \
  --db ./memory.sqlite \
  --namespace service:checkout \
  --preset ops_triage \
  --http 127.0.0.1:4318
```

### Available Endpoints

All endpoints except `GET /health` require `Authorization: Bearer <token>` (verified in constant time using SHA-256 + `crypto.timingSafeEqual`) and `Content-Type: application/json`:

| Method & Path | Purpose |
| :--- | :--- |
| `GET /health` | Minimal liveness probe (`{ "ok": true, "service": "loomer-mcp" }`, leaks no memory/config) |
| `POST /mcp` | Streamable HTTP JSON-RPC 2.0 MCP endpoint (`initialize`, `tools/list`, `tools/call`, `ping`) |
| `POST /v1/ingest` | Store raw events/originals (auto-extracts if a model driver is attached; otherwise stores originals cleanly with zero extra API key) |
| `POST /v1/commit-verified-facts` | Host-agent verified fact commit: Loomer deterministically verifies verbatim quotes against stored originals before writing bi-temporal facts |
| `POST /v1/search` | Hybrid BM25 + short-token FTS + 1-hop entity/citation graph search |
| `POST /v1/compile-context` | Returns budgeted facts + `<untrusted_evidence>` / `<untrusted_external_originals>` data-plane blocks + `taintedByExternal` flag |
| `POST /v1/read-original` | Privacy-gated original retrieval |
| `POST /v1/correct-fact` | Principal correction lock (fail-closed on cross-namespace and `local_only` boundaries) |
| `POST /v1/delivery-status` | Inspect `ActionJournal` receipt status when an `ActionJournal` is attached |

See [examples/PythonHttpClient.py](../examples/PythonHttpClient.py) for a complete stdlib-only Python integration example.

## 3. Zero-Extra-Key Workflow (`loomer_ingest` + `loomer_commit_verified_facts`)

External coding or multi-agent hosts do **not** need to configure a separate LLM API key inside Loomer:
1. Call `loomer_ingest` to persist raw messages, PR notes, or logs into `originals`.
2. Let your host agent propose bi-temporal facts citing verbatim quotes from the stored originals via `loomer_commit_verified_facts`.
3. Loomer deterministically verifies every quote against the exact stored original text before committing, rejecting hallucinated citations automatically.
