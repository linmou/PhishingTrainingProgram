#!/usr/bin/env python3
# Purpose: render production rooms as blind transcripts (no tutor reasons, no classifier output) for gold labeling.
import argparse
import json
from pathlib import Path

SCENARIOS = ["Location Sharing", "Movie Meetup", "Account Security"]


def scenario_of(title: str) -> str | None:
    return next((s for s in SCENARIOS if title.startswith(s)), None)


def render(room: dict, units: list[dict]) -> str:
    r = room["room"]
    lines = [f"# Room {r['id']}", "", "## Scenario post", "", r.get("description") or "", ""]
    for d in r.get("pre_populated_dialogue") or []:
        lines.append(f"- (post comment) {d.get('user_name', 'peer')}: {d.get('message', '')}")
    lines += ["", "## Meaning units", ""]
    lines += [f"- {u['id']} ({u['component']}): {u['text']}" for u in units]
    lines += ["", "## Conversation (in order)", ""]
    for m in room["messages"]:
        role = m["user_role"]
        if role == "student":
            lines.append(f"[LEARNER id={m['id']}] {m['content']}")
        elif role == "tutor":
            lines.append(f"[TUTOR] {m['content']}")
        else:
            lines.append(f"[{role.upper()}] {m['content']}")
    return "\n".join(lines) + "\n"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", default="raw/production-nov-phishing.json")
    ap.add_argument("--units", default="meaning-units.json")
    ap.add_argument("--out", default="raw/gold/transcripts")
    a = ap.parse_args()
    data = json.loads(Path(a.data).read_text())
    units = json.loads(Path(a.units).read_text())["scenarios"]
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    manifest = []
    for room in data["rooms"]:
        s = scenario_of(room["room"]["title"])
        if not s:
            continue
        learner_ids = [m["id"] for m in room["messages"] if m["user_role"] == "student"]
        (out / f"{room['room']['id']}.md").write_text(render(room, units[s]))
        manifest.append({"room_id": room["room"]["id"], "scenario": s, "learner_message_ids": learner_ids})
    (out / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
    print(f"rendered {len(manifest)} rooms, {sum(len(m['learner_message_ids']) for m in manifest)} learner messages")


if __name__ == "__main__":
    main()
