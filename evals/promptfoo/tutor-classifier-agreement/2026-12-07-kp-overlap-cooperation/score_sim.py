#!/usr/bin/env python3
# Purpose: validate and score complete blind-labeled simulation cohorts with matched-pair uncertainty.
import argparse
import hashlib
import json
import random
import re
from collections import defaultdict
from pathlib import Path
from typing import Any

from score import LOGICS, gold_timeline, kp_demonstrated, target_kp

OPEN = {"pending", "partially_covered", "needs_review"}


def require(condition: bool, message: str) -> None:
    if not condition:
        raise ValueError(message)


def read(path: Path) -> Any:
    return json.loads(path.read_text())


def ratio(numerator: float, denominator: float) -> float | None:
    return numerator / denominator if denominator else None


def kp_units_for(units: list[dict], arm: dict) -> dict[int, list[dict]]:
    changes = arm.get("unit_mapping_changes") or {}
    out: dict[int, list[dict]] = {}
    for unit in units:
        mapped = changes.get(unit["id"], unit["baseline_kps"])
        require(bool(mapped) and len(mapped) == len(set(mapped)), "Empty/duplicate unit mapping")
        for number in mapped:
            require(type(number) is int and number > 0, "Invalid KP mapping")
            out.setdefault(number, []).append(unit)
    return out


def frozen_units(frozen: dict) -> dict:
    """Use frozen units; mirror simulate.unitsFor for unreworded holdout templates."""
    units = dict(frozen["meaning_units"]["scenarios"])
    for scenario in frozen["scenarios"]:
        if scenario["title"] in units:
            continue
        result = []
        for index, kp in enumerate(scenario["source"]["ai_config"]["prompt_config"]["detection_areas"], 1):
            split = re.search(r"(?:Observation task|What to notice):\s*([\s\S]*?)\r?\n(?:Behavior task|Behavior):\s*([\s\S]*)$", kp)
            for component, suffix, group in (("observation", "o", 1), ("behavior", "b", 2)):
                result.append({"id": f"X{index}{suffix}", "component": component, "baseline_kps": [index],
                               "text": split.group(group) if split else kp,
                               "split_mode": "explicit_labels" if split else "unstructured_verbatim"})
        units[scenario["title"]] = result
    return units


def expected_sessions(frozen: dict) -> dict[str, tuple]:
    expected = {}
    require(frozen["selection"]["reps"] > 0, "Empty repetition selection")
    require(set(frozen["selection"]["arms"]) == {arm["id"] for arm in frozen["arms"]}, "Frozen arm selection mismatch")
    for arm in frozen["arms"]:
        require(arm["arm"]["id"] == arm["id"], "Frozen arm ID mismatch")
        for scenario in frozen["scenarios"]:
            for persona in frozen["selection"]["personas"]:
                for rep in range(1, frozen["selection"]["reps"] + 1):
                    sid = f"{arm['id']}/{scenario['slug']}/{persona}-rep{rep}.json"
                    require(sid not in expected, "Duplicate frozen cohort member")
                    expected[sid] = (arm["id"], scenario["title"], persona, rep)
    require(bool(expected), "Empty frozen cohort")
    return expected


def label_units(label: dict, field: str) -> list[str]:
    values = label[field]
    require(isinstance(values, list), "Gold unit lists must be arrays")
    ids = [value if isinstance(value, str) else value["unit"] for value in values]
    require(all(isinstance(unit, str) for unit in ids) and len(ids) == len(set(ids)), "Invalid/duplicate gold unit")
    return ids


