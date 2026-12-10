#!/usr/bin/env python3
# M4: with the gate on, the tutor inherits classifier over-credit (unsupported KPs scale with fc); without it the tutor wraps up on its own lenient schedule. Hybrid cuts fc; quorum does not change failures.
import numpy as np, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from _common import flags
STRUCTURE = "fc=f0*(1-akp*v3-aal*al)*(1-h*hy); unsup=(1-g)*(u0+ukp*v3)+g*k*fc; open=(1-g)*(o0+oal*al+ohy*hy); fail=p0*(1+pal*al+phy*hy)"
PREDICTS = ["fc_rate", "unsupported_per_wrap", "open_per_wrap", "failure_rate"]
PARAMETERS = {
    "f0": {"bounds": [0.0, 1.0]}, "akp": {"bounds": [-1.0, 1.0], "init": 0.0}, "aal": {"bounds": [-1.0, 1.0], "init": 0.0},
    "h": {"bounds": [0.0, 1.0], "init": 0.5}, "u0": {"bounds": [0.0, 6.0]}, "ukp": {"bounds": [-3.0, 3.0], "init": 0.0},
    "k": {"bounds": [0.0, 40.0], "init": 10.0}, "o0": {"bounds": [0.0, 4.0]}, "oal": {"bounds": [-2.0, 4.0], "init": 0.0},
    "ohy": {"bounds": [-2.0, 4.0], "init": 0.0}, "p0": {"bounds": [0.0, 1.0]}, "pal": {"bounds": [-1.0, 4.0], "init": 0.0},
    "phy": {"bounds": [-1.0, 6.0], "init": 0.0},
}
def predict(inputs, p):
    v3, al, hy, g, q = flags(inputs)
    fc = p["f0"] * (1 - p["akp"] * v3 - p["aal"] * al) * (1 - p["h"] * hy)
    return {"fc_rate": fc,
            "unsupported_per_wrap": (1 - g) * (p["u0"] + p["ukp"] * v3) + g * p["k"] * fc,
            "open_per_wrap": (1 - g) * (p["o0"] + p["oal"] * al + p["ohy"] * hy),
            "failure_rate": p["p0"] * (1 + p["pal"] * al + p["phy"] * hy) + 0 * q}
