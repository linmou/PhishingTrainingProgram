# Shared input decoding for loop-2 models; any non-off wrap-up gate counts as gated, unanimity is a separate flag.
import numpy as np
def f(i):
    g=lambda k,v:(np.asarray(i[k])==v).astype(float)
    gate=1.0-g("wrapup_gate","off")
    return g("kp_version","v3"),gate,g("classifier_prompt","v32"),g("tutor_prompt","v32"),g("vote_retry","on")
def unanimous(i):
    return (np.asarray(i["wrapup_gate"])=="unanimous").astype(float)
