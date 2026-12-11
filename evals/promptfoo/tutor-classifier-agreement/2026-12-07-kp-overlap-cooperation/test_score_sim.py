#!/usr/bin/env python3
# Purpose: test score_sim.py cohort integrity, observed evidence metrics, and paired inference using fabricated sessions.
import copy
import contextlib
import hashlib
import io
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import score_sim as scorer


class SimulationScorerTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.run_dir = Path(self.temp.name)
        self.units = [
            {"id": "O", "component": "observation", "baseline_kps": [1], "text": "Observe"},
            {"id": "B", "component": "behavior", "baseline_kps": [1, 2], "text": "Act"},
            {"id": "C", "component": "behavior", "baseline_kps": [2], "text": "Alternative"},
        ]
        self.frozen: dict = {"fingerprint": "fixture-hash", "selection": {"arms": ["baseline", "candidate"], "personas": ["P"], "reps": 1},
                       "meaning_units": {"scenarios": {"Example": self.units}},
                       "scenarios": [{"title": "Example", "slug": "example"}],
                       "arms": [{"id": "baseline", "arm": {"id": "baseline"}},
                                {"id": "candidate", "arm": {"id": "candidate", "unit_mapping_changes": {"B": [1]}}}]}
        self.sessions: dict[str, dict] = {}
        self.key: dict = {"frozen_sha256": "fixture-hash", "order": [], "sessions": {}}
        for arm in ("baseline", "candidate"):
            sid = f"{arm}/example/P-rep1.json"
            session = {"frozen_sha256": "fixture-hash", "arm": arm, "scenario": "Example", "persona": "P", "repetition": 1,
                       "completed": True, "termination": {"reason": "truncation", "learner_turns": 3},
                       "learners": [{"message_id": f"L{i}", "classification": {}, "after": [{"status": "partially_covered"}, {"status": "pending"}]} for i in range(1, 4)],
                       "tutors": [{"parent_message_id": f"L{i}", "parsed": {"reason": "Now target KP1.", "decision": {"instruction": "scaffold", "guard_mode": False}}} for i in range(1, 4)]}
            self.sessions[sid] = session
            self.key["order"].append(arm)
            self.key["sessions"][arm] = {"session": sid, "arm": arm, "scenario": "Example", "persona": "P", "repetition": 1, "termination": session["termination"]}
            labels = [{"message_id": "L1", "demonstrates": [{"unit": "O", "evidence": "fabricated", "note": ""}], "contradicts": []},
                      {"message_id": "L2", "demonstrates": [{"unit": "B", "evidence": "fabricated", "note": ""}], "contradicts": []},
                      {"message_id": "L3", "demonstrates": [], "contradicts": []}]
            self.write("labels-A/" + arm + ".json", {"room_id": arm, "labels": labels})
        self.save()

    def write(self, relative: str, data: dict) -> None:
        path = self.run_dir / relative
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(data))

    def save(self) -> None:
        self.write("frozen.json", self.frozen)
        self.write("blind-key.json", self.key)
        for sid, session in self.sessions.items():
            self.write(sid, session)

    def labels(self, arm: str = "baseline") -> dict:
        return scorer.read(self.run_dir / f"labels-A/{arm}.json")

    def rows(self, targets: dict | None = None) -> list[dict]:
        gold = scorer.load_gold(self.run_dir, "A")
        return [scorer.score_session(self.run_dir / sid, self.run_dir, {"Example": self.units}, gold, targets) for sid in sorted(gold)]

    def test_nested_key_and_actual_arm_mapping(self) -> None:
        baseline, candidate = self.rows()
        self.assertEqual(baseline["learned_kps_OR"], 2)
        self.assertEqual(candidate["learned_kps_OR"], 1)
        self.assertEqual(baseline["learned_units"], candidate["learned_units"])
        self.assertEqual(scorer.agg([baseline])["unit_coverage_fraction"], 2 / 3)

    def test_missing_label_file_fails_closed(self) -> None:
        (self.run_dir / "labels-A/candidate.json").unlink()
        with self.assertRaisesRegex(ValueError, "incomplete"):
            scorer.load_gold(self.run_dir, "A")

    def test_missing_session_fails_closed(self) -> None:
        (self.run_dir / "candidate/example/P-rep1.json").unlink()
        with self.assertRaisesRegex(ValueError, "cohort incomplete"):
            scorer.load_gold(self.run_dir, "A")

    def test_missing_duplicate_or_reordered_messages_fail(self) -> None:
        original = self.labels()
        for labels in (original["labels"][:2], [original["labels"][0]] * 3, list(reversed(original["labels"]))):
            self.write("labels-A/baseline.json", {"room_id": "baseline", "labels": labels})
            with self.assertRaisesRegex(ValueError, "every learner message"):
                scorer.load_gold(self.run_dir, "A")

    def test_duplicate_label_file_fails(self) -> None:
        self.write("labels-A/duplicate.json", self.labels())
        with self.assertRaisesRegex(ValueError, "Duplicate label"):
            scorer.load_gold(self.run_dir, "A")

    def test_unknown_and_conflicting_units_fail(self) -> None:
        for unit in ("UNKNOWN", "O"):
            data = self.labels()
            data["labels"][0]["contradicts"] = [unit]
            self.write("labels-A/baseline.json", data)
            with self.assertRaises(ValueError):
                scorer.load_gold(self.run_dir, "A")

    def test_stale_or_incomplete_sessions_fail(self) -> None:
        session = self.sessions["baseline/example/P-rep1.json"]
        for key, value in (("completed", False), ("frozen_sha256", "stale")):
            changed = {**session, key: value}
            self.write("baseline/example/P-rep1.json", changed)
            with self.assertRaisesRegex(ValueError, "Incomplete or stale"):
                scorer.load_gold(self.run_dir, "A")

    def test_reason_target_never_populates_actual_question_rate(self) -> None:
        summary = scorer.agg([self.rows()[0]])
        self.assertEqual(summary["reason_target_extraction_coverage"], 1)
        self.assertEqual(summary["reason_on_target_all_question_proxy"], 0.5)
        self.assertEqual(summary["question_annotation_coverage"], 0)
        self.assertIsNone(summary["on_target_all_question_rate"])

    def test_actual_question_denominators_include_no_unit_answers(self) -> None:
        targets = {"baseline/example/P-rep1.json": {f"L{i}": {"is_question": True, "unit_ids": ["B"]} for i in range(1, 4)}}
        summary = scorer.agg([self.rows(targets)[0]])
        self.assertEqual(summary["on_target_all_question_rate"], 0.5)
        self.assertEqual(summary["on_target_content_only_rate"], 1)
        self.assertEqual(summary["question_annotation_coverage"], 1)
        self.assertEqual(summary["question_target_extraction_coverage"], 1)
        self.assertEqual(summary["question_no_reply"], 1)

    def test_off_target_actual_question_independent_of_reason(self) -> None:
        targets = {"baseline/example/P-rep1.json": {"L1": {"is_question": True, "unit_ids": ["C"]}}}
        row = self.rows(targets)[0]
        self.assertEqual(row["off_target"], 1)
        self.assertEqual(row["reason_on_target"], 1)

    def test_question_annotations_validate_provenance_and_units(self) -> None:
        data: dict = {"frozen_sha256": "fixture-hash", "sessions": {"baseline/example/P-rep1.json": [
            {"parent_message_id": "L1", "is_question": True, "unit_ids": ["B"], "source": "manual"}]}}
        self.write("question-targets.json", data)
        self.assertIn("L1", scorer.load_question_targets(self.run_dir, self.frozen)["baseline/example/P-rep1.json"])
        data["sessions"]["baseline/example/P-rep1.json"][0]["source"] = "reason"
        self.write("question-targets.json", data)
        with self.assertRaisesRegex(ValueError, "independent annotation"):
            scorer.load_question_targets(self.run_dir, self.frozen)

    def test_zero_turn_error_remains_in_cohort_with_null_accuracy(self) -> None:
        sid = "baseline/example/P-rep1.json"
        session = self.sessions[sid]
        session.update(learners=[], tutors=[], termination={"reason": "error", "phase": "simulator", "error": "fixture error", "learner_turns": 0})
        self.key["sessions"]["baseline"]["termination"] = session["termination"]
        self.write("labels-A/baseline.json", {"room_id": "baseline", "labels": []})
        self.save()
        summary = scorer.agg([self.rows()[0]])
        self.assertEqual(summary["error_sessions"], 1)
        self.assertEqual(summary["unit_coverage_fraction"], 0)
        self.assertIsNone(summary["cls_fc_rate_AND"])
        self.assertIsNone(summary["d1_per_consolidation"])

    def test_classifier_error_is_counted_not_scored(self) -> None:
        sid = "baseline/example/P-rep1.json"
        session = self.sessions[sid]
        session["termination"] = {"reason": "error", "phase": "classifier", "error": "fixture", "learner_turns": 3}
        session["learners"][-1].update(after=None, classification={"error": "fixture"})
        session["tutors"].pop()
        self.key["sessions"]["baseline"]["termination"] = session["termination"]
        self.save()
        row = self.rows()[0]
        self.assertEqual(row["classifier_failed_turns"], 1)
        self.assertEqual(row["cls_n_AND"], 4)

    def test_partial_status_and_stalling_metrics(self) -> None:
        data = self.labels()
        data["labels"][2]["demonstrates"] = [{"unit": "C"}]
        self.write("labels-A/baseline.json", data)
        row = self.rows()[0]
        self.assertEqual(row["cls_partial_mc_AND"], 1)
        self.assertEqual(row["missed_consolidation_AND"], 1)
        self.assertEqual(row["missed_consolidation_OR"], 2)
        self.assertEqual(row["unit_missed_consolidation"], 1)

    def test_contradiction_revokes_cumulative_unit(self) -> None:
        data = self.labels()
        data["labels"][2]["contradicts"] = ["O"]
        self.write("labels-A/baseline.json", data)
        row = self.rows()[0]
        self.assertEqual(row["learned_units"], 1)
        self.assertEqual(row["learned_kps_AND"], 0)

    def test_paired_bootstrap_keeps_identical_arms_identical(self) -> None:
        row = self.rows()[0]
        baseline = [{**row, "rep": i, "learner_turns": turns} for i, turns in enumerate((1, 9, 14), 1)]
        candidate = [copy.deepcopy(r) for r in reversed(baseline)]
        result = scorer.bootstrap(baseline, candidate, n=100)
        self.assertEqual(result["mean_turns"]["ci95"], [0, 0])
        self.assertIsNone(result["d1_per_consolidation"]["diff"])
        self.assertIsNone(result["d1_per_consolidation"]["ci95"])
        self.assertEqual(result["d1_per_consolidation"]["valid_resamples"], 0)
        with self.assertRaisesRegex(ValueError, "complete matched"):
            scorer.bootstrap(baseline, candidate[:-1], n=10)
        with self.assertRaisesRegex(ValueError, "Duplicate paired"):
            scorer.bootstrap(baseline, candidate + [candidate[0]], n=10)

    def test_empty_aggregate_has_null_rates(self) -> None:
        summary = scorer.agg([])
        self.assertEqual(summary["sessions"], 0)
        self.assertIsNone(summary["mean_turns"])
        self.assertIsNone(summary["unit_coverage_fraction"])

    def test_holdout_units_follow_export_split(self) -> None:
        frozen = {"meaning_units": {"scenarios": {}}, "scenarios": [{"title": "Holdout", "source": {"ai_config": {
            "prompt_config": {"detection_areas": ["Observation task: Observe\nBehavior task: Act", "Unstructured"]}}}}]}
        units = scorer.frozen_units(frozen)["Holdout"]
        self.assertEqual([(u["id"], u["text"]) for u in units], [("X1o", "Observe"), ("X1b", "Act"), ("X2o", "Unstructured"), ("X2b", "Unstructured")])

    def test_consolidation_splits_right_and_wrong_against_gold(self) -> None:
        session = self.sessions["baseline/example/P-rep1.json"]
        session["termination"] = {"reason": "consolidation", "learner_turns": 3}
        session["tutors"][-1]["parsed"]["decision"]["instruction"] = "consolidation"
        session["learners"][-1]["after"] = [{"status": "pending"}, {"status": "covered"}]
        self.key["sessions"]["baseline"]["termination"] = session["termination"]
        self.save()
        row = self.rows()[0]
        self.assertEqual(row["d1"], 1)
        self.assertEqual(row["tutor_only_right_AND"], 1)
        self.assertEqual(row["both_wrong_AND"], 1)
        self.assertEqual(row["premature_AND"], 1)
        self.assertEqual(row["both_right_OR"], 1)
        self.assertEqual(row["premature_OR"], 0)

    def test_main_writes_complete_cohort_and_null_rates(self) -> None:
        with patch("sys.argv", ["score_sim.py", str(self.run_dir)]), patch.object(scorer, "__file__", str(self.run_dir / "score_sim.py")), contextlib.redirect_stdout(io.StringIO()):
            scorer.main()
        result = scorer.read(self.run_dir / "results" / f"{self.run_dir.name}-sim-scores-A.json")
        self.assertEqual(len(result["sessions"]), 2)
        self.assertEqual(result["by_arm"]["baseline"]["sessions"], 1)
        self.assertIsNone(result["vs_baseline"]["candidate"]["on_target_all_question_rate"]["diff"])
        self.assertEqual(result["vs_baseline"]["candidate"]["mean_turns"]["valid_resamples"], 10000)
        provenance = result["labels_provenance"]
        self.assertEqual(len(provenance["files"]), 2)
        self.assertEqual(len(provenance["manifest_sha256"]), 64)
        self.assertNotIn("gold_freeze_sha256", provenance)
        changed = self.labels()
        changed["labels"][0]["note"] = "Changed evidence metadata"
        self.write("labels-A/baseline.json", changed)
        self.assertNotEqual(scorer.labels_provenance(self.run_dir, "A", self.frozen)["manifest_sha256"], provenance["manifest_sha256"])

    def freeze_gold(self) -> dict:
        files = []
        for arm in ("baseline", "candidate"):
            relative = f"labels-gold/{arm}.json"
            self.write(relative, self.labels(arm))
            files.append({"path": relative, "sha256": hashlib.sha256((self.run_dir / relative).read_bytes()).hexdigest()})
        freeze = {"frozen_sha256": self.frozen["fingerprint"], "gold_files": files}
        self.write("gold-freeze.json", freeze)
        return freeze

    def test_gold_requires_freeze_but_ab_does_not(self) -> None:
        with self.assertRaisesRegex(ValueError, "requires gold-freeze"):
            scorer.load_gold(self.run_dir, "gold")
        self.assertEqual(len(scorer.load_gold(self.run_dir, "A")), 2)
        for arm in ("baseline", "candidate"):
            self.write(f"labels-B/{arm}.json", self.labels(arm))
        self.assertEqual(len(scorer.load_gold(self.run_dir, "B")), 2)

    def test_gold_accepts_exact_manifest_and_rejects_changed_bytes(self) -> None:
        self.freeze_gold()
        self.assertEqual(len(scorer.load_gold(self.run_dir, "gold")), 2)
        provenance = scorer.labels_provenance(self.run_dir, "gold", self.frozen)
        self.assertEqual(provenance["gold_freeze_sha256"], hashlib.sha256((self.run_dir / "gold-freeze.json").read_bytes()).hexdigest())
        changed = self.labels()
        changed["labels"][0]["note"] = "Tampered metadata"
        self.write("labels-gold/baseline.json", changed)
        with self.assertRaisesRegex(ValueError, "hash mismatch"):
            scorer.load_gold(self.run_dir, "gold")

    def test_gold_rejects_missing_extra_duplicate_and_stale_manifest(self) -> None:
        original = self.freeze_gold()
        for files in (original["gold_files"][:1], original["gold_files"] + [{"path": "labels-gold/extra.json", "sha256": "unused"}], original["gold_files"] * 2):
            self.write("gold-freeze.json", {**original, "gold_files": files})
            with self.assertRaises(ValueError):
                scorer.load_gold(self.run_dir, "gold")
        self.write("gold-freeze.json", {**original, "frozen_sha256": "stale"})
        with self.assertRaisesRegex(ValueError, "fingerprint mismatch"):
            scorer.load_gold(self.run_dir, "gold")
        self.write("gold-freeze.json", original)
        self.write("labels-gold/extra.json", self.labels())
        with self.assertRaisesRegex(ValueError, "file set mismatch"):
            scorer.load_gold(self.run_dir, "gold")


if __name__ == "__main__":
    unittest.main()
