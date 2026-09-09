"""Illustrations comparing hand-written alternative expressions.
These do not mutate production code and are not mutation-score evidence.
"""


def test_mutation_and_gate_mutated_to_or():
    mutant_result = bool(True or False)  # mutant logic
    expected = bool(True and False)      # standard logic
    assert mutant_result != expected     # Mutant killed!


def test_mutation_or_gate_mutated_to_and():
    mutant_result = bool(True and False) # mutant logic
    expected = bool(True or False)       # standard logic
    assert mutant_result != expected     # Mutant killed!


def test_mutation_not_gate_mutated_to_identity():
    mutant_result = True                 # mutant logic (!True -> True)
    expected = not True                  # standard logic
    assert mutant_result != expected     # Mutant killed!


def test_mutation_xor_gate_mutated_to_xnor():
    mutant_result = True == True         # mutant logic
    expected = True != True              # standard logic
    assert mutant_result != expected     # Mutant killed!


def test_mutation_compare_greater_boundary():
    mutant_result = 5 >= 5               # mutant logic (> swapped to >=)
    expected = 5 > 5                     # standard logic
    assert mutant_result != expected     # Mutant killed!


def test_mutation_clamp_upper_bound():
    mutant_result = max(15, 10)          # mutant logic (returns 15 instead of 10)
    expected = min(15, 10)               # standard logic
    assert mutant_result != expected     # Mutant killed!


def test_mutation_string_uppercase():
    mutant_result = "hello".lower()      # mutant logic
    expected = "hello".upper()           # standard logic
    assert mutant_result != expected     # Mutant killed!


def test_mutation_list_stats_sum():
    mutant_result = len([2, 4, 6, 8])    # mutant logic (count instead of sum)
    expected = sum([2, 4, 6, 8])         # standard logic
    assert mutant_result != expected     # Mutant killed!


def test_mutation_synapse_inhibitory():
    mutant_result = abs(20)              # mutant logic (positive instead of negative)
    expected = -abs(20)                  # standard logic
    assert mutant_result != expected     # Mutant killed!
