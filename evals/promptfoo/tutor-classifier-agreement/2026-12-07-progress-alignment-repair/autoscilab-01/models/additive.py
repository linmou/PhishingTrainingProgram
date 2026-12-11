#!/usr/bin/env python3
"""AutoSciLab hypothesis: the two intervention packages contribute independent additive effects."""
STRUCTURE = "error = baseline + attribution_effect * attribution + requirements_effect * requirements"
PREDICTS = ["error_rate"]
PARAMETERS = {"baseline": {"bounds": [-1.0, 2.0], "init": 0.1}, "attribution_effect": {"bounds": [-1.0, 1.0], "init": -0.02}, "requirements_effect": {"bounds": [-1.0, 1.0], "init": -0.02}}


def predict(inputs, params):
    return {"error_rate": params["baseline"] + params["attribution_effect"] * inputs["attribution"] + params["requirements_effect"] * inputs["requirements"]}
