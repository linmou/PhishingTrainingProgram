#!/usr/bin/env bash
# Purpose: live release check for ai-api talking_to: contract gate, prompt version, talking_to rules and draft-only behaviour.
# Usage: check-ai-api-talking-to.sh <project-ref> <room-id> <tutor-id> <parent-message-id> <out-dir>
set -euo pipefail
ref=$1 room=$2 tutor=$3 parent=$4 out=$5
url="https://$ref.supabase.co/functions/v1/ai-api"
mkdir -p "$out"

call() { # name, contract header, json body
  curl -s -o "$out/$1.json" -w "%{http_code}" -X POST "$url" \
    -H "content-type: application/json" -H "x-practice-contract: $2" \
    -H "x-application-user-id: $tutor" -d "$3"
}
body="{\"operation\":\"cyberbullying_suggest\",\"room_id\":\"$room\",\"parent_message_id\":\"$parent\""

echo "stale_contract   $(call stale_contract outdated "$body}") (expect 409)"
echo "invalid_char     $(call invalid_char cyberbullying-v2 "$body,\"character\":\"invented\"}") (expect 400)"
echo "auto             $(call auto cyberbullying-v2 "$body}") (expect 200)"
echo "forced_bully     $(call forced_bully cyberbullying-v2 "$body,\"character\":\"bully\"}") (expect 200)"
node -e '
const fs=require("fs"),out=process.argv[1];
for (const name of ["auto","forced_bully"]) {
  const d=JSON.parse(fs.readFileSync(out+"/"+name+".json")).data||{};
  const p=d.generation_provenance||{};
  const ruleOk = name==="forced_bully" ? d.raw_character==="bully"
    : (d.talking_to==="everyone" || d.talking_to===d.raw_character);
  console.log(name.padEnd(16), "version="+p.prompt_version, "model="+p.model, "talking_to="+d.talking_to,
    "character="+d.raw_character, "provenance.talking_to="+p.talking_to, "rule_ok="+ruleOk, "id="+d.id);
}' "$out"
