"""Exhaustive tests covering all node types across all categories in the Python engine.
"""

from backend.engine import execute_logic_computation


class TestInputsAndLogicExhaustive:
    def test_constant_nodes(self):
        assert execute_logic_computation("constNum", {}, {"value": 42})["value"] == 42
        assert execute_logic_computation("constBool", {}, {"value": False})["value"] is False
        assert execute_logic_computation("constString", {}, {"value": "Hello"})["value"] == "Hello"

    def test_slider_and_text_area(self):
        assert execute_logic_computation("sliderInput", {}, {"value": 50, "min": 0, "max": 100})["value"] == 50
        assert execute_logic_computation("sliderInput", {}, {"value": 150, "min": 0, "max": 100})["value"] == 100
        assert execute_logic_computation("sliderInput", {}, {"value": -20, "min": 0, "max": 100})["value"] == 0
        assert execute_logic_computation("textAreaInput", {}, {"value": "line1\nline2"})["value"] == "line1\nline2"

    def test_current_time(self):
        res = execute_logic_computation("currentTimeNode", {}, {})
        assert res["epoch"] > 1700000000000
        assert isinstance(res["formatted"], str)

    def test_all_logic_gates(self):
        # AND
        assert execute_logic_computation("andGate", {"a": True, "b": False})["out"] is False
        assert execute_logic_computation("andGate", {"a": True, "b": True})["out"] is True
        # OR
        assert execute_logic_computation("orGate", {"a": False, "b": True})["out"] is True
        assert execute_logic_computation("orGate", {"a": False, "b": False})["out"] is False
        # NOT
        assert execute_logic_computation("notGate", {"a": True})["out"] is False
        assert execute_logic_computation("notGate", {"a": False})["out"] is True
        # XOR
        assert execute_logic_computation("xorGate", {"a": True, "b": False})["out"] is True
        assert execute_logic_computation("xorGate", {"a": True, "b": True})["out"] is False
        # NOR
        assert execute_logic_computation("norGate", {"a": False, "b": False})["out"] is True
        assert execute_logic_computation("norGate", {"a": True, "b": False})["out"] is False
        # NAND
        assert execute_logic_computation("nandGate", {"a": True, "b": True})["out"] is False
        assert execute_logic_computation("nandGate", {"a": True, "b": False})["out"] is True
        # XNOR
        assert execute_logic_computation("xnorGate", {"a": True, "b": True})["out"] is True
        assert execute_logic_computation("xnorGate", {"a": True, "b": False})["out"] is False


class TestMathAndCompareExhaustive:
    def test_math_operations(self):
        assert execute_logic_computation("mathFunctionNode", {"a": -5}, {"op": "abs"})["out"] == 5
        assert execute_logic_computation("mathFunctionNode", {"a": 2, "b": 8}, {"op": "pow"})["out"] == 256
        assert execute_logic_computation("mathFunctionNode", {"a": 15, "b": 4}, {"op": "mod"})["out"] == 3
        assert execute_logic_computation("mathFunctionNode", {"a": 15, "b": 0}, {"op": "mod"})["out"] == 0

    def test_comparisons(self):
        assert execute_logic_computation("compareNode", {"a": 5, "b": 5}, {"op": "=="})["out"] is True
        assert execute_logic_computation("compareNode", {"a": 5, "b": 6}, {"op": "!="})["out"] is True
        assert execute_logic_computation("compareNode", {"a": 10, "b": 5}, {"op": ">"})["out"] is True
        assert execute_logic_computation("compareNode", {"a": 5, "b": 5}, {"op": ">="})["out"] is True
        assert execute_logic_computation("compareNode", {"a": 2, "b": 8}, {"op": "<"})["out"] is True
        assert execute_logic_computation("compareNode", {"a": 8, "b": 8}, {"op": "<="})["out"] is True

    def test_clamp_map_lerp_between_round(self):
        assert execute_logic_computation("clampNode", {"value": 15, "min": 0, "max": 10})["out"] == 10
        assert execute_logic_computation("clampNode", {"value": -5, "min": 0, "max": 10})["out"] == 0
        assert execute_logic_computation("mapRangeNode", {"value": 50, "inMin": 0, "inMax": 100, "outMin": 0, "outMax": 1})["out"] == 0.5
        assert execute_logic_computation("lerpNode", {"a": 10, "b": 20, "t": 0.5})["out"] == 15
        assert execute_logic_computation("betweenNode", {"value": 5, "min": 0, "max": 10}, {"inclusive": True})["out"] is True
        assert execute_logic_computation("betweenNode", {"value": 10, "min": 0, "max": 10}, {"inclusive": False})["out"] is False
        assert execute_logic_computation("roundToNode", {"value": 3.14159}, {"decimals": 2})["out"] == 3.14


