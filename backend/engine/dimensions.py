"""Dimension contracts shared by graph compilation and lazy evaluation."""


def portal_source(node, nodes):
    config = node.get("data", {}).get("config", {})
    candidates = []
    for source in nodes:
        if source.get("type") != "layerOutputNode":
            continue
        source_config = source.get("data", {}).get("config", {})
        if config.get("sourceNodeId"):
            matches = source["id"] == config["sourceNodeId"]
        else:
            channel = source_config.get("channelName", "")
            matches = bool(channel) and config.get("sourceChannel") in (
                channel, f"[{source.get('_layerName', '')}] {channel}")
        if matches and (not config.get("sourceLayerId") or source.get("_layerId") == config["sourceLayerId"]):
            candidates.append(source)
    if len(candidates) != 1:
        raise ValueError(f"Layer import {node['id']} requires one source; found {len(candidates)}")
    return candidates[0]


def combine_values(values):
    defined = [value for value in values if value is not None]
    if not defined:
        return None
    if all(isinstance(value, bool) for value in defined):
        return any(defined)
    try:
        if all(isinstance(value, (int, float, str)) and not isinstance(value, bool)
               and str(value).strip() for value in defined):
            return sum(float(value) for value in defined)
    except ValueError:
        pass
    if all(isinstance(value, str) for value in defined):
        return " | ".join(defined)
    return defined[0]


def resolve_dimension_inputs(node_id, state, resolver):
    node = state["nodes"][node_id]
    config = node.get("data", {}).get("config", {})
    shared_id = config.get("sharedId") if config.get("isMultiDimensional") else None
    if not shared_id:
        return resolver(node_id, state)
    instances = [n for n in state["nodes"].values()
                 if n.get("data", {}).get("config", {}).get("sharedId") == shared_id]
    inputs = [resolver(instance["id"], state) for instance in instances]
    return {port["id"]: combine_values([value.get(port["id"]) for value in inputs])
            for port in node.get("data", {}).get("inputs", []) if port.get("type") != "trigger"}


def portal_dependencies(nodes, edges):
    result = list(edges)
    for node in nodes:
        if node.get("type") == "layerInputNode":
            source = portal_source(node, nodes)
            result.append({"id": f"portal:{node['id']}", "source": source["id"],
                           "target": node["id"], "sourceHandle": "value", "targetHandle": "value"})
            result.append({"id": f"portal-trigger:{node['id']}", "source": source["id"],
                           "target": node["id"], "sourceHandle": "outTrigger", "targetHandle": "inTrigger"})
    return result
