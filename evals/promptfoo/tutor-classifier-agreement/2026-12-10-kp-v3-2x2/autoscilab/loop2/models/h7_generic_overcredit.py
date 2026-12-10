#!/usr/bin/env python3
# H7: the v3.2 classifier leniency also credits generic all-purpose answers, so false Covered rises with the v3.2 classifier prompt and gated wrap-ups get worse.
import numpy as np,sys,os; sys.path.insert(0,os.path.dirname(__file__)); from _c import f
STRUCTURE="mc=m0*(1+mg*g)*(1-a*c); fc=f0*(1+h*c); acc=1-e0-fc-mc; prem=(1-g)*p0+g*s*fc; fail=r0*(1-q*vr)"
PREDICTS=["accuracy","fc_rate","mc_rate","premature_rate","failure_rate"]
PARAMETERS={"m0":{"bounds":[0,0.3]},"mg":{"bounds":[0,3],"init":0.8},"a":{"bounds":[0,1],"init":0.6},"f0":{"bounds":[0,0.3]},"h":{"bounds":[0,3],"init":0.8},"e0":{"bounds":[0,0.3]},"p0":{"bounds":[0,1]},"s":{"bounds":[0,20],"init":7},"r0":{"bounds":[0,0.5]},"q":{"bounds":[0,1],"init":0.6}}
def predict(i,p):
    v3,g,c,t,vr=f(i); mc=p["m0"]*(1+p["mg"]*g)*(1-p["a"]*c); fc=p["f0"]*(1+p["h"]*c)+0*v3
    return {"mc_rate":mc,"fc_rate":fc,"accuracy":1-p["e0"]-fc-mc,"premature_rate":(1-g)*p["p0"]+g*p["s"]*fc,"failure_rate":p["r0"]*(1-p["q"]*vr)+0*t}
