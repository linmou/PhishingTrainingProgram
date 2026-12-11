#!/usr/bin/env python3
"""AutoSciLab hypothesis: explicit source attribution alone explains the intervention effect."""
STRUCTURE = "error = baseline + attribution_effect * attribution"
PREDICTS = ["error_rate"]
PARAMETERS = {"baseline": {"bounds": [-1.0, 2.0], "init": 0.1}, "attribution_effect": {"bounds": [-1.0, 1.0], "init": -0.04}}


def predict(inputs, params):
    return {"error_rate": params["baseline"] + params["attribution_effect"] * inputs["attribution"]}
