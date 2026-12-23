# PermitMesh · SolarQuote Studio

**Open Agentic Web Challenge Entry (Site 1 of 2 — Linked Peer Architecture)**

PermitMesh SolarQuote Studio is a browser-native, zero-server Open Agentic Website for residential Solar PV + Battery Energy Storage System (BESS) permitting and live Electrical Single-Line Diagram (SLD) generation.

## Why Open Agentic Web? (Late-2026 Real-World Pain Point)
In late 2026, US residential solar + battery permitting is severely bottlenecked by **jurisdictional code fragmentation**: neighboring municipalities enforce **NEC 2020, NEC 2023, and early-adopter NEC 2026** simultaneously, alongside strict **NFPA 855** and **UL 9540 / UL 9540A** fire-safety rules (such as the reinstated **NEC 2026 705.11(C)(1)** supply-side tap conductor length cap, deletion of `706.16` in favor of **Article 702.7(B)** standby signage, and **NEC 705.13 / UL 3141** Power Control Systems to avoid $3,500+ main panel upgrades).

Instead of hardcoding brittle municipal rules inside a single centralized vendor portal, PermitMesh splits responsibilities across two independent Open Agentic Websites that collaborate directly inside the visitor's browser:
1. **Site 1 — PermitMesh SolarQuote Studio** (this repo): Hardware sizing, live SVG Electrical Single-Line Diagram (SLD) generation, irreversible package locking with explicit confirmation dialogs, and a two-agent network (`solar_permit_assistant` + `sld_engineering_specialist`).
2. **Site 2 — PermitMesh AHJ Code Oracle** (`permitmesh-ahj-oracle`): Independent municipal code oracle publishing deterministic NEC 2020/2023/2026 + NFPA 855 + UL 9540/9540A compliance checks over the Open Agentic Web action bridge (`bridge/bridge-actions.js`).

## Linked Site & Trust Boundary
- **Live Site 1 URL:** `https://dgh19981102-max.github.io/permitmesh-studio/`
- **Live Partner Network URL (Site 2):** `https://dgh19981102-max.github.io/permitmesh-ahj-oracle/ahj_code_oracle`
- **Consent Card:** On distinct origins (e.g., local dual-origin testing on `127.0.0.1:8080` + `localhost:8081`, or separate production domains), the runtime displays a consent card naming `PermitMesh AHJ Code Oracle`, its host, and the first 140 characters of the request before any contact. Clicking **Always allow** skips the card for that host until the page reloads.
- **Zero Homeowner PII:** The assistant is instructed to send only anonymized technical specs (`anonymizedSpecsForAhj` — amps, busbar rating, kWh, clearance, jurisdiction ID), never names, street addresses, emails, or utility accounts. Visitors verify the exact request on the consent card.
- **Execution:** The partner's network runs inside this browser using the visitor's own LLM key (Otari / OpenRouter / BYOK) and invokes only the read-only compliance tools shared by the partner's bridge.

## Run Locally (Two Distinct Origins)
Serve Site 1 on `127.0.0.1:8080` and Site 2 on `localhost:8081` so cross-origin consent cards and CORS action bridges run identically to production:
```bash
node path/to/serve_site.mjs ./permitmesh-studio --port 8080 --open-as 127.0.0.1
node path/to/serve_site.mjs ./permitmesh-ahj-oracle --port 8081 --open-as localhost
```

## Verification
- `node --test "./tests/*.test.mjs"` — Deterministic electrical/SLD/version-lock unit tests.
- `node conformance/check_site.mjs http://127.0.0.1:8080/ --local-site --scripted-only` — Stage 1 Official Conformance Check: **PASS**.
