#!/usr/bin/env python3
# M3: errors come from task design/measurement strictness shared by both models; a different classifier engine does not help, only KP design and prompt rules do.
import numpy as np, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from _common import flags
STRUCTURE = "fc=s0*(1-skp*v3)*(1-sal*al); unsup=(1-g)*(u0+c*fc)+g*c*fc; open=(1-g)*(o0+oal*al)*(1+okp*v3); fail=p0*(1+pal*al)*(1-r*q)"
PREDICTS = ["fc_rate", "unsupported_per_wrap", "open_per_wrap", "failure_rate"]
PARAMETERS = {
    "s0": {"bounds": [0.0, 1.0]}, "skp": {"bounds": [-1.0, 1.0], "init": 0.0}, "sal": {"bounds": [-1.0, 1.0], "init": 0.0},
    "u0": {"bounds": [0.0, 6.0]}, "c": {"bounds": [0.0, 20.0], "init": 1.0},
    "o0": {"bounds": [0.0, 4.0]}, "oal": {"bounds": [-2.0, 4.0], "init": 0.0}, "okp": {"bounds": [-1.0, 2.0], "init": 0.0},
    "p0": {"bounds": [0.0, 1.0]}, "pal": {"bounds": [-1.0, 4.0], "init": 0.0}, "r": {"bounds": [0.0, 1.0], "init": 0.5},
}
def predict(inputs, p):
    v3, al, hy, g, q = flags(inputs)
    fc = p["s0"] * (1 - p["skp"] * v3) * (1 - p["sal"] * al) + 0 * hy
    return {"fc_rate": fc,
            "unsupported_per_wrap": (1 - g) * (p["u0"] + p["c"] * fc) + g * p["c"] * fc,
            "open_per_wrap": (1 - g) * (p["o0"] + p["oal"] * al) * (1 + p["okp"] * v3),
            "failure_rate": p["p0"] * (1 + p["pal"] * al) * (1 - p["r"] * q)}
