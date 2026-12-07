#!/usr/bin/env python3
# Purpose: build a local, blind owner-calibration page (learner data; written under raw/) for the disputed-target rooms.
import html
import json
from pathlib import Path

# Rooms holding the 15 disputed targets in development scope (report 2026-12-06, per-target summary).
ROOMS = {
    "0a7b3eec": "Account KP4", "d4abc70e": "Account KP4", "9e7dbbea": "Account KP4, KP5",
    "b612508b": "Account KP1, KP2, KP3, KP4", "2df44cad": "Movie KP1", "6fad4176": "Movie KP1, KP2",
    "78d48014": "Location KP4", "19e4fd08": "Location (3 targets, older KP wording)",
}
SCENARIOS = ["Location Sharing", "Movie Meetup", "Account Security"]

PAGE = """<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Gold Calibration</title><style>
:root{--bg:#f7f7f5;--panel:#fff;--text:#1d1d1b;--muted:#6b6b66;--line:#e3e2dc;--learner:#eef3fd;--accent:#2f6fdf}
@media (prefers-color-scheme:dark){:root{--bg:#171716;--panel:#212120;--text:#ecebe6;--muted:#9c9b95;--line:#34332f;--learner:#1d2738;--accent:#7aa5f0}}
body{margin:0;background:var(--bg);color:var(--text);font:14px/1.5 -apple-system,Segoe UI,sans-serif}
main{max-width:980px;margin:0 auto;padding:16px}
.room{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:14px 16px;margin:0 0 18px}
.grid{display:grid;grid-template-columns:1fr 340px;gap:16px}@media(max-width:760px){.grid{grid-template-columns:1fr}}
.msg{padding:4px 8px;margin:2px 0;white-space:pre-wrap;overflow-wrap:anywhere}.learner{background:var(--learner);border-radius:6px}
.muted{color:var(--muted);font-size:12px}label{display:block;margin:6px 0;font-size:13px}
button{font:inherit;padding:8px 14px;border-radius:6px;border:1px solid var(--line);background:var(--accent);color:#fff;cursor:pointer}
</style></head><body><main>
<h1>Gold calibration (owner)</h1>
<p>For each room, tick every unit the learner demonstrated <b>in their own words</b> by the end of the conversation, following <code>gold-labeling-guide.md</code>. Ticks are saved in this browser; press Download when done and save the file as <code>raw/gold/owner-calibration.json</code>.</p>
<button onclick="download()">Download answers</button>
__ROOMS__
<button onclick="download()">Download answers</button>
</main><script>
const KEY='gold-calibration-v1';let s={};try{s=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
document.querySelectorAll('input[type=checkbox]').forEach(cb=>{cb.checked=!!s[cb.name];cb.onchange=()=>{s[cb.name]=cb.checked;try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}});
function download(){const out={};document.querySelectorAll('input[type=checkbox]').forEach(cb=>{const[r,u]=cb.name.split('|');(out[r]=out[r]||{})[u]=cb.checked});
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:'application/json'}));a.download='owner-calibration.json';a.click()}
</script></body></html>"""


def main() -> None:
    data = json.loads(Path("raw/production-nov-phishing.json").read_text())
    units = json.loads(Path("meaning-units.json").read_text())["scenarios"]
    parts = []
    for room in data["rooms"]:
        r = room["room"]
        if r["id"][:8] not in ROOMS:
            continue
        scenario = next(s for s in SCENARIOS if r["title"].startswith(s))
        convo = "".join(
            f'<div class="msg {"learner" if m["user_role"] == "student" else ""}"><b>{"Learner" if m["user_role"] == "student" else "Tutor"}:</b> {html.escape(m["content"] or "")}</div>'
            for m in room["messages"])
        post = html.escape(r.get("description") or "")
        boxes = "".join(
            f'<label><input type="checkbox" name="{r["id"]}|{u["id"]}"> <b>{u["id"]}</b> ({u["component"]}) {html.escape(u["text"])}</label>'
            for u in units[scenario])
        parts.append(f'<section class="room"><h2>{scenario} · room {r["id"][:8]}</h2><p class="muted">Post: {post}</p>'
                     f'<div class="grid"><div>{convo}</div><div>{boxes}</div></div></section>')
    out = Path("raw/calibration/index.html")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(PAGE.replace("__ROOMS__", "".join(parts)))
    print(f"wrote {out} with {len(parts)} rooms")


if __name__ == "__main__":
    main()
