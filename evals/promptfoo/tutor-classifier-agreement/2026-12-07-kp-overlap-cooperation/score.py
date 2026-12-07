#!/usr/bin/env python3
# Purpose: score a replay run against frozen gold meaning-unit labels (unit-level accuracy, consolidation disputes, agreement split) and compare arms with paired room bootstrap.
import argparse
import json
import random
import re
from pathlib import Path

LOGICS = ("AND", "OR")
OPEN = {"pending", "partially_covered", "needs_review"}


def load_units() -> dict:
    return json.loads(Path("meaning-units.json").read_text())["scenarios"]


def kp_units(scenario: str, arm: dict, units: dict) -> dict[int, list[dict]]:
    """KP number -> units mapped to it under this arm (baseline_kps, then the arm's mapping changes)."""
    changes = arm.get("unit_mapping_changes") or {}
    out: dict[int, list[dict]] = {}
    for u in units[scenario]:
        for k in changes.get(u["id"], u["baseline_kps"]):
            out.setdefault(k, []).append(u)
    return out


def kp_demonstrated(kp: list[dict], shown: set[str], logic: str) -> bool:
    obs = [u for u in kp if u["component"] == "observation"]
    beh = [u for u in kp if u["component"] == "behavior"]
    if logic == "AND":
        return all(u["id"] in shown for u in kp)
    # OR: every observation idea, and at least one safe behavior.
    return all(u["id"] in shown for u in obs) and (not beh or any(u["id"] in shown for u in beh))


def gold_timeline(gold_room: dict) -> dict[str, set[str]]:
    """message_id -> units demonstrated up to and including it (a contradiction removes a unit until re-demonstrated)."""
    shown: set[str] = set()
    out = {}
    for m in gold_room["messages"]:
        shown = (shown - set(m["contradicts"])) | set(m["demonstrates"])
        out[m["message_id"]] = set(shown)
    return out


TARGET_RE = re.compile(r"\b(?:KP|Knowledge Point|point)\s*#?\s*(\d)", re.I)


ACTION_RE = re.compile(r"\b(next|now|move|moving|scaffold|focus|turn to|ask|prompt|target|select|work on|address)\w*", re.I)


def target_kp(reason: str) -> int | None:
    """Rule-based target: the KP number(s) in sentences that announce the next teaching act; None when absent or ambiguous."""
    if not reason:
        return None
    # The last sentence that announces an action and names exactly one KP decides.
    for sentence in reversed(re.split(r"(?<=[.;!?])\s+", reason)):
        found = {int(n) for n in TARGET_RE.findall(sentence)}
        if ACTION_RE.search(sentence) and len(found) == 1:
            return found.pop()
    nums = {int(n) for n in TARGET_RE.findall(reason)}
    return nums.pop() if len(nums) == 1 else None


def score_room(rep_file: Path, arm: dict, units: dict, gold: dict) -> dict:
    d = json.loads(rep_file.read_text())
    scenario, room = d["scenario"], d["room_id"]
    kps = kp_units(scenario, arm, units)
    timeline = gold_timeline(gold[room])
    s = {f"{k}_{lg}": 0 for lg in LOGICS for k in (
        "cls_fc", "cls_mc", "cls_n", "con_both_right", "con_both_wrong", "con_tutor_only_right", "con_cls_only_right",
        "premature_kp", "missed_consolidation", "redundant_target", "targets")}
    s.update(room_id=room, scenario=scenario, rep=d["repetition"], consolidations=0, d1_kp=0, decisions=0, errors=0,
             target_unresolved=0, target_resolved=0)
    # Classifier: status after each learner message vs cumulative gold.
    for lm in d["learners"]:
        if lm["message_id"] not in timeline or lm.get("classification", {}).get("skipped"):
            continue
        shown = timeline[lm["message_id"]]
        for k, item in enumerate(lm["after"], start=1):
            for lg in LOGICS:
                g = kp_demonstrated(kps[k], shown, lg)
                c = item["status"] == "covered"
                s[f"cls_n_{lg}"] += 1
                s[f"cls_fc_{lg}"] += c and not g
                s[f"cls_mc_{lg}"] += g and not c
    # Tutor decisions.
    for dec in d["decisions"]:
        if dec.get("error") or not dec.get("parsed"):
            s["errors"] += 1
            continue
        s["decisions"] += 1
        shown = timeline.get(dec["parent_message_id"], set())
        instr = (dec["parsed"].get("decision") or {}).get("instruction")
        statuses = [i["status"] for i in dec["items"]]
        if instr == "consolidation":
            s["consolidations"] += 1
            s["d1_kp"] += sum(st in OPEN for st in statuses)
            for k, st in enumerate(statuses, start=1):
                c = st == "covered"
                for lg in LOGICS:
                    g = kp_demonstrated(kps[k], shown, lg)
                    s[f"premature_kp_{lg}"] += not g
                    key = ("con_both_right" if g and c else "con_tutor_only_right" if g else
                           "con_cls_only_right" if not c else "con_both_wrong")
                    s[f"{key}_{lg}"] += 1
        elif (dec["parsed"].get("decision") or {}).get("guard_mode") is not True:
            t = target_kp(dec["parsed"].get("reason", ""))
            s["target_resolved" if t in kps else "target_unresolved"] += 1
            for lg in LOGICS:
                if all(kp_demonstrated(kps[k], shown, lg) for k in kps):
                    s[f"missed_consolidation_{lg}"] += 1
                if t in kps:
                    s[f"targets_{lg}"] += 1
                    s[f"redundant_target_{lg}"] += kp_demonstrated(kps[t], shown, lg)
    return s


