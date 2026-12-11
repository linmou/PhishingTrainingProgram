#!/usr/bin/env python3
# M1: tutor wrap-up is progress-blind and independent of the classifier; classifier leniency is a separate fixable component.
import numpy as np, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from _common import flags
STRUCTURE = "fc=f0*(1-akp*v3-aal*al)*(1-h*hy); unsup=u0*(1-eg*g); open=(o0+okp*v3+oal*al)*(1-g); fail=p0*(1+pal*al)*(1-r*q)"
PREDICTS = ["fc_rate", "unsupported_per_wrap", "open_per_wrap", "failure_rate"]
PARAMETERS = {
    "f0": {"bounds": [0.0, 1.0]}, "akp": {"bounds": [-1.0, 1.0], "init": 0.0}, "aal": {"bounds": [-1.0, 1.0], "init": 0.0},
    "h": {"bounds": [0.0, 1.0], "init": 0.3},
    "u0": {"bounds": [0.0, 6.0]}, "eg": {"bounds": [0.0, 1.0], "init": 0.5},
    "o0": {"bounds": [0.0, 4.0]}, "okp": {"bounds": [-2.0, 2.0], "init": 0.0}, "oal": {"bounds": [-2.0, 2.0], "init": 0.0},
    "p0": {"bounds": [0.0, 1.0]}, "pal": {"bounds": [-1.0, 4.0], "init": 0.0}, "r": {"bounds": [0.0, 1.0], "init": 0.5},
}
def predict(inputs, p):
    v3, al, hy, g, q = flags(inputs)
    return {"fc_rate": p["f0"] * (1 - p["akp"] * v3 - p["aal"] * al) * (1 - p["h"] * hy),
            "unsupported_per_wrap": p["u0"] * (1 - p["eg"] * g) + 0 * v3,
            "open_per_wrap": (p["o0"] + p["okp"] * v3 + p["oal"] * al) * (1 - g),
            "failure_rate": p["p0"] * (1 + p["pal"] * al) * (1 - p["r"] * q)}
