# LogiTensor documentation

Use this page as the documentation entry point. The current node-system audit is dated September 8, 2026. Historical reports retain the results captured when they were written and do not replace current validation evidence.

## Start here

| Goal | Document |
| --- | --- |
| Install, run, and understand the application | [Project README](../README.md) |
| Build workflows and use all application surfaces | [User manual and architecture guide](LOGIBOARD_USER_MANUAL_AND_ARCHITECTURE_GUIDE.md) |
| Pass values/triggers between 3D layers and configure shared nodes | [Node audit user guide](NODE_AUDIT_USER_GUIDE.md) |
| Find an exact node's inputs, outputs, defaults, implementation, and limits | [Generated 82-node reference](node-reference/README.md) |
| Review node-family behavior and resolved defects | [Node runtime audit](NODE_RUNTIME_AUDIT.md) |
| Review exact test, build, workflow, mutation, and coverage evidence | [Audit validation](AUDIT_VALIDATION.md) |
| Convert source or natural language into a graph | [Build Logic guide](BUILD_LOGIC.md) |
| Build, flash, pair, and test hardware | [Device Lab](DEVICE_LAB.md) |
| Review the device threat model | [Security case study](SECURITY_CASE_STUDY.md) |

## Node knowledge index

`node-reference/nodes.json` is the portable source corpus. `node-reference/nodes.sqlite3` stores normalized sparse TF-IDF vectors for local cosine search. It is lexical retrieval with an explicit synonym map, not a neural embedding database.

```powershell
npm run docs:index
npm run docs:search -- "passing shared parameters between 3d layers"
```

The generator creates one Markdown page and one database record for every registered node. It records declared contracts, current default observations in both runtimes, implementation references, and verification limits. Build Logic uses retrieved records only as supporting context; the live node schema remains authoritative, and stale indexes are ignored.

## Current validation snapshot

The completed software audit recorded:

- 82 registered node contracts documented and indexed.
- 676 frontend tests across 38 files and 192 backend tests passing.
- ESLint, standalone TypeScript checking, and the Next.js production build passing.
- A fresh-server HTTP workflow passing for cross-layer falsy/null/structured values, shared numeric aggregation, missing-source errors, and the exact cross-layer trigger trace.
- 8 selected frontend and 3 selected backend production-source mutants killed.
- No source module over the 500-line guardrail in `src`, `backend`, or `scripts`.

These are scoped results rather than a universal correctness claim. Browser E2E/visual 3D inspection, physical devices, live model providers, all generated adapter languages, and exhaustive mutation coverage remain open. See [Audit validation](AUDIT_VALIDATION.md) for the precise boundary.

## Historical verification reports

The following reports describe earlier targeted runs. Their dates, counts, and scope are historical:

- [Node catalog verification report](NODE_CATALOG_VERIFICATION_REPORT.md)
- [Code converter specification and test report](CODE_CONVERTER_SPECIFICATION_AND_TEST_REPORT.md)
- [Code-to-logic roundtrip report](CODE_TO_LOGIC_CONVERSION_AND_ROUNDTRIP_REPORT.md)
- [Complex flow roundtrip report](COMPLEX_FLOW_ROUNDTRIP_AND_VERIFICATION_REPORT.md)

When a historical claim conflicts with the current audit, use [Audit validation](AUDIT_VALIDATION.md) and the generated node reference.
