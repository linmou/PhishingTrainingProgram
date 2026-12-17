# AI Suggestion Tracking Implementation

> Intent: Document how AI suggestions are displayed, transferred to the composer, and tracked after the Guard Mode UI update.
> Updated: 2026-12-17
> Commit ID (baseline): `066c05e2` (i2 voice release); earlier provenance baseline `7da3956d`

## Overview
This implementation modifies the AI assistant to only provide suggestions (not create posts), tracks how tutors interact with these suggestions, and records the Guard Mode decision separately from the reviewed wording.

## Key Changes

### 1. Database Schema
The public `ai_suggestion_feedback` table tracks tutor review metadata. Raw generation requests and responses for phishing and cyberbullying belong in `private.ai_generation_provenance`, keyed by feedback ID. Pending migration `20261212100000_private_generation_provenance.sql` moves existing payloads, intercepts future inserts/updates, and constrains the public transport column to NULL. Deleting either the feedback row or its room cascades to the private payload. The earlier `004_ai_suggestion_feedback.sql` definition below is historical context:

```sql
-- Run this migration in Supabase SQL Editor
-- Historical file: supabase/migrations/004_ai_suggestion_feedback.sql

CREATE TABLE IF NOT EXISTS ai_suggestion_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id UUID REFERENCES rooms(id) NOT NULL,
    tutor_id UUID REFERENCES users(id) NOT NULL,
    parent_message_id UUID REFERENCES messages(id) NOT NULL,
    ai_suggestion TEXT NOT NULL,
    tutor_action TEXT CHECK (tutor_action IN ('accepted', 'rejected', 'modified', 'ignored')) NOT NULL,
    tutor_final_response TEXT,
    tutor_message_id UUID REFERENCES messages(id),
    response_time_ms INTEGER,
    context_messages JSONB,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Add indexes and RLS policies
-- See full migration file for complete SQL
```

Guard Mode uses `supabase/migrations/023_guard_mode.sql`. Migration `024_raw_instruction.sql` adds constrained nullable `raw_instruction`, drops the obsolete reviewed-send RPC signature, and creates the new signature with `p_raw_instruction`. A null instruction is allowed only for Guard; Guard may still carry one of the five contract labels, while tutoring requires one. Existing rows remain null without speculative backfill.

### 2. AI Behavior Changes
- **No more AI posts**: AI no longer creates messages in the chat
- **Suggestions only**: AI provides suggested responses that tutors can:
  - **Accept**: Copy the display-only suggestion exactly as-is into the composer
  - **Reject**: Explicitly dismiss the suggestion
  - **Modify**: Edit the copied suggestion in the composer before sending
  - **Ignore**: Generate a new suggestion without using the previous one
- **Structured decision**: Candidate 11 returns `reason`, nested `decision.mode` / `decision.instruction`, and `response`; malformed decisions are surfaced as errors. The product adapter maps these to the existing `mode`, `mode_reason`, and `suggested_response` review/persistence fields.
- **Guard authority**: The suggestion-card toggle edits the pending reviewed mode; the header toggle is the confirmed room-level manual override. Internal reason/instruction labels are not shown to learners.

### 3. Tracking Features
- Records which student message the AI is responding to
- Tracks the time between showing a suggestion and the tutor's action
- Stores the tutor's final response for comparison
- Maintains context of which messages were used to generate the suggestion
- Preserves the model's raw instructional decision for accepted, modified, rejected, and ignored suggestions
- Stores `generation_provenance` for each reviewed phishing suggestion: `{ model, attempts: [{ ordinal, stage, request, output?, error? }] }`. New phishing attempts have `stage: 'decision' | 'voice'`; historical attempts may lack this field. `request` is the exact JSON payload sent by `ai-api`, including its configured model and normalized messages; `output` retains the full provider response (or the raw text when it is not JSON). Invalid/truncated completions retain both output and the validation error. Provider HTTP/network failures retain the request and `AI_PROVIDER_ERROR`, without credential headers or provider error details.
- One ordered attempt list includes the first draft, every consolidation-gate redraft, the compulsory voice call and format-repair retries. Only the final voiced text replaces `suggested_response`; the teaching decision and rationale remain unchanged. HTML export labels available stages and reports provider-attempt counts without classifying every extra call as a retry. Client prompt version/source commit are omitted because arbitrary saved room prompts have no authoritative version metadata. Cyberbullying keeps its existing versioned provenance. See the [i2 release record](doc_update_record/documentation_update_record_v2026_12_17_tutor_voice_i2_release.md).
- Accepted/modified sends pass provenance through `send_reviewed_tutor_response.p_generation_provenance`; rejected/ignored feedback inserts it directly. Both paths use one BEFORE row trigger to store the object privately and clear the public column before storage/RETURNING. Character-review validation runs first. The pending suggestion and local interaction export retain the same object. Missing provenance blocks a review write. For both practices, a failed feedback write keeps the draft and surfaces through the page's existing notice. Reject/Dismiss explains that the rejection could not be saved and invites retry; generation/regeneration use their existing error path.
- A failed generation returns its collected attempts with `success: false`; it creates no suggestion row. Browser-to-Edge transport failures cannot supply an exact provider payload. Debug dummy suggestions identify `model: "debug-dummy"` with no provider attempts.

