#!/usr/bin/env python3
# Purpose: decision-level paired comparison of two tutor-only runs that share one classifier trajectory (identical tutor inputs except the arm factor).
import argparse
import json
import random
from pathlib import Path

from score import gold_timeline, kp_demonstrated, kp_units, load_units, target_kp


def decisions(run: Path) -> dict:
    out = {}
    for f in run.glob("rep*/*.json"):
        d = json.loads(f.read_text())
        for dec in d["decisions"]:
            if dec.get("parsed") and not dec.get("error"):
                out[(d["room_id"], d["repetition"], dec["decision_id"])] = (d["scenario"], dec)
    return out


def classify_point(scenario, dec, arm, units, gold, logic):
    """Return (consolidated, n_open, n_premature_kp, gold_complete, redundant_target)."""
    kps = kp_units(scenario, arm, units)
    shown = gold_timeline(gold[dec["room_id"]]).get(dec["parent_message_id"], set()) if "room_id" in dec else set()
    instr = (dec["parsed"].get("decision") or {}).get("instruction")
    statuses = [i["status"] for i in dec["items"]]
    demo = [kp_demonstrated(kps[k], shown, logic) for k in range(1, len(statuses) + 1)]
    cons = instr == "consolidation"
    t = target_kp(dec["parsed"].get("reason", ""))
    return {"cons": cons, "open": sum(s != "covered" for s in statuses), "premature": cons * sum(not x for x in demo),
            "gold_complete": all(demo), "redundant": (not cons) and t is not None and t <= len(demo) and demo[t - 1],
            "cons_open_gold_incomplete": cons and not all(demo) and any(s != "covered" for s in statuses),
            "cons_gold_complete": cons and all(demo)}


def summarize(rows):
    n = len(rows)
    return {k: sum(r[k] for r in rows) for k in ("cons", "premature", "redundant", "cons_open_gold_incomplete", "cons_gold_complete")} | {"points": n}


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("base")
    ap.add_argument("cand")
    ap.add_argument("--logic", default="AND")
    a = ap.parse_args()
    units = load_units()
    gold = json.loads(Path("raw/gold/gold.json").read_text())
    arms = {r: json.loads((Path(r) / "frozen.json").read_text())["arm"] for r in (a.base, a.cand)}
    B, C = decisions(Path(a.base)), decisions(Path(a.cand))
    keys = sorted(set(B) & set(C))
    rows = []
    for k in keys:
        rb = classify_point(B[k][0], {**B[k][1], "room_id": k[0]}, arms[a.base], units, gold, a.logic)
        rc = classify_point(C[k][0], {**C[k][1], "room_id": k[0]}, arms[a.cand], units, gold, a.logic)
        rows.append((k[0], rb, rc))
    sb, sc = summarize([r[1] for r in rows]), summarize([r[2] for r in rows])
    rooms = sorted({r[0] for r in rows})
    rng, boots = random.Random(7), {m: [] for m in sb if m != "points"}
    for _ in range(10000):
        pick = [rng.choice(rooms) for _ in rooms]
        sel = [r for rm in pick for r in rows if r[0] == rm]
        for m in boots:
            boots[m].append(sum(r[2][m] for r in sel) - sum(r[1][m] for r in sel))
    ci = {m: sorted(v)[int(0.025 * len(v))::int(0.95 * len(v))][:2] for m, v in boots.items()}
    out = {"base": a.base, "cand": a.cand, "logic": a.logic, "paired_points": len(rows), "base_totals": sb, "cand_totals": sc,
           "diff": {m: sc[m] - sb[m] for m in boots}, "ci95_room_bootstrap": ci,
           "flips": {"cons_to_continue": sum(r[1]["cons"] and not r[2]["cons"] for r in rows),
                     "continue_to_cons": sum(r[2]["cons"] and not r[1]["cons"] for r in rows)}}
    dest = Path("results") / f"paired-{Path(a.cand).name}-vs-{Path(a.base).name}-{a.logic}.json"
    dest.write_text(json.dumps(out, indent=2) + "\n")
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
