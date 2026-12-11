#!/usr/bin/env python3
"""AutoSciLab hypothesis: both evidence checks must be present for a systematic effect."""
STRUCTURE = "error = baseline + joint_effect * attribution * requirements"
PREDICTS = ["error_rate"]
PARAMETERS = {"baseline": {"bounds": [-1.0, 2.0], "init": 0.1}, "joint_effect": {"bounds": [-1.0, 1.0], "init": -0.04}}


def predict(inputs, params):
    return {"error_rate": params["baseline"] + params["joint_effect"] * inputs["attribution"] * inputs["requirements"]}
