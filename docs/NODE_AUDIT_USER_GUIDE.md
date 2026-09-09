# Node audit and user guide

Audit date: 2026-09-08. The catalog contains **82 registered node types**. The software checks listed in [validation evidence](AUDIT_VALIDATION.md) pass; browser 3D rendering, connected hardware and live model behavior remain unverified. Passing tests cannot establish correctness for every possible graph or input.

## Find a node's contract

Open the [complete node reference](node-reference/README.md). Every entry contains:

- Intended behavior from the authoritative registered definition.
- Exact input/output socket IDs, data types, unwired defaults and configuration defaults.
- Observed frontend and backend passive outputs using those defaults.
- Extracted frontend computation/trigger branches and implementation references.
- Explicit verification limits, including external dependencies and stateful actions.

The [runtime audit](NODE_RUNTIME_AUDIT.md) lists every node by family, tested behavior and resolved computation defects. A passive probe is evidence of one execution, not a substitute for an independently specified expected result. A node with trigger inputs needs an execution workflow to test its action.

## Pass values and execution between 3D layers

1. In the producer layer, add **Layer Export Portal**. Wire the producer's data output into its `value` input and give the portal a channel name.
2. In the consumer layer, add **Layer Import Portal** and select the exporter. The selection stores stable `sourceNodeId` and `sourceLayerId` identifiers. Channel labels are a legacy lookup fallback; duplicate matching channels are errors.
3. Wire the importer's `value` output into the consumer's data input. Editing the producer now refreshes dependent values in inactive layers too. A saved `lastImportedValue` is not a live connection and is not used instead of a missing source.
4. To pass execution, wire a Manual Trigger's `triggerOut` to the exporter's `inTrigger`. Wire the importer's `outTrigger` to the next action's trigger input. Portal execution crosses layers without changing the selected canvas layer.
5. Run the workflow and inspect the trace and consumer output. Zero, false, null, strings and objects have regression coverage and pass the live HTTP workflow.

Renaming a layer does not change its stable ID. Missing sources, ambiguous legacy channels and data cycles report errors rather than silently consuming stale values. In the reactive editor, an unrelated unlinked portal does not prevent valid nodes from updating. Trigger cycles are rejected rather than waiting forever on the trigger queue. An invalid compiled project can fail the full Run operation; inspect its error before treating outputs as current.

3D placement is a visualization of the layer graph. Changing a node's visual position does not change its socket contract. Browser interaction and GPU rendering were not available for visual verification in this audit.

## Shared multidimensional parameters

Enable a node's multidimensional option to create linked instances. Configuration changes and triggered state updates propagate to shared instances; new layers receive existing shared nodes. Each instance can have its own incoming data connections.

The existing aggregation contract combines each input across instances:

| Input values | Combined input |
| --- | --- |
| Numbers or numeric strings | Sum |
| Booleans | Logical OR |
| Nonnumeric strings only | Joined with ` | ` |
| Mixed values, objects or arrays | First defined value in layer order |
| Null/undefined only | Null |

Null/undefined values are omitted from aggregation. This differs from portal transport, which preserves an explicit null unchanged. Aggregation applies before passive computation and trigger parameter processing. For example, shared Append List instances with values 2 and 5 append 7, and both instances expose the updated list. Shared numeric inputs 2 and 5 produce 7 in the live backend workflow.

Layer order therefore matters for mixed/object inputs. Shared nodes are not independent copies: use ordinary nodes when each layer needs separate state. Extreme numeric values and arbitrary heterogeneous-object behavior are not universally certified across JavaScript and Python.

## Use the node vector database for Build Logic

The local database is [nodes.sqlite3](node-reference/nodes.sqlite3), with portable records in [nodes.json](node-reference/nodes.json). It contains normalized sparse TF-IDF vectors and uses cosine similarity. This is lexical vector retrieval with a small explicit synonym map, not neural semantic embeddings; it needs no model downloads, network or credentials.

Rebuild after changing node definitions or implementations:

```powershell
npm run docs:index
```

Search it directly:

```powershell
npm run docs:search -- "passing shared parameters between 3d layers"
```

That query retrieves the import/export portals first. Generation creates one reference page and one database record for every registered node. Reindexing replaces the corpus transactionally, so removed nodes do not remain searchable.

Both the provider-based prompt formatter and legacy local builder add up to six relevant reference records to the full live node catalog. Retrieval is filtered to types present in the request's schema. Source fingerprints suppress stale reference context; missing/corrupt indexes fall back to the live schema. Rebuild the index when lookup context is stale. A working retrieval index does not guarantee the model will generate a correct graph.

AI proposals are still validated before use. Incorrect typed static inputs retain their defaults and produce a problem message. `any` inputs preserve structured/falsy values. Duplicate node IDs are rejected, duplicate wires collapse, competing data inputs retain the first source with a diagnostic, and portal source IDs are remapped to the created exporter. Wiring keeps the editor's existing runtime coercion/hybrid-trigger policy; declarations do not imply strict validation of every cross-type wire or configuration enum.

The current Build Logic proposal format creates a node graph; it does not create an entire layer hierarchy. Create the desired layers in the editor and select portal endpoints there. The manual documents layer behavior so a future project-level model planner can use it without inventing ports.

## Generated programs

JavaScript and Python portal workflows now resolve data by exporter identity and include implicit portal trigger continuation. Both generated programs are executed by regression tests. Supply all referenced exporters when generating code; an omitted/ambiguous exporter produces a warning. Do not treat a warning-bearing partial graph export as equivalent to a full project execution.

Shared multidimensional aggregation in exported programs and adapter targets such as C/Go/Rust is not certified by the portal regression tests. The software runtime checks and generated-program checks are separate evidence.

## Reproduce validation

```powershell
npm test
python -m pytest -q
npm run lint
node node_modules/typescript/bin/tsc --noEmit --incremental false
npm run build
python scripts/audit-http-workflow.py --launch
node scripts/audit-mutations.cjs
python scripts/audit_backend_mutations.py
```

The HTTP script starts a fresh local server, exercises real request parsing and compiled workflows, and terminates its own server. Model warmup is disabled. Mutation runners alter production source in isolated temporary copies and run tests against it; they do not change the working source. All 11 selected mutants were killed. That result is limited to those mutations, not an exhaustive score for all nodes.

Browser E2E and visual 3D inspection remain open because no browser was available. Live LLM/device/transport verification also remains open. These items are not marked resolved by the passing unit, integration, generated-program or HTTP tests.
