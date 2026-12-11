#!/usr/bin/env python3
"""AutoSciLab hypothesis: explicit task sufficiency alone explains the intervention effect."""
STRUCTURE = "error = baseline + requirements_effect * requirements"
PREDICTS = ["error_rate"]
PARAMETERS = {"baseline": {"bounds": [-1.0, 2.0], "init": 0.1}, "requirements_effect": {"bounds": [-1.0, 1.0], "init": -0.04}}


def predict(inputs, params):
    return {"error_rate": params["baseline"] + params["requirements_effect"] * inputs["requirements"]}
