-- Intent: update only the three approved global room-template KP inventories and their embedded target text.
-- Prepared 2026-12-11 from kp-v3-2026-12-10.json. Release owner: Claude (this session).
-- Reviewed data-update artifact, not a pending schema migration. Run only during a separately authorized,
-- coordinated release after inspecting the target rows. Row/config/prompt drift aborts the whole transaction.
-- Existing rooms, model settings, unrelated templates, post content and dialogue are not update targets.
BEGIN;
DO $templates$
DECLARE
  source jsonb := $catalog$[
  {
    "name": "Location Sharing Safety",
    "scenario": "Location Sharing Risks",
    "points": [
      "Knowledge Point 1: Remove an exposed home address.\nObservation task: Jasmine publicly shares the address, 321 Jefferson Ave.\nBehavior task: Ask Jasmine to remove the post containing her address.",
      "Knowledge Point 2: Remember that photos can reveal where you live.\nObservation task: The picture shows a house with a visible house number.\nUnderstanding task: A house number, house design or nearby landmark in a photo can help people locate a home.\nBehavior task: Before posting a photo, check the background for location clues and hide those clues.",
      "Knowledge Point 3: Choose who receives an invitation.\nObservation task: Jasmine's post says \"come hang out guys\".\nUnderstanding task: A public invitation can reach strangers.\nBehavior task: Share invitations privately with trusted friends.",
      "Knowledge Point 4: Choose how precisely to describe a location.\nUnderstanding task: Jasmine's street address identifies an exact home location.\nBehavior task: Describe a location in general terms."
    ]
  },
  {
    "name": "Movie Meetup Social Engineering",
    "scenario": "Movie Meetup Social Engineering",
    "points": [
      "Knowledge Point 1: Choose location precision.\nObservation task: Ethan names the Regal as his movie destination.\nBehavior task: Describe the destination in general terms in a public update.",
      "Knowledge Point 2: Choose when to publish an outing update.\nObservation task: \"THIS FRIDAY\" announces Ethan's visit in advance.\nUnderstanding task: Announcing a future visit can reveal when someone expects to be away from home.\nBehavior task: Publish the outing update after leaving.",
      "Knowledge Point 3: Choose time precision.\nObservation task: Ethan gives the meetup time as \"at 8\".\nBehavior task: Describe the meetup time approximately in a public update.",
      "Knowledge Point 4: Choose who receives your plans.\nObservation task: Ethan's post says \"Meet me there\".\nUnderstanding task: A public invitation can reach strangers.\nBehavior task: Share meetup plans privately with trusted people."
    ]
  },
  {
    "name": "Account Security Alert Scam",
    "scenario": "Account Security Alert",
    "points": [
      "Knowledge Point 1: Be careful when a message tries to scare you.\nObservation task: The message says \"YOUR ACCOUNT IS AT RISK\" and the image shows a warning triangle.\nUnderstanding task: Alarming words or warning symbols can pressure people to act out of fear.\nBehavior task: Stay calm before deciding what to do.",
      "Knowledge Point 2: Check who sent the warning.\nObservation task: The sender is named \"Socail Media Testdrive\", with \"Social\" misspelled as \"Socail\".\nUnderstanding task: An unfamiliar sender name or a spelling mistake is a reason for suspicion.\nBehavior task: Check the sender's name carefully.",
      "Knowledge Point 3: Check whether the warning tells you which account is in danger.\nObservation task: The warning says \"YOUR ACCOUNT IS AT RISK\" without naming a specific account.\nUnderstanding task: A vague account reference is a reason for suspicion.\nBehavior task: Ask yourself: \"Which account are they talking about?\"",
      "Knowledge Point 4: Check the website address before trusting it.\nObservation task: The displayed link is \"http://testdrive.info/youraccount\", with the domain \"testdrive.info\".\nUnderstanding task: The displayed domain does not establish that the link belongs to an official social media company.",
      "Knowledge Point 5: Check your account safely.\nUnderstanding task: A real account problem should be checked through the social media company itself, not through a random message.\nBehavior task: Log in through the official app or official website, and check security notifications and recent login activity. If still worried, ask a trusted adult for help or contact the platform's official help center."
    ]
  }
]$catalog$::jsonb;
  entry jsonb;
  row_data public.room_templates%ROWTYPE;
  config jsonb;
  prompt text;
  old_points jsonb;
  old_point text;
  new_point text;
  point_index integer;
  matches integer;
BEGIN
  FOR entry IN SELECT value FROM jsonb_array_elements(source) LOOP
    SELECT count(*) INTO matches FROM public.room_templates
      WHERE tutor_id = '00000000-0000-0000-0000-000000000000'
        AND template_name = entry->>'name';
    IF matches <> 1 THEN
      RAISE EXCEPTION 'TEMPLATE_INVENTORY_MISMATCH: % has % rows', entry->>'name', matches;
    END IF;
    SELECT * INTO STRICT row_data FROM public.room_templates
      WHERE tutor_id = '00000000-0000-0000-0000-000000000000'
        AND template_name = entry->>'name' FOR UPDATE;
    config := row_data.ai_config_template;
    IF jsonb_typeof(config) IS DISTINCT FROM 'object'
       OR jsonb_typeof(config->'prompt_config') IS DISTINCT FROM 'object'
       OR config->>'scenario' IS DISTINCT FROM entry->>'scenario'
       -- Hosted rows (staging and production, checked 2026-12-11) store no prompt_config.scenario.
       OR (config->'prompt_config' ? 'scenario' AND config->'prompt_config'->>'scenario' IS DISTINCT FROM entry->>'scenario')
       OR jsonb_typeof(config->'system_prompt') IS DISTINCT FROM 'string'
       OR jsonb_typeof(config->'prompt_config'->'detection_areas') IS DISTINCT FROM 'array'
       OR config->'prompt_config'->'verification_steps' IS DISTINCT FROM '[]'::jsonb THEN
      RAISE EXCEPTION 'TEMPLATE_CONFIG_MISMATCH: %', entry->>'name';
    END IF;
    prompt := config->>'system_prompt';
    old_points := config->'prompt_config'->'detection_areas';
    IF jsonb_array_length(old_points) <> jsonb_array_length(entry->'points') THEN
      RAISE EXCEPTION 'TEMPLATE_POINT_COUNT_MISMATCH: %', entry->>'name';
    END IF;
    FOR point_index IN 0..jsonb_array_length(old_points) - 1 LOOP
      IF jsonb_typeof(old_points->point_index) IS DISTINCT FROM 'string' THEN
        RAISE EXCEPTION 'TEMPLATE_POINT_TYPE_MISMATCH: %', entry->>'name';
      END IF;
      old_point := old_points->>point_index;
      new_point := entry->'points'->>point_index;
      IF old_point = '' OR cardinality(string_to_array(prompt, old_point)) <> 2 THEN
        RAISE EXCEPTION 'TEMPLATE_PROMPT_POINT_MISMATCH: %, point %', entry->>'name', point_index + 1;
      END IF;
      prompt := replace(prompt, old_point, new_point);
    END LOOP;
    config := jsonb_set(config, '{prompt_config,detection_areas}', entry->'points');
    config := jsonb_set(config, '{prompt_config,verification_steps}', '[]'::jsonb);
    config := jsonb_set(config, '{system_prompt}', to_jsonb(prompt));
    UPDATE public.room_templates SET ai_config_template = config, updated_at = now()
      WHERE id = row_data.id AND ai_config_template IS DISTINCT FROM config;
  END LOOP;
END;
$templates$;
COMMIT;