def score_run(run: Path) -> list[dict]:
    frozen = json.loads((run / "frozen.json").read_text())
    arm, units = frozen["arm"], load_units()
    gold = json.loads(Path("raw/gold/gold.json").read_text())
    return [score_room(f, arm, units, gold) for f in sorted(run.glob("rep*/*.json")) if f.parent.name.startswith("rep")]


def totals(rows: list[dict]) -> dict:
    keys = [k for k in rows[0] if isinstance(rows[0][k], int) and k != "rep"]
    t = {k: sum(r[k] for r in rows) for k in keys}
    t["d1_per_consolidation"] = round(t["d1_kp"] / t["consolidations"], 4) if t["consolidations"] else None
    for lg in LOGICS:
        t[f"cls_fc_rate_{lg}"] = round(t[f"cls_fc_{lg}"] / t[f"cls_n_{lg}"], 4)
        t[f"cls_mc_rate_{lg}"] = round(t[f"cls_mc_{lg}"] / t[f"cls_n_{lg}"], 4)
    return t


def bootstrap(a_rows: list[dict], b_rows: list[dict], metric, n: int = 10000, seed: int = 7) -> dict:
    """Paired room bootstrap of metric(b) - metric(a); metric maps a totals dict to a number."""
    rooms = sorted({r["room_id"] for r in a_rows} & {r["room_id"] for r in b_rows})
    by = lambda rows: {rm: [r for r in rows if r["room_id"] == rm] for rm in rooms}
    A, B = by(a_rows), by(b_rows)
    point = metric(totals(b_rows)) - metric(totals(a_rows))
    rng, diffs = random.Random(seed), []
    for _ in range(n):
        pick = [rng.choice(rooms) for _ in rooms]
        ta, tb = totals([r for rm in pick for r in A[rm]]), totals([r for rm in pick for r in B[rm]])
        try:
            diffs.append(metric(tb) - metric(ta))
        except (TypeError, ZeroDivisionError):
            continue
    diffs.sort()
    return {"diff": round(point, 4), "ci95": [round(diffs[int(0.025 * len(diffs))], 4), round(diffs[int(0.975 * len(diffs)) - 1], 4)], "resamples": len(diffs)}


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("run")
    ap.add_argument("--against", help="baseline run dir for paired comparison")
    a = ap.parse_args()
    run = Path(a.run)
    rows = score_run(run)
    out = {"run": run.name, "gold": "raw/gold/gold.json", "totals": totals(rows),
           "by_room": rows}
    if a.against:
        base = score_run(Path(a.against))
        rate = lambda k: (lambda t: t[k] / max(t["consolidations"], 1))
        metrics = {"d1_per_consolidation": rate("d1_kp")}
        for lg in LOGICS:
            metrics[f"premature_per_consolidation_{lg}"] = rate(f"premature_kp_{lg}")
            metrics[f"both_right_per_consolidation_{lg}"] = rate(f"con_both_right_{lg}")
            metrics[f"both_wrong_per_consolidation_{lg}"] = rate(f"con_both_wrong_{lg}")
            metrics[f"cls_fc_rate_{lg}"] = lambda t, lg=lg: t[f"cls_fc_{lg}"] / t[f"cls_n_{lg}"]
            metrics[f"cls_mc_rate_{lg}"] = lambda t, lg=lg: t[f"cls_mc_{lg}"] / t[f"cls_n_{lg}"]
            metrics[f"missed_consolidation_{lg}"] = lambda t, lg=lg: t[f"missed_consolidation_{lg}"]
            metrics[f"redundant_target_rate_{lg}"] = lambda t, lg=lg: t[f"redundant_target_{lg}"] / max(t[f"targets_{lg}"], 1)
        metrics["consolidations"] = lambda t: t["consolidations"]
        out["against"] = Path(a.against).name
        out["paired_bootstrap"] = {k: bootstrap(base, rows, f) for k, f in metrics.items()}
    Path("results").mkdir(exist_ok=True)
    dest = Path("results") / (run.name + ("-vs-" + Path(a.against).name if a.against else "") + "-scores.json")
    dest.write_text(json.dumps(out, indent=2) + "\n")
    print(json.dumps({"dest": str(dest), "totals": out["totals"], **({"paired": out["paired_bootstrap"]} if a.against else {})}, indent=1))


if __name__ == "__main__":
    main()
