#!/usr/bin/env python3
# Purpose: reuse unchanged Layer B score_sim.py on gold projected to original units as historical AND/OR sensitivity only.
import argparse
import hashlib
import importlib.util
import json
import sys
from pathlib import Path
from typing import Any

LEGACY = Path(__file__).resolve().parent.parent / "2026-12-07-kp-overlap-cooperation"
sys.dont_write_bytecode = True
sys.path.insert(0, str(LEGACY))
SPEC = importlib.util.spec_from_file_location("legacy_score_sim", LEGACY / "score_sim.py")
if SPEC is None or SPEC.loader is None:
    raise RuntimeError("Cannot load existing Layer B scorer")
SCORER = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(SCORER)


def digest(file: Path) -> str:
    return hashlib.sha256(file.read_bytes()).hexdigest()


def read(file: Path) -> Any:
    return json.loads(file.read_text())


def require(ok: bool, message: str) -> None:
    if not ok:
        raise ValueError(message)


def measure(run: Path, primary_file: Path) -> dict[str, Any]:
    primary = read(primary_file)
    frozen, key, freeze = (read(run / name) for name in ("frozen.json", "blind-key.json", "gold-freeze.json"))
    fingerprint = frozen["fingerprint"]
    require(primary["schema"] == "kp-v3-scores/1", "Primary score schema mismatch")
    require(primary["frozen_sha256"] == key["frozen_sha256"] == freeze["frozen_sha256"] == fingerprint, "Frozen provenance mismatch")
    require(primary["gold_freeze_sha256"] == digest(run / "gold-freeze.json"), "Primary gold changed")
    require(primary["scoring_source_sha256"] == digest(Path(__file__).with_name("score.cjs")), "Primary scorer changed")
    require(freeze["evidence_rules_sha256"] == key["evidence_rules_sha256"] == digest(run / "blind/gold-labeling-guide-v3.txt"), "Evidence rules changed")
    expected = SCORER.expected_sessions(frozen)
    require({row["session"] for row in primary["sessions"]} == set(expected) and len(primary["sessions"]) == len(expected), "Primary cohort mismatch")
    require({entry["session"] for entry in key["sessions"].values()} == set(expected) and len(key["sessions"]) == len(expected), "Blind cohort mismatch")
    manifest = {entry["path"]: entry["sha256"] for entry in freeze["gold_files"]}
    require(len(manifest) == len(expected), "Gold cohort mismatch")
    for relative, expected_hash in manifest.items():
        require(digest(run / relative) == expected_hash, "Frozen gold changed")
    # Historical baseline_kps are deliberately retained; they do not define either experimental inventory.
    units = read(LEGACY / "meaning-units.json")["scenarios"]
    require(all(not arm["arm"].get("unit_mapping_changes") for arm in frozen["arms"]), "Historical bridge requires unmodified baseline unit mappings")
    gold: dict[str, Any] = {}
    for blind_id, entry in key["sessions"].items():
        sid = entry["session"]
        require(digest(run / sid) == entry["session_sha256"], "Labeled session changed")
        session = read(run / sid)
        require(session["completed"] is True and session["frozen_sha256"] == fingerprint, "Incomplete/stale session")
        require(session["scenario"] in units, "No original Layer B unit inventory for scenario")
        allowed = {unit["id"] for unit in units[session["scenario"]]}
        relative = f"labels-gold/{blind_id}.json"
        require(relative in manifest, "Missing frozen label")
        labels = read(run / relative)
        require(labels["room_id"] == blind_id, "Label identity mismatch")
        require([label["message_id"] for label in labels["labels"]] == [learner["message_id"] for learner in session["learners"]], "Learner label inventory mismatch")
        gold[sid] = {"messages": [{**label, **{field: [value for value in label[field]
            if (value if isinstance(value, str) else value["unit"]) in allowed]
            for field in ("demonstrates", "contradicts")}} for label in labels["labels"]]}
    rows = [SCORER.score_session(run / sid, run, units, gold) for sid in sorted(gold)]
    return {"schema": "kp-v3-legacy-sensitivity/1", "frozen_sha256": fingerprint,
        "interpretation": "Historical sensitivity only: original 31 Layer B unit IDs and baseline KP mappings, using unchanged AND/OR formulas. Not actual v2/v3 KP correctness. New units are projected out. Failed sessions stay in session denominators; historical classifier accuracy excludes failed classifier turns, unlike primary scores.",
        "primary_scores": {"path": str(primary_file.resolve()), "sha256": digest(primary_file)},
        "gold_freeze_sha256": primary["gold_freeze_sha256"],
        "source_hashes": {str(file): digest(file) for file in (Path(__file__), LEGACY / "score_sim.py", LEGACY / "score.py", LEGACY / "meaning-units.json")},
        "projected_unit_count": sum(len(values) for values in units.values()),
        "by_arm": {arm["id"]: SCORER.agg([row for row in rows if row["arm"] == arm["id"]]) for arm in frozen["arms"]},
        "sessions": rows}


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("run", type=Path)
    parser.add_argument("primary_scores", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    result = measure(args.run.resolve(), args.primary_scores.resolve())
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(result, indent=2, allow_nan=False) + "\n")
    print(json.dumps({"output": str(args.output), "sessions": len(result["sessions"]), "projected_unit_count": result["projected_unit_count"]}))


if __name__ == "__main__":
    main()
