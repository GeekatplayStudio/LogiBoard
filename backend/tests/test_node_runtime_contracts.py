"""Non-default regression vectors for audited frontend/backend contracts."""
import pytest
from backend.engine.passive import execute_logic_computation


@pytest.mark.parametrize("value,expected", [(2.5, 3), (-1.5, -1), (-2.5, -2)])
def test_round_matches_frontend_half_toward_positive_infinity(value, expected):
    assert execute_logic_computation("mathFunctionNode", {"a": value}, {"op": "round"}) == {"out": expected}


@pytest.mark.parametrize("a,b,op,expected", [("-5", -5, "==", True), ("-5", "-2", "<", True), ("1e2", 99, ">", True), ("z", "a", ">", False)])
def test_comparison_numeric_string_parity(a, b, op, expected):
    assert execute_logic_computation("compareNode", {"a": a, "b": b}, {"op": op}) == {"out": expected}


@pytest.mark.parametrize("a,b,expected", [(-8, -3, -3), (0.2, 0.4, 0.4)])
def test_maximum_excludes_enabled_control(a, b, expected):
    assert execute_logic_computation("maxSelectorNode", {"a": a, "b": b, "enabled": True}) == {"out": expected}


@pytest.mark.parametrize("value", [None, False, 0, "", {"nested": [1, 2]}])
def test_portals_preserve_data_on_declared_socket(value):
    assert execute_logic_computation("layerOutputNode", {"value": value}) == {"value": value}
    assert execute_logic_computation("layerInputNode", {}, {"lastImportedValue": value, "value": 99}) == {"value": value}


@pytest.mark.parametrize("a,b", [(1, 2), (0, False)])
def test_xor_compares_truth_values(a, b):
    assert execute_logic_computation("xorGate", {"a": a, "b": b}) == {"out": False}
