#!/usr/bin/env python3
"""AutoSciLab hypothesis: interventions do not systematically change batch error rate."""
STRUCTURE = "error = baseline"
PREDICTS = ["error_rate"]
PARAMETERS = {"baseline": {"bounds": [-1.0, 2.0], "init": 0.1}}


def predict(inputs, params):
    return {"error_rate": inputs["attribution"] * 0 + params["baseline"]}
