#!/usr/bin/env python3
"""AutoSciLab prediction: learner-label framing does not change false credit."""
STRUCTURE = "false_credit = historical_rate"
PREDICTS = ["member_false_credit_rate"]
PARAMETERS: dict[str, dict[str, float]] = {}


def predict(inputs, params):
    return {"member_false_credit_rate": inputs["explicit_labels"] * 0 + 3 / 162}