class TestDataTextAndListsExhaustive:
    def test_text_nodes(self):
        assert execute_logic_computation("stringOpNode", {"text": "hello"}, {"op": "uppercase"})["out"] == "HELLO"
        assert execute_logic_computation("stringOpNode", {"text": "WORLD"}, {"op": "lowercase"})["out"] == "world"
        assert execute_logic_computation("stringOpNode", {"text": " abc "}, {"op": "trim"})["out"] == "abc"
        assert execute_logic_computation("stringOpNode", {"text": "abc"}, {"op": "length"})["out"] == 3
        assert execute_logic_computation("replaceTextNode", {"text": "foo bar", "find": "bar", "replace": "baz"})["out"] == "foo baz"
        assert execute_logic_computation("splitTextNode", {"text": "a,b,c", "delimiter": ","}, {"mode": "delimiter"})["list"] == ["a", "b", "c"]
        assert execute_logic_computation("joinTextNode", {"list": ["a", "b"], "delimiter": "-"})["out"] == "a-b"
        assert execute_logic_computation("substringNode", {"text": "abcdef", "start": 1, "length": 3})["out"] == "bcd"
        assert execute_logic_computation("templateNode", {"a": "Alice", "b": "Bob"}, {"template": "{a} and {b}"})["out"] == "Alice and Bob"

    def test_json_and_conversions(self):
        parsed = execute_logic_computation("jsonParseNode", {"text": '{"num": 42}'}, {})
        assert parsed["valid"] is True
        assert parsed["out"] == {"num": 42}
        assert execute_logic_computation("toNumberNode", {"value": "12.34"}, {})["out"] == 12.34
        assert execute_logic_computation("toBooleanNode", {"value": "true"}, {})["out"] is True
        assert execute_logic_computation("toBooleanNode", {"value": "false"}, {})["out"] is False

    def test_list_nodes(self):
        assert execute_logic_computation("listLengthNode", {"list": [1, 2, 3]}, {})["length"] == 3
        assert execute_logic_computation("listGetNode", {"list": ["x", "y", "z"], "index": 1}, {}) == {"item": "y", "found": True}
        assert execute_logic_computation("listGetNode", {"list": ["x", "y", "z"], "index": -1}, {}) == {"item": "z", "found": True}
        assert execute_logic_computation("listStatsNode", {"list": [10, 20, 30]}, {"op": "sum"})["out"] == 60
        assert execute_logic_computation("listStatsNode", {"list": [10, 20, 30]}, {"op": "avg"})["out"] == 20
        assert execute_logic_computation("listSortNode", {"list": [3, 1, 2]}, {"numeric": True, "direction": "asc"})["out"] == [1, 2, 3]
        assert execute_logic_computation("listSliceNode", {"list": [1, 2, 3, 4], "start": 1, "end": 3}, {})["out"] == [2, 3]
        assert execute_logic_computation("listUniqueNode", {"list": ["a", "b", "a"]}, {"caseSensitive": False})["out"] == ["a", "b"]
        assert execute_logic_computation("listContainsNode", {"list": ["cat", "dog"], "value": "cat"}, {}) == {"out": True, "index": 0}


class TestOutputsNNAndDevicesExhaustive:
    def test_outputs(self):
        assert execute_logic_computation("assertNode", {"value": 10, "expected": 10}, {})["pass"] is True
        assert execute_logic_computation("assertNode", {"value": "10", "expected": 10}, {})["pass"] is True
        assert execute_logic_computation("assertNode", {"value": 10, "expected": 20}, {})["pass"] is False
        assert execute_logic_computation("gaugeNode", {"value": 75}, {"min": 0, "max": 100})["percent"] == 75

    def test_neural_network(self):
        assert execute_logic_computation("thresholdNeuron", {"value": 8, "threshold": 5}, {"mode": "above"}) == {"fired": True, "out": 8}
        assert execute_logic_computation("thresholdNeuron", {"value": 3, "threshold": 5}, {"mode": "above"}) == {"fired": False, "out": None}
        assert execute_logic_computation("maxSelectorNode", {"a": 4, "b": 12, "c": 7}, {})["out"] == 12
        assert execute_logic_computation("synapseNode", {"in": 10}, {"weight": 2, "inhibitory": False})["out"] == 20
        assert execute_logic_computation("synapseNode", {"in": 10}, {"weight": 2, "inhibitory": True})["out"] == -20

    def test_device_lab(self):
        assert execute_logic_computation("wifiScan", {}, {"networks": ["Net1", "Net2"]}) == {"networks": ["Net1", "Net2"], "count": 2}
        assert execute_logic_computation("wifiConnect", {}, {"connected": True, "ip": "192.168.1.1", "rssi": -60}) == {"connected": True, "ip": "192.168.1.1", "rssi": -60}
        assert execute_logic_computation("bleScan", {}, {"devices": ["Dev1"]}) == {"devices": ["Dev1"], "count": 1}
        assert execute_logic_computation("usbSerialSend", {}, {"sent": True})["sent"] is True
