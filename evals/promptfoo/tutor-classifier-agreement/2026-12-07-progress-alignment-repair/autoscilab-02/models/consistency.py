#!/usr/bin/env python3
"""AutoSciLab prediction: explicit consistency instruction is necessary to remove false credit."""
STRUCTURE = "member_false_credit = historical_rate * (format < 2)"
PREDICTS = ["member_false_credit_rate"]
PARAMETERS: dict[str, dict[str, float]] = {}


def predict(inputs, params):
    return {"member_false_credit_rate": (inputs["format"] < 2) * (3 / 162)}
