#!/usr/bin/env python3
# Purpose: merge two blind gold labelers per (learner message, unit), report agreement, and build/apply adjudication.
import argparse
import json
from pathlib import Path

GOLD = Path("raw/gold")


def load(labeler: str) -> dict:
    out = {}
    for f in sorted((GOLD / f"labels-{labeler}").glob("*.json")):
        d = json.loads(f.read_text())
        for lab in d["labels"]:
            out[(d["room_id"], lab["message_id"])] = (
                {x["unit"] for x in lab.get("demonstrates", [])},
                {x if isinstance(x, str) else x["unit"] for x in lab.get("contradicts", [])},
            )
    return out


def units_by_room() -> dict:
    manifest = json.loads((GOLD / "transcripts/manifest.json").read_text())
    units = json.loads(Path("meaning-units.json").read_text())["scenarios"]
    return {m["room_id"]: (m["scenario"], m["learner_message_ids"], [u["id"] for u in units[m["scenario"]]]) for m in manifest}


def kappa(pairs: list[tuple[bool, bool]]) -> float:
    n = len(pairs)
    po = sum(a == b for a, b in pairs) / n
    pa, pb = sum(a for a, _ in pairs) / n, sum(b for _, b in pairs) / n
    pe = pa * pb + (1 - pa) * (1 - pb)
    return (po - pe) / (1 - pe) if pe < 1 else 1.0


def compare() -> None:
    a, b, rooms = load("A"), load("B"), units_by_room()
    pairs, disagreements = [], []
    for room_id, (scenario, mids, uids) in rooms.items():
        for mid in mids:
            if (room_id, mid) not in a or (room_id, mid) not in b:
                raise SystemExit(f"missing label for {room_id} {mid}")
            for u in uids:
                va, vb = u in a[(room_id, mid)][0], u in b[(room_id, mid)][0]
                pairs.append((va, vb))
                if va != vb:
                    disagreements.append({"room_id": room_id, "message_id": mid, "unit": u, "A": va, "B": vb})
            ca, cb = a[(room_id, mid)][1], b[(room_id, mid)][1]
            for u in ca ^ cb:
                disagreements.append({"room_id": room_id, "message_id": mid, "unit": u, "contradiction": True, "A": u in ca, "B": u in cb})
    (GOLD / "disagreements.json").write_text(json.dumps(disagreements, indent=2) + "\n")
    summary = {"decisions": len(pairs), "credits_A": sum(x for x, _ in pairs), "credits_B": sum(y for _, y in pairs),
               "raw_agreement": round(sum(x == y for x, y in pairs) / len(pairs), 4), "cohen_kappa": round(kappa(pairs), 4),
               "disagreements": len(disagreements)}
    print(json.dumps(summary))
    Path("results").mkdir(exist_ok=True)
    Path("results/gold-interrater.json").write_text(json.dumps(summary, indent=2) + "\n")


def finalize() -> None:
    """Agreed labels stand; disagreements take the adjudicator's ruling from raw/gold/adjudication.json."""
    a, b, rooms = load("A"), load("B"), units_by_room()
    rulings = {(r["room_id"], r["message_id"], r["unit"], bool(r.get("contradiction"))): r["ruling"]
               for r in json.loads((GOLD / "adjudication.json").read_text())}
    gold = {}
    for room_id, (scenario, mids, uids) in rooms.items():
        seq = []
        for mid in mids:
            dem, con = set(), set()
            for u in uids:
                va, vb = u in a[(room_id, mid)][0], u in b[(room_id, mid)][0]
                if (va and vb) or (va != vb and rulings[(room_id, mid, u, False)]):
                    dem.add(u)
                ca, cb = u in a[(room_id, mid)][1], u in b[(room_id, mid)][1]
                if (ca and cb) or (ca != cb and rulings[(room_id, mid, u, True)]):
                    con.add(u)
            seq.append({"message_id": mid, "demonstrates": sorted(dem), "contradicts": sorted(con)})
        gold[room_id] = {"scenario": scenario, "messages": seq}
    out = GOLD / "gold.json"
    if out.exists():
        raise SystemExit("refusing to overwrite frozen gold.json; use a logged correction")
    out.write_text(json.dumps(gold, indent=2) + "\n")
    print(f"wrote {out}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("step", choices=["compare", "finalize"])
    {"compare": compare, "finalize": finalize}[ap.parse_args().step]()
