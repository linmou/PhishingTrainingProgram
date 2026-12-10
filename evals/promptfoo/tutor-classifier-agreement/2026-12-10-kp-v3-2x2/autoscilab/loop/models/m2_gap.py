#!/usr/bin/env python3
# M2: the tutor applies a fixed lenient standard; conflict is the gap between tutor leniency and classifier strictness. Gating makes the tutor inherit classifier errors.
import numpy as np, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from _common import flags
STRUCTURE = "fc=f0*(1-akp*v3-aal*al)*(1-h*hy); unsup=(1-g)*u0+g*k*fc; open=(1-g)*c*(lt-fc); fail=p0*(1+pal*al)*(1-r*q)"
PREDICTS = ["fc_rate", "unsupported_per_wrap", "open_per_wrap", "failure_rate"]
PARAMETERS = {
    "f0": {"bounds": [0.0, 1.0]}, "akp": {"bounds": [-1.0, 1.0], "init": 0.0}, "aal": {"bounds": [-1.0, 1.0], "init": 0.0},
    "h": {"bounds": [0.0, 1.0], "init": 0.3}, "u0": {"bounds": [0.0, 6.0]}, "k": {"bounds": [0.0, 20.0], "init": 5.0},
    "c": {"bounds": [0.0, 40.0], "init": 5.0}, "lt": {"bounds": [0.0, 1.0], "init": 0.5},
    "p0": {"bounds": [0.0, 1.0]}, "pal": {"bounds": [-1.0, 4.0], "init": 0.0}, "r": {"bounds": [0.0, 1.0], "init": 0.5},
}
def predict(inputs, p):
    v3, al, hy, g, q = flags(inputs)
    fc = p["f0"] * (1 - p["akp"] * v3 - p["aal"] * al) * (1 - p["h"] * hy)
    return {"fc_rate": fc,
            "unsupported_per_wrap": (1 - g) * p["u0"] + g * p["k"] * fc,
            "open_per_wrap": (1 - g) * p["c"] * np.maximum(p["lt"] - fc, 0.0),
            "failure_rate": p["p0"] * (1 + p["pal"] * al) * (1 - p["r"] * q)}
