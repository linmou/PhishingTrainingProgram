# Shared input decoding for the round models.
import numpy as np
def flags(inputs):
    f = lambda k, v: (np.asarray(inputs[k]) == v).astype(float)
    return f("kp_version", "v3"), f("prompt_alignment", "aligned"), f("classifier_mode", "hybrid"), f("wrapup_gate", "on"), f("quorum", "repair")
