"""Example 4: Calling Loomer's loopback HTTP bridge from Python (stdlib only).

1. Start Loomer MCP HTTP server in another terminal:
   LOOMER_HTTP_TOKEN="local-demo-token" \
     npm run mcp -- --db :memory: --namespace service:checkout --preset ops_triage --http 127.0.0.1:4318

2. Run this script:
   LOOMER_HTTP_TOKEN="local-demo-token" python3 examples/PythonHttpClient.py
"""

from __future__ import annotations

import json
import os
import urllib.request

BASE_URL = os.environ.get("LOOMER_HTTP_URL", "http://127.0.0.1:4318").rstrip("/")
TOKEN = os.environ.get("LOOMER_HTTP_TOKEN", "local-demo-token")
NAMESPACE = os.environ.get("LOOMER_NAMESPACE", "service:checkout")


def post_json(path: str, payload: dict) -> dict:
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        f"{BASE_URL}{path}",
        data=data,
        method="POST",
        headers={
            "Authorization": f"Bearer {TOKEN}",
            "Content-Type": "application/json",
        },
    )
    with urllib.request.urlopen(req, timeout=10) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main() -> None:
    ingested = post_json(
        "/v1/ingest",
        {
            "namespace": NAMESPACE,
            "events": [
                {
                    "sourceId": "pagerduty:checkout",
                    "externalObject": "inc-77",
                    "originClass": "system",
                    "title": "Redis Primary Failover",
                    "text": "Redis primary failed over to standby-b at 02:14 UTC; p99 recovered in 4.2s.",
                }
            ],
        },
    )
    print("Ingest response:", json.dumps(ingested, indent=2))

    # Host-agent verified fact commit (zero extra LLM API key needed inside Loomer)
    original_id = ingested["originalIds"][0]
    committed = post_json(
        "/v1/commit-verified-facts",
        {
            "namespace": NAMESPACE,
            "originalIds": [original_id],
            "memoryOps": [
                {
                    "op": "assert",
                    "factKind": "event",
                    "basisKind": "evidence",
                    "topicKey": "redis-failover",
                    "narrative": "Redis primary failed over to standby-b at 02:14 UTC with 4.2s p99 recovery.",
                    "citations": [
                        {
                            "originalId": "O1",
                            "quote": "Redis primary failed over to standby-b at 02:14 UTC",
                        }
                    ],
                }
            ],
        },
    )
    print("Commit verified facts:", json.dumps(committed, indent=2))

    search = post_json(
        "/v1/search",
        {"namespace": NAMESPACE, "query": "Redis primary failover"},
    )
    print("Search response:", json.dumps(search, indent=2))

    compiled = post_json(
        "/v1/compile-context",
        {"namespace": NAMESPACE, "query": "Redis primary failover"},
    )
    print("Compiled context:", json.dumps(compiled, indent=2))


if __name__ == "__main__":
    main()
