#!/usr/bin/env python3
# H2: premature wrap-ups are set by tutor elicitation, not classifier prompt; the v3.2 tutor ("move on once core idea is expressed") raises premature wrap-ups; classifier prompt only shifts accuracy.
import numpy as np,sys,os; sys.path.insert(0,os.path.dirname(__file__)); from _c import f
STRUCTURE="mc=m0*(1+mg*g)*(1-a*c); fc=f0; acc=1-e0-fc-mc; prem=p0*(1-b*g)*(1+d*t); fail=r0*(1-q*vr)"
PREDICTS=["accuracy","fc_rate","mc_rate","premature_rate","failure_rate"]
PARAMETERS={"m0":{"bounds":[0,0.3]},"mg":{"bounds":[0,3],"init":0.8},"a":{"bounds":[0,1],"init":0.3},"f0":{"bounds":[0,0.3]},"e0":{"bounds":[0,0.3]},"p0":{"bounds":[0,1]},"b":{"bounds":[0,1],"init":0.1},"d":{"bounds":[0,2],"init":0.3},"r0":{"bounds":[0,0.5]},"q":{"bounds":[0,1],"init":0.6}}
def predict(i,p):
    v3,g,c,t,vr=f(i); mc=p["m0"]*(1+p["mg"]*g)*(1-p["a"]*c); fc=p["f0"]+0*v3
    return {"mc_rate":mc,"fc_rate":fc,"accuracy":1-p["e0"]-fc-mc,"premature_rate":p["p0"]*(1-p["b"]*g)*(1+p["d"]*t),"failure_rate":p["r0"]*(1-p["q"]*vr)}