def labels_provenance(run: Path, labeler: str, frozen: dict) -> dict:
    files = [{"path": str(file.relative_to(run)), "sha256": hashlib.sha256(file.read_bytes()).hexdigest()}
             for file in sorted((run / f"labels-{labeler}").glob("*.json"))]
    manifest_bytes = json.dumps(files, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    provenance = {"files": files, "manifest_sha256": hashlib.sha256(manifest_bytes).hexdigest(),
                  "manifest_encoding": "UTF-8 compact JSON; sorted object keys; files sorted by relative path"}
    if labeler == "gold":
        freeze_path = run / "gold-freeze.json"
        require(freeze_path.is_file(), "Gold scoring requires gold-freeze.json")
        freeze_bytes = freeze_path.read_bytes()
        freeze = json.loads(freeze_bytes)
        require(freeze["frozen_sha256"] == frozen["fingerprint"], "Gold freeze fingerprint mismatch")
        entries = freeze["gold_files"]
        require(isinstance(entries, list) and all(isinstance(entry, dict) for entry in entries), "Invalid gold manifest")
        expected = {entry["path"]: entry["sha256"] for entry in entries}
        actual = {entry["path"]: entry["sha256"] for entry in files}
        require(len(expected) == len(entries), "Duplicate gold manifest path")
        require(bool(actual) and expected.keys() == actual.keys(), "Gold manifest file set mismatch")
        require(expected == actual, "Frozen gold file hash mismatch")
        provenance["gold_freeze_sha256"] = hashlib.sha256(freeze_bytes).hexdigest()
    return provenance


def load_gold(run: Path, labeler: str) -> dict:
    frozen = read(run / "frozen.json")
    labels_provenance(run, labeler, frozen)
    expected = expected_sessions(frozen)
    key = read(run / "blind-key.json")
    require(key["frozen_sha256"] == frozen["fingerprint"], "Blind key fingerprint mismatch")
    entries = key["sessions"]
    require(len(key["order"]) == len(set(key["order"])) and set(key["order"]) == set(entries), "Invalid blind order")
    require(len(entries) == len(expected) and {v["session"] for v in entries.values()} == set(expected), "Blind key cohort mismatch")
    actual = {str(p.relative_to(run)) for p in run.glob("*/*/*-rep*.json") if ".interrupted-" not in p.name}
    require(actual == set(expected), "Session cohort incomplete or unexpected sessions present")
    units = frozen_units(frozen)
    for scenario in frozen["scenarios"]:
        scenario_units = units[scenario["title"]]
        require(bool(scenario_units) and len({unit["id"] for unit in scenario_units}) == len(scenario_units), "Empty/duplicate frozen units")
        require(all(unit["component"] in {"observation", "behavior"} for unit in scenario_units), "Unknown unit component")
    out = {}
    for file in sorted((run / f"labels-{labeler}").glob("*.json")):
        data = read(file)
        blind_id = data["room_id"]
        require(blind_id in entries, "Unknown blind label ID")
        entry = entries[blind_id]
        sid = entry["session"]
        require(sid not in out, "Duplicate label file for session")
        session = read(run / sid)
        metadata = (session["arm"], session["scenario"], session["persona"], session["repetition"])
        require(metadata == expected[sid], "Session metadata mismatch")
        require(tuple(entry[k] for k in ("arm", "scenario", "persona", "repetition")) == expected[sid], "Blind metadata mismatch")
        require(session["completed"] is True and session["frozen_sha256"] == frozen["fingerprint"], "Incomplete or stale session")
        require(session["termination"]["reason"] in {"error", "truncation", "consolidation"}, "Unknown termination")
        require(entry["termination"] == session["termination"], "Blind termination mismatch")
        ids = [lm["message_id"] for lm in session["learners"]]
        require(len(ids) == len(set(ids)), "Duplicate learner message ID")
        require(session["termination"]["learner_turns"] == len(ids), "Termination turn count mismatch")
        tutor_ids = [t["parent_message_id"] for t in session["tutors"]]
        require(tutor_ids == ids[:len(tutor_ids)], "Tutor evidence must follow learner order")
        if session["termination"]["reason"] != "error":
            require(bool(ids) and tutor_ids == ids, "Successful session lacks tutor evidence")
            require(all(t.get("parsed") and not t.get("error") for t in session["tutors"]), "Successful session has failed tutor output")
        labels = data["labels"]
        require(isinstance(labels, list) and [item["message_id"] for item in labels] == ids, "Gold must cover every learner message once in order")
        allowed = {unit["id"] for unit in units[session["scenario"]]}
        for label in labels:
            demonstrated, contradicted = set(label_units(label, "demonstrates")), set(label_units(label, "contradicts"))
            require((demonstrated | contradicted) <= allowed, "Unknown gold unit")
            require(not demonstrated & contradicted, "Gold simultaneously demonstrates and contradicts a unit")
        out[sid] = {"messages": labels}
    require(set(out) == set(expected), "Gold labels incomplete for frozen cohort (including error sessions)")
    return out


def to_gold_room(labels: list[dict]) -> dict:
    return {"messages": [{"message_id": label["message_id"], "demonstrates": label_units(label, "demonstrates"),
                          "contradicts": label_units(label, "contradicts")} for label in labels]}


def load_question_targets(run: Path, frozen: dict) -> dict:
    file = run / "question-targets.json"
    if not file.exists():
        return {}
    data = read(file)
    require(data["frozen_sha256"] == frozen["fingerprint"], "Question targets fingerprint mismatch")
    expected, units = expected_sessions(frozen), frozen_units(frozen)
    require(set(data["sessions"]) <= set(expected), "Unknown question-target session")
    out = {}
    for sid, records in data["sessions"].items():
        session = read(run / sid)
        parents = {t["parent_message_id"] for t in session["tutors"] if t.get("parsed") and not t.get("error")
                   and t["parsed"]["decision"]["instruction"] != "consolidation"
                   and t["parsed"]["decision"].get("guard_mode") is not True}
        allowed = {u["id"] for u in units[session["scenario"]]}
        selected = {}
        for record in records:
            parent = record["parent_message_id"]
            require(parent in parents and parent not in selected, "Unknown/duplicate question-target parent")
            require(record["source"] in {"manual", "blind_extractor"}, "Question target requires independent annotation")
            require(type(record["is_question"]) is bool, "Question flag must be boolean")
            ids = record["unit_ids"]
            require(isinstance(ids, list) and len(ids) == len(set(ids)) and set(ids) <= allowed, "Invalid question target units")
            require(record["is_question"] or not ids, "Non-question cannot have target units")
            selected[parent] = record
        out[sid] = selected
    return out


def score_session(path: Path, run: Path, units_by_scenario: dict, gold: dict, question_targets: dict | None = None) -> dict:
    d = read(path)
    sid = str(path.relative_to(run))
    frozen = read(run / "frozen.json")
    arm = next(a["arm"] for a in frozen["arms"] if a["id"] == d["arm"])
    units = units_by_scenario[d["scenario"]]
    kps = kp_units_for(units, arm)
    timeline = gold_timeline(to_gold_room(gold[sid]["messages"]))
    learners = d["learners"]
    last_shown = timeline[learners[-1]["message_id"]] if learners else set()
    s: dict[str, Any] = {"session": sid, "arm": d["arm"], "scenario": d["scenario"], "persona": d["persona"], "rep": d["repetition"],
         "termination": d["termination"]["reason"], "learner_turns": len(learners),
         "error_phase": d["termination"].get("phase"), "error": d["termination"].get("error"),
         "n_kps": len(kps), "n_units": len(units), "learned_units": len(last_shown),
         "all_units_demonstrated": len(last_shown) == len(units)}
    s["consolidated"] = s["termination"] == "consolidation"
    for key in ("d1", "classifier_failed_turns", "classifier_scored_turns", "tutor_failed_turns", "teaching_decisions",
                "reason_target_resolved", "reason_target_unresolved", "reason_asked", "reason_on_target", "reason_off_target", "reason_no_unit",
                "question_annotation_eligible", "question_annotation_covered", "questions", "question_target_resolved", "question_target_unresolved",
                "asked", "on_target", "off_target", "no_unit", "question_no_reply", "unit_missed_consolidation"):
        s[key] = 0
    for lg in LOGICS:
        s[f"learned_kps_{lg}"] = sum(kp_demonstrated(us, last_shown, lg) for us in kps.values())
        for key in ("cls_fc", "cls_mc", "cls_n", "cls_partial_fc", "cls_partial_mc", "cls_partial_correct", "cls_status_correct",
                    "premature", "both_right", "both_wrong", "tutor_only_right", "cls_only_right", "missed_consolidation", "redundant_reason_target"):
            s[f"{key}_{lg}"] = 0
    for lm in learners:
        if not lm.get("after") or (lm.get("classification") or {}).get("error"):
            s["classifier_failed_turns"] += 1
            require(s["termination"] == "error", "Missing classifier evidence in successful session")
            continue
        require(set(kps) == set(range(1, len(lm["after"]) + 1)), "KP mapping/status size mismatch")
        s["classifier_scored_turns"] += 1
        shown = timeline[lm["message_id"]]
        for number, item in enumerate(lm["after"], 1):
            status = item["status"]
            require(status in OPEN | {"covered"}, "Unknown classifier status")
            for lg in LOGICS:
                complete = kp_demonstrated(kps[number], shown, lg)
                partial = not complete and any(u["id"] in shown for u in kps[number])
                covered, predicted_partial = status == "covered", status == "partially_covered"
                s[f"cls_n_{lg}"] += 1
                s[f"cls_fc_{lg}"] += covered and not complete
                s[f"cls_mc_{lg}"] += complete and not covered
                s[f"cls_partial_fc_{lg}"] += predicted_partial and not partial
                s[f"cls_partial_mc_{lg}"] += partial and not predicted_partial
                s[f"cls_partial_correct_{lg}"] += predicted_partial == partial
                expected_status = "covered" if complete else "partially_covered" if partial else "pending"
                s[f"cls_status_correct_{lg}"] += status == expected_status
    messages = {m["message_id"]: m for m in gold[sid]["messages"]}
    order = [lm["message_id"] for lm in learners]
    annotations = (question_targets or {}).get(sid, {})
    seen_parents = set()
    for tutor in d["tutors"]:
        parent = tutor["parent_message_id"]
        require(parent in order and parent not in seen_parents, "Unknown/duplicate tutor parent")
        seen_parents.add(parent)
        if tutor.get("error") or not tutor.get("parsed"):
            s["tutor_failed_turns"] += 1
            continue
        parsed = tutor["parsed"]
        decision = parsed["decision"]
        shown = timeline[parent]
        if decision["instruction"] == "consolidation":
            require(s["consolidated"] and parent == order[-1], "Unexpected consolidation event")
            statuses = learners[-1]["after"]
            s["d1"] = sum(item["status"] in OPEN for item in statuses)
            for number, item in enumerate(statuses, 1):
                covered = item["status"] == "covered"
                for lg in LOGICS:
                    complete = kp_demonstrated(kps[number], shown, lg)
                    s[f"premature_{lg}"] += not complete
                    key = "both_right" if complete and covered else "tutor_only_right" if complete else "cls_only_right" if not covered else "both_wrong"
                    s[f"{key}_{lg}"] += 1
            continue
        if decision.get("guard_mode") is True:
            continue
        s["teaching_decisions"] += 1
        s["unit_missed_consolidation"] += len(shown) == len(units)
        reason_target = target_kp(parsed.get("reason", ""))
        s["reason_target_resolved" if reason_target in kps else "reason_target_unresolved"] += 1
        for lg in LOGICS:
            s[f"missed_consolidation_{lg}"] += all(kp_demonstrated(us, shown, lg) for us in kps.values())
            s[f"redundant_reason_target_{lg}"] += reason_target in kps and kp_demonstrated(kps[reason_target], shown, lg)
        index = order.index(parent)
        reply_units = set(label_units(messages[order[index + 1]], "demonstrates")) if index + 1 < len(order) else None
        if reason_target in kps and reply_units is not None:
            s["reason_asked"] += 1
            target_units = {u["id"] for u in kps[reason_target]}
            s["reason_no_unit" if not reply_units else "reason_on_target" if reply_units & target_units else "reason_off_target"] += 1
        # Reason text is a teaching-intent proxy, never evidence of the actual visible question target.
        s["question_annotation_eligible"] += 1
        annotation = annotations.get(parent)
        if annotation is None:
            continue
        s["question_annotation_covered"] += 1
        if not annotation["is_question"]:
            continue
        s["questions"] += 1
        target_units = set(annotation["unit_ids"])
        s["question_target_resolved" if target_units else "question_target_unresolved"] += 1
        if reply_units is None:
            s["question_no_reply"] += 1
        if not target_units or reply_units is None:
            continue
        s["asked"] += 1
        s["no_unit" if not reply_units else "on_target" if reply_units & target_units else "off_target"] += 1
    if s["consolidated"]:
        require(any(t["parsed"]["decision"]["instruction"] == "consolidation" for t in d["tutors"] if t.get("parsed")), "Missing consolidation evidence")
    return s


def agg(rows: list[dict]) -> dict:
    total = lambda key: sum(row[key] for row in rows)
    count, cons = len(rows), total("consolidated")
    out = {"sessions": count, "consolidated": cons, "truncated": sum(r["termination"] == "truncation" for r in rows),
           "error_sessions": sum(r["termination"] == "error" for r in rows), "mean_turns": ratio(total("learner_turns"), count),
           "mean_turns_to_consolidation": ratio(sum(r["learner_turns"] for r in rows if r["consolidated"]), cons),
           "d1_per_consolidation": ratio(total("d1"), cons),
           "unit_coverage_fraction": ratio(total("learned_units"), total("n_units")),
           "all_units_demonstrated_rate": ratio(total("all_units_demonstrated"), count),
           "unit_missed_consolidation": total("unit_missed_consolidation")}
    for key in ("classifier_failed_turns", "classifier_scored_turns", "tutor_failed_turns", "teaching_decisions",
                "reason_target_resolved", "reason_target_unresolved", "reason_asked", "reason_on_target", "reason_off_target", "reason_no_unit",
                "question_annotation_eligible", "question_annotation_covered", "questions", "question_target_resolved", "question_target_unresolved",
                "asked", "on_target", "off_target", "no_unit", "question_no_reply"):
        out[key] = total(key)
    out.update(question_annotation_coverage=ratio(total("question_annotation_covered"), total("question_annotation_eligible")),
               question_target_extraction_coverage=ratio(total("question_target_resolved"), total("questions")),
               on_target_all_question_rate=ratio(total("on_target"), total("asked")),
               on_target_content_only_rate=ratio(total("on_target"), total("on_target") + total("off_target")),
               reason_target_extraction_coverage=ratio(total("reason_target_resolved"), total("teaching_decisions")),
               reason_on_target_all_question_proxy=ratio(total("reason_on_target"), total("reason_asked")),
               reason_on_target_content_only_proxy=ratio(total("reason_on_target"), total("reason_on_target") + total("reason_off_target")))
    for lg in LOGICS:
        out[f"learned_fraction_{lg}"] = ratio(total(f"learned_kps_{lg}"), total("n_kps"))
        for key in ("premature", "both_right", "both_wrong", "tutor_only_right", "cls_only_right"):
            out[f"{key}_per_consolidation_{lg}"] = ratio(total(f"{key}_{lg}"), cons)
        out[f"cls_n_{lg}"] = total(f"cls_n_{lg}")
        for key in ("cls_fc", "cls_mc", "cls_partial_fc", "cls_partial_mc", "cls_partial_correct", "cls_status_correct"):
            out[f"{key}_rate_{lg}"] = ratio(total(f"{key}_{lg}"), total(f"cls_n_{lg}"))
        out[f"missed_consolidation_{lg}"] = total(f"missed_consolidation_{lg}")
        out[f"redundant_reason_target_rate_{lg}"] = ratio(total(f"redundant_reason_target_{lg}"), total("reason_target_resolved"))
    return out


def bootstrap(base: list[dict], cand: list[dict], n: int = 10000, seed: int = 7) -> dict:
    """Resample matched repetitions together within each scenario/persona stratum."""
    require(n > 0, "Bootstrap resamples must be positive")
    def indexed(rows: list[dict]) -> dict:
        out = {}
        for row in rows:
            key = (row["scenario"], row["persona"], row["rep"])
            require(key not in out, "Duplicate paired session")
            out[key] = row
        return out
    B, C = indexed(base), indexed(cand)
    require(bool(B) and B.keys() == C.keys(), "Bootstrap requires complete matched scenario/persona/repetition pairs")
    strata: dict[tuple, list[tuple]] = defaultdict(list)
    for key in sorted(B):
        strata[key[:2]].append(key)
    before, after = agg(base), agg(cand)
    diffs: dict[str, list[float]] = {key: [] for key in before}
    rng = random.Random(seed)
    for _ in range(n):
        picked = [rng.choice(keys) for keys in strata.values() for _ in keys]
        ab, ac = agg([B[key] for key in picked]), agg([C[key] for key in picked])
        for key in diffs:
            if ab[key] is not None and ac[key] is not None:
                diffs[key].append(ac[key] - ab[key])
    out = {}
    for key, samples in diffs.items():
        samples.sort()
        available = before[key] is not None and after[key] is not None
        out[key] = {"diff": after[key] - before[key] if available else None,
                    "ci95": [samples[int(0.025 * (len(samples) - 1))], samples[int(0.975 * (len(samples) - 1))]] if samples and available else None,
                    "valid_resamples": len(samples), "requested_resamples": n}
    return out


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("run")
    ap.add_argument("--labeler", choices=("A", "B", "gold"), default="A")
    ap.add_argument("--baseline-arm", default="baseline")
    a = ap.parse_args()
    run = Path(a.run)
    frozen = read(run / "frozen.json")
    units = frozen_units(frozen)
    provenance = labels_provenance(run, a.labeler, frozen)
    gold = load_gold(run, a.labeler)
    targets = load_question_targets(run, frozen)
    rows = [score_session(run / sid, run, units, gold, targets) for sid in sorted(gold)]
    arms = sorted({r["arm"] for r in rows})
    require(a.baseline_arm in arms, "Baseline arm absent from frozen cohort")
    out = {"run": run.name, "frozen_sha256": frozen["fingerprint"], "labeler": a.labeler, "labels_provenance": provenance,
           "definitions": {"gold_status": "covered iff KP satisfies logic; partial iff some mapped units shown but KP incomplete; pending otherwise. needs_review is not a gold semantic state.",
                           "question_rates": "Actual targets require independent annotations. All-question denominator is resolved questions with a learner reply, including no-unit replies; coverage and missing replies reported separately.",
                           "reason_proxy": "Reason KP measures stated teaching intent, not verified visible question content.",
                           "errors": "All frozen sessions retained. Observed gold contributes to unit coverage; failed classifier outputs excluded only from accuracy denominator and counted explicitly.",
                           "bootstrap": "10000 paired resamples of scenario/persona/repetition matches, stratified by scenario/persona; same pair selected for both arms."},
           "by_arm": {arm: agg([r for r in rows if r["arm"] == arm]) for arm in arms},
           "by_arm_persona": {f"{arm}|{persona}": agg([r for r in rows if r["arm"] == arm and r["persona"] == persona]) for arm in arms for persona in frozen["selection"]["personas"]},
           "by_arm_scenario": {f"{arm}|{scenario['title']}": agg([r for r in rows if r["arm"] == arm and r["scenario"] == scenario["title"]]) for arm in arms for scenario in frozen["scenarios"]},
           "vs_baseline": {arm: bootstrap([r for r in rows if r["arm"] == a.baseline_arm], [r for r in rows if r["arm"] == arm]) for arm in arms if arm != a.baseline_arm}, "sessions": rows}
    dest = Path(__file__).parent / "results" / f"{run.name}-sim-scores-{a.labeler}.json"
    require(labels_provenance(run, a.labeler, frozen) == provenance, "Label evidence changed during scoring")
    dest.parent.mkdir(exist_ok=True)
    dest.write_text(json.dumps(out, indent=2, allow_nan=False) + "\n")
    print(json.dumps({"dest": str(dest), "by_arm": out["by_arm"]}, indent=1))


if __name__ == "__main__":
    main()