The private table requires a JSON object with an `attempts` array. Historical non-null objects are copied exactly; malformed historical shapes abort the migration. Historical null records cannot be reconstructed. The client requires the updated `ai-api` for tutoring suggestions and the private-storage migration for owner provenance reloads. Local verification and delivery limitations are recorded in [the issue #148 record](doc_update_record/documentation_update_record_v2026_12_12_phishing_provenance.md#private-storage-nfr-3ad-12).

### 4. Export Functionality
The download feature now supports two formats:

#### TXT Format
- Includes all messages in chronological order
- Counts only messages with at least one feedback entry in the feedback summary; unrated messages remain in the transcript and do not increase the rated-message count
- Adds AI interaction summary at the end
- Shows acceptance/rejection rates
- Tutor exports include raw mode, raw instruction, concise reason, final mode, and whether the tutor changed the mode

#### JSON Format
- Complete structured data export
- Includes all messages with metadata
- Full AI interaction history
- Summary statistics

On room reload, the owner calls `get_room_generation_provenance_v1(p_room_id, p_actor_id)` once and merges `{ suggestion_feedback_id, provenance, created_at }` rows into feedback by ID. The SECURITY DEFINER RPC checks that the supplied actor is the room's active tutor, following the cooperative identity convention in NFR-4/R9; other actors receive `FORBIDDEN`. Anon/authenticated roles have RPC execution permission but no direct private-table access. Other room viewers receive no provenance. An empty or failed RPC leaves ordinary interaction history available without raw payloads.

Owner JSON exports report `generation_provenance_status: "complete"` only after both the feedback read and private provenance RPC succeed, including empty results. A failure in either read is logged and reports `"unavailable"` with `generation_provenance_error_code` (or `FEEDBACK_READ_FAILED` for feedback failures and `UNKNOWN_ERROR` for RPC failures if no code was supplied); TXT exports include the same status and error code on one line. A successful room reload clears the failure marker. This status describes the read outcome, not whether historical records originally contained provenance. Local repair verification is recorded in [the audit-fix record](doc_update_record/documentation_update_record_v2026_12_12_provenance_audit_fixes.md).

## How to Apply the Migration

1. **Database prerequisites**:
   - Follow the release workflow and first validate `20261212100000_private_generation_provenance.sql` against a disposable local baseline.
   - The practice write gate stays open: the client contract is unchanged, management sessions bypass the gate, and an exclusive lock (5-second lock timeout) drains feedback writers during the backfill.
   - Verify public provenance is NULL, both write paths retain private payloads, owner RPC reads succeed and room/feedback deletion removes those payloads. The reviewed-send RPC signature is unchanged.

2. **Test the Features**:
   - Login as a tutor
   - Enable AI assistant in room settings
   - Have a student send a message
   - Click the AI button to generate a suggestion
   - Try different actions (copy, reject, modify)
   - Download chat history in both formats

## User Experience

### For Tutors
1. Student sends a message
2. Tutor clicks the sparkly AI button
3. AI suggestion appears showing:
   - Which message it's responding to
   - The suggested response as display-only text
   - Copy and Reject buttons
4. Tutor can:
   - Copy the suggestion to the input field
   - Edit the copied text in the input field before sending
   - Reject it explicitly
   - Generate a new suggestion
   - Activate or deactivate Guard directly from the AI suggestion card; the control confirms the change and persists the room response mode.

When Guard Mode is active for a tutor, the composer profile switches to the `Security Supervisor` identity. The AI card continues to show only the response content; internal AI reasoning and mode metadata remain non-visual. A successful reviewed send persists the resolved response mode and updates the room authority. Failed sends retain the editable composer draft.

### Transfer Assessment Review

When a prepared transfer assessment is available, the tutor reviews it in the room view instead of using the ordinary suggestion card. The tutor can edit the question, answer type, answer text, and selected correct answers. There is no learner preview or acknowledgement checkbox.

The review editor lets the tutor choose `single` or `multiple` answer type. Single selection uses radio controls and requires one correct answer; multiple selection uses checkboxes and requires two or three. The answer-key summary updates as the tutor edits the choices. The learner-safe explanation remains in the prepared assessment payload but is not shown in the editor. The learner preview and acknowledgement checkbox are absent.

The tutor sends only after reviewing the candidate and pressing **Send assessment**. The room uses its reviewed delivery operation, and a failed send keeps the edited candidate available for retry.

### Data Collection
Every interaction is tracked:
- **Accepted**: Tutor used the exact suggestion
- **Rejected**: Tutor explicitly clicked reject
- **Modified**: Tutor changed the suggestion before sending
- **Ignored**: Tutor generated a new suggestion

## Benefits
1. **Quality Improvement**: Track which suggestions are helpful
2. **Response Time**: Measure how quickly tutors respond with AI help
3. **Modification Patterns**: Understand how tutors adapt suggestions
4. **Export for Analysis**: Download complete interaction data for research

## Technical Details
- Uses simplified auth (no Supabase Auth required)
- RLS policies work with the deterministic user ID system
- Maintains conversation context without creating AI messages
- Real-time tracking with optimistic updates
