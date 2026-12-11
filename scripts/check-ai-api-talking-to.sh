#!/usr/bin/env bash
# Purpose: live release check for ai-api talking_to: contract gate, prompt version, talking_to rules and draft-only behaviour.
# Usage: check-ai-api-talking-to.sh <project-ref> <room-id> <tutor-id> <parent-message-id> <out-dir>
# Exits nonzero when any status, required draft field or reply rule check fails.
set -euo pipefail
ref=$1 room=$2 tutor=$3 parent=$4 out=$5
url="https://$ref.supabase.co/functions/v1/ai-api"
mkdir -p "$out"

call() { # name, contract header, json body -> writes <name>.json and <name>.status
  curl -s -o "$out/$1.json" -w "%{http_code}" -X POST "$url" \
    -H "content-type: application/json" -H "x-practice-contract: $2" \
    -H "x-application-user-id: $tutor" -d "$3" > "$out/$1.status"
}
body="{\"operation\":\"cyberbullying_suggest\",\"room_id\":\"$room\",\"parent_message_id\":\"$parent\""

call stale_contract outdated "$body}"
call invalid_char cyberbullying-v2 "$body,\"character\":\"invented\"}"
call auto cyberbullying-v2 "$body}"
call forced_bully cyberbullying-v2 "$body,\"character\":\"bully\"}"

node "$(dirname "$0")/check-ai-api-talking-to.js" "$out"
