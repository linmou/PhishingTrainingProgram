# Shared input decoding for loop-2 models.
import numpy as np
def f(i):
    g=lambda k,v:(np.asarray(i[k])==v).astype(float)
    return g("kp_version","v3"),g("wrapup_gate","on"),g("classifier_prompt","v32"),g("tutor_prompt","v32"),g("vote_retry","on")
