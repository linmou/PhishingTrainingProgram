-- Intent: update the four global room-template KP inventories and their embedded target text
-- to align all six teaching scenarios on KP v3 (kp-v3-2026-12-10) with Account Security cleaned-8t
-- and Nintendo Switch cleaned-9t (all <= 10 tasks). Location Sharing Safety and Movie Meetup
-- Social Engineering already hold kp-v3-2026-12-10 in staging and production.
-- Prepared 2026-12-12 from scenarios-6.json (scenarios-6-kp-v3-2026-12-12-v2).
-- Reviewed data-update artifact, not a pending schema migration. Run only during a coordinated
-- release after inspecting the target rows. Row/config/prompt drift aborts the whole transaction.
-- Existing rooms, model settings, unrelated templates, post content and dialogue are not update targets.
BEGIN;
DO $templates$
DECLARE
  source jsonb := $catalog$[
  {
    "name": "Account Security Alert Scam",
    "scenario": "Account Security Alert",
    "points": [
      "Knowledge Point 1: Be careful when a message tries to scare you.\nObservation task: The message says \"YOUR ACCOUNT IS AT RISK\" and the image shows a warning triangle.\nUnderstanding task: Alarming words or warning symbols can pressure people to act out of fear.",
      "Knowledge Point 2: Check who sent the warning.\nObservation task: The sender is named \"Socail Media Testdrive\", with \"Social\" misspelled as \"Socail\".\nUnderstanding task: An unfamiliar sender name or a spelling mistake is a reason for suspicion.",
      "Knowledge Point 3: Check whether the warning tells you which account is in danger.\nObservation task: The warning says \"YOUR ACCOUNT IS AT RISK\" without naming a specific account.\nUnderstanding task: A vague account reference is a reason for suspicion.",
      "Knowledge Point 4: Check the website address before trusting it.\nUnderstanding task: The displayed link \"http://testdrive.info/youraccount\" (domain \"testdrive.info\") does not establish that the link belongs to an official social media company.",
      "Knowledge Point 5: Check your account safely.\nBehavior task: Log in through the official app or official website, and check security notifications and recent login activity. If still worried, ask a trusted adult for help or contact the platform's official help center."
    ]
  },
  {
    "name": "Nintendo Switch Deal Scam",
    "scenario": "Nintendo Switch Deal ($19.99)",
    "points": [
      "Knowledge Point 1: Check if the deal is too good to be true.\nObservation task: The post offers a brand-new Nintendo Switch for $19.99.\nUnderstanding task: A Nintendo Switch usually costs hundreds of dollars.",
      "Knowledge Point 2: Watch out for messages that rush you.\nObservation task: The post says \"Hurry up\" or \"this offer WILL NOT LAST long!!\".\nUnderstanding task: Urgent wording can pressure people to act quickly.",
      "Knowledge Point 3: Check who shared the deal.\nObservation task: The poster is named Lucy Simms.\nBehavior task: Look at the person's profile and check when the account was created, what else they have posted, and whether they are connected to Nintendo.",
      "Knowledge Point 4: Assess link credibility.\nObservation task: The displayed link uses \"goo.gl\" instead of showing Nintendo's official address.\nUnderstanding task: A short link hides the destination website, and a lock symbol or HTTPS alone does not prove a website is safe.",
      "Knowledge Point 5: Check the deal with the real company.\nBehavior task: Visit Nintendo's official website or official social media pages, and check whether the deal is listed there. You can also ask a trusted adult to help with this check."
    ]
  },
  {
    "name": "iTunes Gift Card Survey Scam",
    "scenario": "iTunes Gift Card Survey ($500)",
    "points": [
      "Knowledge Point 1: Check if the reward makes sense.\nObservation task: The post promises a $500 gift card for five minutes of answering questions.\nBehavior task: Question whether the reward is reasonable for such a small task.",
      "Knowledge Point 2: Recognize persuasive wording.\nObservation task: The post says \"crazy deal!!\".\nUnderstanding task: This wording makes the reward sound exciting.",
      "Knowledge Point 3: Check the source of the offer.\nObservation task: Emma Garcia shares the offer; the post identifies no official Apple source.\nBehavior task: Check whether the post identifies an official source.",
      "Knowledge Point 4: Recognize a hidden link destination.\nObservation task: The displayed link uses \"bit.ly\".\nUnderstanding task: The short link hides the destination website.",
      "Knowledge Point 5: Check whether the company really offers the reward.\nObservation task: The post shows a gift card picture but provides no official Apple announcement or giveaway rules.\nBehavior task: Check Apple's official website and official social media pages for the giveaway, and ask a trusted adult to help you check before sharing information or answering a survey."
    ]
  },
  {
    "name": "Phone Number Phishing Training",
    "scenario": "Contact Information Exposure",
    "points": [
      "Knowledge Point 1: Recognize exposed contact information.\nObservation task: Jake publicly posts his phone number, 607-252-6771.",
      "Knowledge Point 2: Choose who receives your phone number.\nUnderstanding task: Strangers can see and save the number in Jake's public post.\nBehavior task: Share the number with trusted recipients through a private audience or private channel.",
      "Knowledge Point 3: Recognize unwanted contact.\nUnderstanding task: Strangers can use Jake's number for spam calls, unwanted messages or scams.",
      "Knowledge Point 4: Protect account secrets.\nUnderstanding task: Passwords or verification codes can give someone access to an account linked to Jake's number; they are private account information.\nBehavior task: Ask a trusted adult for help with an unexpected verification code.",
      "Knowledge Point 5: Respond to public phone-number exposure.\nUnderstanding task: People may have saved Jake's number from the public post.\nBehavior task: Remove the public post containing the number, ask a trusted adult for help handling the exposure, and watch for unwanted calls or messages."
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
       -- Hosted rows (staging and production, checked 2026-12-12) store no prompt_config.scenario.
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
