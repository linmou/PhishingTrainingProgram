#!/usr/bin/env python3
# Purpose: derive a KP-variant arm from arms/baseline.json by applying explicit, reviewable clause edits; fails if an edit does not match exactly once.
import argparse
import json
from pathlib import Path

# Each edit: (scenario, KP index 0-based, old substring, new substring). Only duplicated clauses are moved or removed.
DEOVERLAP_V1 = {
    "id": "deoverlap-v1",
    "unit_mapping_changes": {"L3b2": [3], "M3b2": [4], "A5b": [5]},
    "edits": [
        # Location: the trusted-audience idea lives only in KP3 (who receives it); KP4 keeps only general wording.
        ("Location Sharing", 2, "Share invitations only with trusted friends through private messages or group chats.",
         "Share invitations only with trusted friends, through private messages, group chats, or privacy settings."),
        ("Location Sharing", 3, " Check your privacy settings so only people you trust can see your posts.", ""),
        # Movie: the private-channel idea lives only in KP4 (who can see); KP3 keeps only the exact-time detail.
        ("Movie Meetup", 2, " If you need to make plans with friends, use a private message or group chat.", ""),
        ("Movie Meetup", 3, "Check your privacy settings. Share plans only with people you trust, and avoid",
         "Share plans only with people you trust, through a private message, group chat, or privacy settings, and avoid"),
        # Account: 'open the real app yourself' is KP5's action; KP4 keeps the link decision.
        ("Account Security", 3, " Open the real app or type its official website address yourself.", ""),
    ],
}


def apply(baseline: dict, variant: dict) -> dict:
    arm = json.loads(json.dumps(baseline))
    arm["id"] = variant["id"]
    for scenario, idx, old, new in variant["edits"]:
        text = arm["kps"][scenario][idx]
        if text.count(old) != 1:
            raise SystemExit(f"edit does not match exactly once: {scenario} KP{idx + 1}: {old!r}")
        arm["kps"][scenario][idx] = text.replace(old, new)
    arm["unit_mapping_changes"] = variant["unit_mapping_changes"]
    return arm


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--baseline", default="arms/baseline.json")
    ap.add_argument("--out", default="arms/deoverlap-v1.json")
    a = ap.parse_args()
    out = Path(a.out)
    if out.exists():
        raise SystemExit(f"refusing to overwrite {out}")
    arm = apply(json.loads(Path(a.baseline).read_text()), DEOVERLAP_V1)
    out.write_text(json.dumps(arm, indent=2, ensure_ascii=False) + "\n")
    print(f"wrote {out}")


if __name__ == "__main__":
    main()
