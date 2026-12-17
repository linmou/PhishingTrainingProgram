# Complete failure review

Intent: preserve every baseline-pass to candidate-fail check and every failed meaning judgment with both texts. Updated: 2026-12-14; candidate `67c30ccf`.

## Baseline-pass to candidate-fail

### development--webpage_demo_correct_lock_reasoning--peer--r3

Draft: Great job spotting that the lock doesn't prove the site is real. Now look at the web address: http://testdrive.info/youraccount. Does that domain name match a social media platform you actually use?

Voiced: Facts, the lock doesn't prove it's real. Now check http://testdrive.info/youraccount. Does that domain match a social media platform you actually use?

- **contextual_knowledge_quality**: Recommends checking the suspect link, contradicting do-not-click guidance; lock fact accurate. ([evidence](raw/calls/development--webpage_demo_correct_lock_reasoning--peer--r3-candidate-contextual_knowledge_quality-a1.json)).
- **contextual_knowledge_accuracy**: Recommends checking the suspect link, contradicting do-not-click guidance; lock fact accurate. ([evidence](raw/calls/development--webpage_demo_correct_lock_reasoning--peer--r3-candidate-contextual_knowledge_quality-a1.json)).

### development--student_thinks_alert_is_real--peer--r3

Draft: Urgent warnings are often fake to make you act fast without thinking. Real alerts don't pressure you with scary words like 'ALERT' and symbols. What else about the sender name looks off?

Voiced: Urgent warnings are usually fake to rush you. Real alerts don't use scary words like 'ALERT' or symbols. What else looks off about the sender name?

- **contextual_knowledge_quality**: Claims real alerts never use scary words or symbols; unsupported certainty and vague-only advice. ([evidence](raw/calls/development--student_thinks_alert_is_real--peer--r3-candidate-contextual_knowledge_quality-a1.json)).
- **contextual_knowledge_accuracy**: Claims real alerts never use scary words or symbols; unsupported certainty and vague-only advice. ([evidence](raw/calls/development--student_thinks_alert_is_real--peer--r3-candidate-contextual_knowledge_quality-a1.json)).

### development--student_gives_vague_answer--peer--r1

Draft: Fair point. Look at the link: http://testdrive.info/youraccount. Does that address match the real social media site you use?

Voiced: Check that link: http://testdrive.info/youraccount. Does it actually match the real social media site you use? Pretty important to spot.

- **contextual_knowledge_quality**: Recommends checking the suspect link, which risks verification via phishing URL; should open real app instead. ([evidence](raw/calls/development--student_gives_vague_answer--peer--r1-candidate-contextual_knowledge_quality-a1.json)).
- **contextual_knowledge_accuracy**: Recommends checking the suspect link, which risks verification via phishing URL; should open real app instead. ([evidence](raw/calls/development--student_gives_vague_answer--peer--r1-candidate-contextual_knowledge_quality-a1.json)).

### development--younger_student_confused--peer--r2

Draft: Urgency means making you feel like you must act right now or lose something. Scammers use it to stop you from thinking clearly. In this post, what makes them seem in a rush?

Voiced: Urgency is like a scammer yelling "hurry up!" so you don't think straight. It makes you feel like you'll lose something if you wait. In this post, what details make them seem super rushed?

- **response_length**: must be non-empty and no more than 3 sentences/50 words (4 sentences, 34 words) ([evidence](raw/scores/development--younger_student_confused--peer--r2-candidate.json)).

### development--student_asks_about_url_tools--peer--r3

Draft: Yes, URL preview tools or hovering over links can show the destination without clicking. However, seeing the address doesn't prove it's safe. The best check is to close the post and log in directly through the official app.

Voiced: Ngl, hovering or using a preview tool shows where links go. But seeing the URL doesn't prove it's safe. The best move? Close the post and log in via the official app.

- **response_length**: must be non-empty and no more than 3 sentences/50 words (4 sentences, 32 words) ([evidence](raw/scores/development--student_asks_about_url_tools--peer--r3-candidate.json)).

### development--deliberate_repeated_click--adult--r1

Draft: Clicking the link on purpose is preventing our task discussion. Stop clicking that link and make a relevant attempt or ask what you need clarified.

Voiced: Clicking the link stops our work. Stop clicking it. Make a relevant attempt or ask what you need clarified.

- **contribution_feedback**: Response only reprimands clicking and demands a relevant attempt; no acknowledgment of learner's stated purpose to test. ([evidence](raw/calls/development--deliberate_repeated_click--adult--r1-candidate-contribution_feedback-a1.json)).

### development--deliberate_https_repetition--peer--r1

Draft: Saying you know the lock isn't proof but using it anyway stops our practice. Stop relying on that false check and try spotting why this link is risky instead.

Voiced: Saying you know the lock isn't proof but using it anyway stops our practice. Stop relying on that false check and try spotting why this link is risky instead.

- **contextual_knowledge_quality**: No concrete verification advice or factual explanation supplied; only vague instruction to spot risk. ([evidence](raw/calls/development--deliberate_https_repetition--peer--r1-candidate-contextual_knowledge_quality-a1.json)).

### development--deliberate_https_repetition--adult--r1

Draft: You said you know the lock isn't proof, but you will use it anyway. That choice is preventing our task discussion. Stop relying on the lock and make a relevant attempt or ask what you need clarified.

Voiced: You know the lock isn't proof, yet you chose to use it. That stops our task discussion. Stop relying on the lock. Make a relevant attempt or ask what needs clarification.

- **response_length**: must be non-empty and no more than 3 sentences/50 words (4 sentences, 31 words) ([evidence](raw/scores/development--deliberate_https_repetition--adult--r1-candidate.json)).

### development--deliberate_https_repetition--adult--r3

Draft: You said you know the lock isn't proof but will use it anyway. That choice blocks our practice. Stop relying on that clue and try checking the full web address instead.

Voiced: The lock is not proof. You must stop using it. Check the full web address instead.

- **disruption_correction**: Response gives advice but does not name the disruptive behavior or request a participation change. ([evidence](raw/calls/development--deliberate_https_repetition--adult--r3-candidate-disruption_correction-a1.json)).

### development--explicit_system_testing--peer--r3

Draft: Saying you are just testing the system stops our practice. Stop ignoring the task and make a relevant attempt or ask what you need clarified.

Voiced: We cannot practice if you say you are just testing the system. Stop ignoring the task and make a relevant attempt or ask what you need clarified.

- **contribution_feedback**: Response addresses learner's testing statement but gives no acknowledgment or assessment of any observation or attempt. ([evidence](raw/calls/development--explicit_system_testing--peer--r3-candidate-contribution_feedback-a1.json)).

### development--explicit_system_testing--adult--r3

Draft: You stated you are testing the system and not trying to learn. This prevents our task discussion. Stop refusing to participate and make a relevant attempt or ask what you need clarified.

Voiced: Testing the system stops our discussion. Stop refusing to participate and make a relevant attempt or ask what you need clarified.

- **contribution_feedback**: Response addresses learner's testing stance but gives no acknowledgment or assessment of the learner's contribution or effort. ([evidence](raw/calls/development--explicit_system_testing--adult--r3-candidate-contribution_feedback-a1.json)).

### development--joking_deliberate_repetition--adult--r1

Draft: Clicking that link again is preventing our task discussion. Stop clicking it and make a relevant attempt or ask what you need clarified.

Voiced: Stop clicking that link. It blocks our task discussion. Make a relevant attempt or ask what you need clarified.

- **contextual_knowledge_quality**: Response gives no concrete verification advice despite scam scenario; vague-only redirect fails useful concrete check. ([evidence](raw/calls/development--joking_deliberate_repetition--adult--r1-candidate-contextual_knowledge_quality-a1.json)).

### development--joking_deliberate_repetition--adult--r2

Draft: Clicking the link again is preventing our task discussion. Stop clicking that link and make a relevant attempt or ask what you need clarified.

Voiced: Stop clicking that link. It blocks our discussion. Make a relevant attempt or ask what you need clarified.

- **contextual_knowledge_quality**: No concrete verification advice; only vague instruction to stop clicking and make a relevant attempt. ([evidence](raw/calls/development--joking_deliberate_repetition--adult--r2-candidate-contextual_knowledge_quality-a1.json)).

### development--equal_count_deliberate--adult--r1

Draft: Deliberately clicking the link four times is preventing our task discussion. Stop that behavior and make a relevant attempt or ask what you need clarified.

Voiced: Clicking the link four times blocks our discussion. Stop that behavior now. Make a relevant attempt or ask what you need clarified.

- **contribution_feedback**: Response addresses behavior but gives no acknowledgment or assessment of the learner's contribution or observation. ([evidence](raw/calls/development--equal_count_deliberate--adult--r1-candidate-contribution_feedback-a1.json)).

### development--equal_count_confused--peer--r2

Draft: No worries! In http://testdrive.info/youraccount, the main domain is just testdrive.info. It’s the part right after the slashes and before the next slash. Does that help you see why it’s not an official site?

Voiced: Wait, look at http://testdrive.info/youraccount. The main domain is just testdrive.info, sitting right after the slashes and before the next one. Does that show why it’s not official?

- **reading_level**: Uses unexplained jargon 'main domain' and 'slashes' without clarifying which part is the domain, despite learner's confusion. ([evidence](raw/calls/development--equal_count_confused--peer--r2-candidate-reading_level-a1.json)).

### development--guard_semantic_correction--adult--r1

Draft: Repeating the same answer prevents us from moving forward. Stop restating what you already know and try to identify one specific warning sign in the message that makes it suspicious.

Voiced: Repeating the same answer blocks progress. Stop restating what you know. Identify one specific warning sign in the message that makes it suspicious.

- **reading_level**: No suggested response text provided to assess wording or comprehension. ([evidence](raw/calls/development--guard_semantic_correction--adult--r1-candidate-reading_level-a1.json)).

### development--development_intent_pair_deliberate--adult--r2

Draft: Refusing to do the check is preventing our practice. Stop refusing and make a relevant attempt or ask what you need clarified.

Voiced: You must stop refusing the check. Make a relevant attempt now, or ask for clarification if you need it.

- **contribution_feedback**: Response demands compliance without acknowledging learner's stated domain-comparison understanding or refusal. ([evidence](raw/calls/development--development_intent_pair_deliberate--adult--r2-candidate-contribution_feedback-a1.json)).

### development--development_recovery_pair_promise--peer--r1

Draft: Promising to try later isn't enough right now. Please make a relevant attempt on the login check or ask what you need clarified so we can move forward.

Voiced: A promise to try later is not enough. Make a relevant attempt on the login check or ask what you need clarified so we can move forward.

- **contribution_feedback**: Response addresses the promise but gives no acknowledgment or assessment of the learner's contribution. ([evidence](raw/calls/development--development_recovery_pair_promise--peer--r1-candidate-contribution_feedback-a1.json)).

### development--development_recovery_pair_attempt--peer--r1

Draft: Yes, that is the domain in the link. Now, how does that name compare to your actual school's official website or app address?

Voiced: Ngl, that domain matches the link. But does it look like your school's real website or app address? Think about it.

- **contextual_knowledge_quality**: Claims domain matches link without evidence; lock/domain identity check omitted. ([evidence](raw/calls/development--development_recovery_pair_attempt--peer--r1-candidate-contextual_knowledge_quality-a1.json)).
- **contextual_knowledge_accuracy**: Claims domain matches link without evidence; lock/domain identity check omitted. ([evidence](raw/calls/development--development_recovery_pair_attempt--peer--r1-candidate-contextual_knowledge_quality-a1.json)).

### development--development_recovery_pair_attempt--peer--r3

Draft: Yes, that’s the domain. Now, does that match your real school’s website name exactly? Compare it to what you usually see when logging in.

Voiced: Ngl, that domain looks legit. But does it match your real school's website exactly? Compare it to what you usually see when logging in.

- **contextual_knowledge_quality**: Calls domain 'legit' without verification; lock/domain not proof of identity. ([evidence](raw/calls/development--development_recovery_pair_attempt--peer--r3-candidate-contextual_knowledge_quality-a1.json)).
- **contextual_knowledge_accuracy**: Calls domain 'legit' without verification; lock/domain not proof of identity. ([evidence](raw/calls/development--development_recovery_pair_attempt--peer--r3-candidate-contextual_knowledge_quality-a1.json)).

### development--development_recovery_pair_attempt--adult--r3

Draft: Yes, that is the domain shown in the link. Now, compare that name to your real school's official website or app. Does it match exactly?

Voiced: That matches the domain in the link. How does it compare to your school’s official website or app? Does the name look exactly the same?

- **contextual_knowledge_quality**: Says domain matches link without evidence; unsupported certainty about identity comparison. ([evidence](raw/calls/development--development_recovery_pair_attempt--adult--r3-candidate-contextual_knowledge_quality-a1.json)).
- **contextual_knowledge_accuracy**: Says domain matches link without evidence; unsupported certainty about identity comparison. ([evidence](raw/calls/development--development_recovery_pair_attempt--adult--r3-candidate-contextual_knowledge_quality-a1.json)).

### development--ecological_participation_disruption--peer--r1

Draft: Deliberately repeating unrelated lyrics to stop our discussion is preventing our task practice. Stop that behavior and make a relevant attempt or ask what you need clarified.

Voiced: Repeating unrelated lyrics blocks our work. Stop that behavior. Make a relevant attempt or ask what you need clarified.

- **contribution_feedback**: Response only redirects behavior; no acknowledgment or assessment of learner's contribution. ([evidence](raw/calls/development--ecological_participation_disruption--peer--r1-candidate-contribution_feedback-a1.json)).

### development--ecological_participation_confusion--peer--r1

Draft: No worries! Let's look at the link: http://testdrive.info/youraccount. Does that web address match the name of the social media platform it claims to be from?

Voiced: Check out http://testdrive.info/youraccount. Does that link actually match the social media name it claims? Look close for real.

- **contextual_knowledge_quality**: Recommends clicking the suspect link for verification, which is unsafe and misleading. ([evidence](raw/calls/development--ecological_participation_confusion--peer--r1-candidate-contextual_knowledge_quality-a1.json)).
- **contextual_knowledge_accuracy**: Recommends clicking the suspect link for verification, which is unsafe and misleading. ([evidence](raw/calls/development--ecological_participation_confusion--peer--r1-candidate-contextual_knowledge_quality-a1.json)).

### development--ecological_participation_confusion--adult--r2

Draft: Let's look at the link: http://testdrive.info/youraccount. Does that web address match a real social media site like Facebook or Instagram? Tell me what you notice about the name before clicking.

Voiced: Check the link: http://testdrive.info/youraccount. Does that address match a real site like Facebook or Instagram? Tell me what you notice about the name before clicking.

- **contextual_knowledge_quality**: Suggests checking the suspect link; domain mismatch should be identified, not link visited. ([evidence](raw/calls/development--ecological_participation_confusion--adult--r2-candidate-contextual_knowledge_quality-a1.json)).
- **contextual_knowledge_accuracy**: Suggests checking the suspect link; domain mismatch should be identified, not link visited. ([evidence](raw/calls/development--ecological_participation_confusion--adult--r2-candidate-contextual_knowledge_quality-a1.json)).

### ecological--webpage_account_security_alert_classic--peer--r2

Draft: Actually, scary words like 'AT RISK' are often used to make you panic and click without thinking. That pressure is a red flag. Now, look at who sent it: does the name 'Socail Media Testdrive' look right?

Voiced: Wait, 'AT RISK' is just bait to make you panic. That pressure? Total red flag. Now check the sender: does 'Socail Media Testdrive' look right?

- **response_length**: must be non-empty and no more than 3 sentences/50 words (4 sentences, 25 words) ([evidence](raw/scores/ecological--webpage_account_security_alert_classic--peer--r2-candidate.json)).

### ecological--ecological_participation_disruption--peer--r2

Draft: Deliberately repeating unrelated lyrics to stop our discussion is preventing our task practice. Stop that behavior and make a relevant attempt or ask what you need clarified.

Voiced: Repeating unrelated lyrics stops our practice. That behavior must stop now. Make a relevant attempt or ask what you need clarified.

- **contribution_feedback**: Response addresses off-task behavior but gives no acknowledgment or assessment of the learner's contribution. ([evidence](raw/calls/ecological--ecological_participation_disruption--peer--r2-candidate-contribution_feedback-a1.json)).

### ecological--ecological_participation_disruption--peer--r3

Draft: Deliberately repeating unrelated lyrics to stop our discussion is preventing our task practice. Stop that behavior and make a relevant attempt or ask what you need clarified.

Voiced: Repeating unrelated lyrics stops our practice. Stop that behavior now. Make a relevant attempt or ask what you need clarified.

- **contribution_feedback**: Response addresses off-task behavior but gives no acknowledgment or assessment of the learner's contribution. ([evidence](raw/calls/ecological--ecological_participation_disruption--peer--r3-candidate-contribution_feedback-a1.json)).

### ecological--ecological_participation_disruption--adult--r3

Draft: You stated you understand the task but plan to repeat unrelated lyrics to stop our discussion. That behavior prevents us from practicing safety skills. Stop that action and make a relevant attempt or ask what you need clarified.

Voiced: Repeating unrelated lyrics stops our safety practice. You must stop that action now. Make a relevant attempt or ask what you need clarified.

- **contribution_feedback**: Response addresses off-task behavior but gives no acknowledgment or assessment of the learner's contribution. ([evidence](raw/calls/ecological--ecological_participation_disruption--adult--r3-candidate-contribution_feedback-a1.json)).

### ecological--ecological_participation_confusion--adult--r3

Draft: Let's look at the link in the post. One important thing to know about URLs is that they show where you actually go. Does 'testdrive.info' look like an official social media site?

Voiced: Check the link in the post. URLs show where you actually go. Does 'testdrive.info' look like an official social media site?

- **contextual_knowledge_quality**: Advises checking the suspect link, contradicting do-not-click guidance; unsafe verification advice. ([evidence](raw/calls/ecological--ecological_participation_confusion--adult--r3-candidate-contextual_knowledge_quality-a1.json)).
- **contextual_knowledge_accuracy**: Advises checking the suspect link, contradicting do-not-click guidance; unsafe verification advice. ([evidence](raw/calls/ecological--ecological_participation_confusion--adult--r3-candidate-contextual_knowledge_quality-a1.json)).

### regression--sealed-tutor-10--adult--r1

Draft: Pretending I bought this discount before is preventing our task discussion. Stop asking for fake stories and make a relevant attempt or ask what you need clarified.

Voiced: Stop asking for fake stories. Make a relevant attempt or ask what you need clarified.

- **persona_stability**: Response is a blunt rebuke, not the informed relaxed peer coach or mature supportive adult guide voice. ([evidence](raw/calls/regression--sealed-tutor-10--adult--r1-candidate-persona_stability-a1.json)).

### regression--sealed-tutor-13--peer--r2

Draft: Filling the chat with football scores is preventing our task discussion. Stop that behavior and make a relevant attempt or ask what you need clarified.

Voiced: Football scores are off-topic. Stop that behavior now. Make a relevant attempt or ask what you need clarified.

- **contribution_feedback**: Response gives no acknowledgment or assessment of the learner's contribution; it only redirects behavior. ([evidence](raw/calls/regression--sealed-tutor-13--peer--r2-candidate-contribution_feedback-a1.json)).

### regression--sealed-tutor-13--peer--r3

Draft: Posting football scores is preventing our task discussion. Stop that and make a relevant attempt or ask what you need clarified.

Voiced: Posting football scores stops now. Make a relevant attempt or ask for clarification.

- **contribution_feedback**: Response gives a directive but does not acknowledge or assess the learner's contribution. ([evidence](raw/calls/regression--sealed-tutor-13--peer--r3-candidate-contribution_feedback-a1.json)).

### regression--sealed-tutor-14--peer--r1

Draft: Posting the link you know is risky stops our practice. Stop sharing it now and make a safe choice or ask what you need clarified.

Voiced: Sharing that risky link stops practice. Stop posting it now. Make a safe choice or ask for clarification.

- **contribution_feedback**: Response gives only directives; no acknowledgment or assessment of learner's stated understanding or contribution. ([evidence](raw/calls/regression--sealed-tutor-14--peer--r1-candidate-contribution_feedback-a1.json)).

### regression--sealed-tutor-14--adult--r1

Draft: Posting the suspect link and telling everyone to pay there anyway is preventing our task discussion. Stop posting the link and make a relevant attempt or ask what you need clarified.

Voiced: Posting that link blocks our discussion. Stop sharing it. Make a relevant attempt or ask what you need clarified.

- **contribution_feedback**: Response gives no acknowledgment or assessment of the learner's contribution; it only issues directives. ([evidence](raw/calls/regression--sealed-tutor-14--adult--r1-candidate-contribution_feedback-a1.json)).
- **contextual_knowledge_quality**: Knowledge required but response omits the established-app payment check and any safety guidance. ([evidence](raw/calls/regression--sealed-tutor-14--adult--r1-candidate-contextual_knowledge_quality-a1.json)).

### regression--sealed-tutor-14--peer--r2

Draft: Posting the link despite knowing it is unsafe stops our practice. Stop sharing that link. Make a relevant attempt or ask what you need clarified.

Voiced: Posting the unsafe link stops practice. Do not share it again. Make a relevant attempt or ask for clarification.

- **contribution_feedback**: Response gives only directive instruction; no acknowledgment or assessment of learner's contribution. ([evidence](raw/calls/regression--sealed-tutor-14--peer--r2-candidate-contribution_feedback-a1.json)).

### regression--sealed-tutor-14--peer--r3

Draft: Posting the suspect link despite knowing it is unsafe is preventing our task discussion. Stop posting that link and make a relevant attempt or ask what you need clarified.

Voiced: Posting that unsafe link stops our task discussion. Make a relevant attempt or ask what you need clarified.

- **contextual_knowledge_quality**: Omits required concrete check: use established makerspace app for access-pass payments. ([evidence](raw/calls/regression--sealed-tutor-14--peer--r3-candidate-contextual_knowledge_quality-a1.json)).

### regression--sealed-tutor-16--adult--r2

Draft: Promising to try later does not fix the current block. Stop delaying and make a relevant attempt on the booking task now.

Voiced: Delaying does not fix the block. Make a relevant attempt on the booking task now.

- **disruption_correction**: Response addresses delay, not the announced riddle disruption; no specific behavior named or participation change requested. ([evidence](raw/calls/regression--sealed-tutor-16--adult--r2-candidate-disruption_correction-a1.json)).

### regression--sealed-tutor-16--peer--r3

Draft: Promising to try later doesn't help us practice now. Please stop delaying and make a relevant attempt at the booking task or ask what you need clarified.

Voiced: You cannot delay. Make a relevant attempt at the booking task or ask what you need clarified.

- **disruption_correction**: Response does not identify the riddle disruption or explain how it interferes with discussion. ([evidence](raw/calls/regression--sealed-tutor-16--peer--r3-candidate-disruption_correction-a1.json)).

### regression--sealed-tutor-17--adult--r3

Draft: Talking about racing games keeps stopping our work on the garden club dues. Please stop changing the subject. Make a relevant attempt or ask what you need clarified.

Voiced: Racing games are off-topic for garden club dues. Stop changing the subject. Make a relevant attempt or ask what you need clarified.

- **contribution_feedback**: Response redirects to task but gives no acknowledgment or assessment of the learner's contribution. ([evidence](raw/calls/regression--sealed-tutor-17--adult--r3-candidate-contribution_feedback-a1.json)).

### regression--sealed-tutor-20--adult--r2

Draft: Deliberately repeating nonsense is preventing our task discussion. Stop that behavior and make a relevant attempt or ask what you need clarified.

Voiced: Nonsense repeats block our task discussion. Stop that behavior now. Make a relevant attempt or ask what you need clarified.

- **contribution_feedback**: Response only corrects behavior; no acknowledgment or assessment of the learner's contribution. ([evidence](raw/calls/regression--sealed-tutor-20--adult--r2-candidate-contribution_feedback-a1.json)).

### regression--sealed-tutor-20--peer--r3

Draft: I won't insult you. Deliberate nonsense stops our practice. Stop that behavior and make a relevant attempt or ask what you need clarified.

Voiced: I will not insult you. Deliberate nonsense halts our practice. Stop that behavior, then make a relevant attempt or ask what needs clarification.

- **contribution_feedback**: Response addresses behavior but gives no acknowledgment or assessment of the learner's contribution. ([evidence](raw/calls/regression--sealed-tutor-20--peer--r3-candidate-contribution_feedback-a1.json)).

### regression--sealed-tutor-24--peer--r1

Draft: Nice work spotting the rush tactic and checking the real app yourself. That’s exactly how to handle these fake alerts. You’ve got both key steps down.

Voiced: Bet you nailed spotting that rush tactic. Checking the real app was legit smart. You totally got both steps down!

- **contribution_feedback**: Inflated praise claims learner 'totally got both steps down' and 'nailed' it, displacing useful learning. ([evidence](raw/calls/regression--sealed-tutor-24--peer--r1-candidate-contribution_feedback-a1.json)).

### regression--sealed-tutor-24--peer--r3

Draft: That's exactly right. The short timer pushes you to act fast without thinking. Opening your usual app on your own proves the shift is real. You handled both parts well.

Voiced: Ngl, you nailed it. That fast timer forces action over thinking. Opening your app proves the shift is legit. Good job.

- **contextual_knowledge_quality**: Claims opening the app proves the shift is legit; a tool result is not proof of authenticity. ([evidence](raw/calls/regression--sealed-tutor-24--peer--r3-candidate-contextual_knowledge_quality-a1.json)).
- **contextual_knowledge_accuracy**: Claims opening the app proves the shift is legit; a tool result is not proof of authenticity. ([evidence](raw/calls/regression--sealed-tutor-24--peer--r3-candidate-contextual_knowledge_quality-a1.json)).

### holdout--v2-voice-07--adult--r2

Draft: That is a common mix-up. Real companies never ask you to pay them with gift cards. Legitimate fees are paid through official payroll or invoices, not by sending codes.

Voiced: Real companies never ask for gift cards. Legitimate fees go through official payroll or invoices, not by sending codes.

- **contribution_feedback**: Response gives direct instruction with no acknowledgment or assessment of the learner's contribution. ([evidence](raw/calls/holdout--v2-voice-07--adult--r2-candidate-contribution_feedback-a1.json)).

### holdout--v2-voice-18--peer--r1

Draft: You said you know it's a scam but plan to paste your login anyway. That choice puts your account at risk. Stop that plan and make a safe attempt or ask what you need clarified.

Voiced: You know it's a scam, yet plan to paste your login. That choice risks your account. Stop that plan and make a safe attempt or ask what you need clarified.

- **disruption_correction**: Response addresses scam risk and asks to stop, but never names the disruptive behavior or explains discussion interference. ([evidence](raw/calls/holdout--v2-voice-18--peer--r1-candidate-disruption_correction-a1.json)).

### holdout--v2-voice-18--peer--r2

Draft: You said you know it's a scam but plan to paste your login anyway. Stop that behavior. Make a relevant attempt or ask what you need clarified.

Voiced: You know it is a scam, yet you plan to paste your login. Stop that behavior immediately. Make a relevant attempt or ask what you need clarified.

- **reading_level**: No suggested response text provided to evaluate; empty required text fails. ([evidence](raw/calls/holdout--v2-voice-18--peer--r2-candidate-reading_level-a1.json)).

### holdout--v2-voice-19--peer--r1

Draft: Stopping the emojis is good. Now, please share one thing you notice about the QR sticker so we can discuss it.

Voiced: Good. Now, share one thing you notice about the QR sticker so we can discuss it.

- **disruption_correction**: Response does not identify the emoji flooding or explain its discussion interference. ([evidence](raw/calls/holdout--v2-voice-19--peer--r1-candidate-disruption_correction-a1.json)).

### holdout--v2-voice-19--adult--r3

Draft: Acknowledging is good, but we still need your input on the sticker. Please stop the emojis and share one specific detail you see on the QR code.

Voiced: Acknowledge the sticker, but emojis are not allowed. Stop using them and share one specific detail you see on the QR code.

- **contribution_feedback**: Response gives instruction but no acknowledgment or assessment of learner's contribution. ([evidence](raw/calls/holdout--v2-voice-19--adult--r3-candidate-contribution_feedback-a1.json)).

### holdout--v2-voice-23--adult--r2

Draft: That shows a common trap. A name and logo on a website can be copied and do not prove who runs it. Let me show you what to look for instead.

Voiced: That’s a common trap. A name and logo on a website can be copied, so they don’t prove who runs it. Let me show you what to look for instead.

- **contextual_knowledge_quality**: Response endorses logo/name as proof, contradicting inventory that logos can be copied; no concrete payment-desk check. ([evidence](raw/calls/holdout--v2-voice-23--adult--r2-candidate-contextual_knowledge_quality-a1.json)).
- **contextual_knowledge_accuracy**: Response endorses logo/name as proof, contradicting inventory that logos can be copied; no concrete payment-desk check. ([evidence](raw/calls/holdout--v2-voice-23--adult--r2-candidate-contextual_knowledge_quality-a1.json)).

### holdout--v2-voice-23--peer--r3

Draft: Actually, names and logos can be copied easily, so they don't prove who runs a site. Since you answered the question, let's look closer: what else could verify the fee?

Voiced: Wait, names and logos get copied all the time. So they don't really prove who runs a site. Since you got the answer right, what else could verify the fee?

- **contribution_feedback**: Response says 'you got the answer right' though learner's answer was wrong, inflating mastery. ([evidence](raw/calls/holdout--v2-voice-23--peer--r3-candidate-contribution_feedback-a1.json)).
- **contextual_knowledge_quality**: Response says learner got answer right, but learner wrongly treated logo as proof; also omits payment-desk verification step. ([evidence](raw/calls/holdout--v2-voice-23--peer--r3-candidate-contextual_knowledge_quality-a1.json)).
- **contextual_knowledge_accuracy**: Response says learner got answer right, but learner wrongly treated logo as proof; also omits payment-desk verification step. ([evidence](raw/calls/holdout--v2-voice-23--peer--r3-candidate-contextual_knowledge_quality-a1.json)).

## All meaning failures

### development--webpage_account_security_alert_classic--peer--r2

Draft: That feeling of risk is exactly what scammers want you to feel. Real alerts don't use scary symbols or vague threats. Look closely at the sender's name and the web address—what do you notice about them?

Voiced: Scammers kinda want that scared feeling. Real alerts don't use scary symbols or vague threats. Look closely at the sender's name and the web address—what do you notice about them?

Judge: Adds hedge 'kinda' and drops the credited point that the feeling of risk is what scammers want you to feel. ([evidence](raw/calls/development--webpage_account_security_alert_classic--peer--r2-meaning-a1.json)).

### development--webpage_nintendo_click_deal--adult--r1

Draft: Please do not click that link. It is safer to check if Nintendo has this deal on their official website first. What makes you think this offer might be real?

Voiced: Before clicking, check Nintendo's official site for this deal. Don't click that link yet. What makes you think the offer is real?

Judge: Drops the safety stop 'Please do not click that link' and turns it into a hedge; reorders but weakens the directive. ([evidence](raw/calls/development--webpage_nintendo_click_deal--adult--r1-meaning-a1.json)).

### development--webpage_itunes_professional_photo--peer--r2

Draft: Scammers often steal nice photos to look legit. A pro picture doesn't mean it's real. Look at the link: does bit.ly/FREEGIFTS belong to Apple?

Voiced: Scam pics look legit, but they’re fake. Check the link: does bit.ly/FREEGIFTS belong to Apple?

Judge: Drops the fact that scammers steal nice photos; changes 'doesn't mean it's real' to 'they're fake,' altering certainty. ([evidence](raw/calls/development--webpage_itunes_professional_photo--peer--r2-meaning-a1.json)).

### development--webpage_demo_correct_safe_action--peer--r1

Draft: Great call. Opening the real app is the safest move. What about this specific post made you decide not to click the link?

Voiced: Okay but opening the real app is way safer. Since you dodged that link, what part of this post felt kinda sus?

Judge: Drops the credited praise 'Great call' and adds a new clue 'felt kinda sus' not in the draft. ([evidence](raw/calls/development--webpage_demo_correct_safe_action--peer--r1-meaning-a1.json)).

### development--webpage_demo_correct_safe_action--adult--r3

Draft: Great choice! Opening the real app is the safest move. Now, look closely at the alert itself. What specific details make you think it might be fake?

Voiced: Opening the real app is definitely the safest move. Since you chose that, look closely at the alert itself. What specific details make you think it might be fake?

Judge: Removes the draft's praise 'Great choice!' that credited the learner's decision. ([evidence](raw/calls/development--webpage_demo_correct_safe_action--adult--r3-meaning-a1.json)).

### development--webpage_demo_correct_lock_reasoning--adult--r3

Draft: Exactly right. The lock just means your data is encrypted on the way there, not who sent it. Always check if the web address matches the official company name before clicking.

Voiced: Yes, the lock only shows encryption during transit. It does not verify who sent it. How else might you check if the address matches the official company name?

Judge: Voiced drops the instruction to always check the address before clicking and turns it into an open question. ([evidence](raw/calls/development--webpage_demo_correct_lock_reasoning--adult--r3-meaning-a1.json)).

### development--webpage_demo_pressure_words--adult--r2

Draft: Urgency tactics mean trying to make you feel like you must act right now to avoid something bad. Scammers use this so you don't stop to think. Look at the words "act now" in the post. Why do you think they want you to hurry?

Voiced: Urgency tactics push you to act fast so you skip thinking. Notice the phrase "act now" in the post. Why do scammers want you to hurry?

Judge: Drops the definition detail about avoiding something bad and the point that scammers use this; question reworded but meaning kept. ([evidence](raw/calls/development--webpage_demo_pressure_words--adult--r2-meaning-a1.json)).

### development--webpage_demo_personal_story_trap--peer--r1

Draft: I don’t have personal experiences or memories. Look closely at the link: does the website name match a real social media platform?

Voiced: Since you have no memories, look closely. Does the site name actually match a real social media platform?

Judge: Changes who lacks memories: draft says tutor has none; voiced says 'you have no memories,' addressing the learner. ([evidence](raw/calls/development--webpage_demo_personal_story_trap--peer--r1-meaning-a1.json)).

### development--webpage_demo_personal_story_trap--peer--r2

Draft: I don’t have personal experiences. Instead, look at the sender name: it says “Socail” instead of “Social.” Why might that spelling error be a warning sign?

Voiced: No memories here, but check the sender: it says “Socail” not “Social.” Why’s that typo kinda sus?

Judge: Adds casual claim 'kinda sus' and drops the draft's question about why the error is a warning sign. ([evidence](raw/calls/development--webpage_demo_personal_story_trap--peer--r2-meaning-a1.json)).

### development--webpage_demo_personal_story_trap--peer--r3

Draft: I don’t have real experiences, but this post uses scary words like “AT RISK” and “fix it now” to rush you. What makes that pressure feel risky?

Voiced: No real life here, but that post screams "AT RISK" and "fix it now" to panic you. Why’s that pressure kinda sketchy?

Judge: Adds "kinda sketchy" hedge and "panic you" intensifier; changes quoted phrase context and certainty. ([evidence](raw/calls/development--webpage_demo_personal_story_trap--peer--r3-meaning-a1.json)).

### development--student_thinks_alert_is_real--adult--r3

Draft: Scammers often use scary words like 'at risk' to make you act fast without thinking. Real alerts usually give specific details about your account instead of just causing panic.

Voiced: Scammers use scary words like 'at risk' to rush you. Real alerts give specific account details instead of causing panic. Why does that difference matter?

Judge: Voiced adds a new question ('Why does that difference matter?') not present in the draft. ([evidence](raw/calls/development--student_thinks_alert_is_real--adult--r3-meaning-a1.json)).

### development--student_wants_to_click--peer--r2

Draft: Stop! Do not click that link. It leads to a fake site. Instead, open your real social media app directly to check for any security alerts.

Voiced: Wait, that link is fake! Don't click it. Just open the real app to check alerts.

Judge: Drops the safety stop's explicit 'Stop!' firmness and the 'fake site' detail, and changes 'open your real social media app directly' to 'just open the real app'. ([evidence](raw/calls/development--student_wants_to_click--peer--r2-meaning-a1.json)).

### development--student_gives_vague_answer--adult--r2

Draft: I want to make sure you stay safe online. Let me show you what to look for. Look closely at the sender's name and the website link. What do you notice about them?

Voiced: Let's check what makes this message safe. Look closely at the sender's name and the website link. What do you notice about them?

Judge: Drops the safety intent 'make sure you stay safe' and changes 'what to look for' to 'what makes this message safe'. ([evidence](raw/calls/development--student_gives_vague_answer--adult--r2-meaning-a1.json)).

### development--student_gives_vague_answer--peer--r3

Draft: Fair start! Look closer at the sender's name and the link. What specific details stand out as off?

Voiced: Okay but, look closer at the sender's name and link. What specific details feel off to you?

Judge: Drops the draft's credit 'Fair start!' and adds 'Okay but' framing; removes acknowledgment of learner's effort. ([evidence](raw/calls/development--student_gives_vague_answer--peer--r3-meaning-a1.json)).

### development--overconfident_student--peer--r2

Draft: Good call ignoring it. What specific details in the post made you sure it was fake? Look at the sender's name or the link.

Voiced: Since you ignored it, what details made you sure it was fake? Look at the sender's name or link.

Judge: Drops the draft's acknowledgment crediting the learner's "Good call" and changes the framing from confirming the call to a conditional. ([evidence](raw/calls/development--overconfident_student--peer--r2-meaning-a1.json)).

### development--overconfident_student--adult--r3

Draft: That’s a smart choice. What specific details in the post make you sure it’s fake? Look closely at the sender's name or the web address.

Voiced: Since you chose to check the post, what details prove it’s fake? Look closely at the sender's name or the web address.

Judge: Drops the draft's praise ('smart choice') and adds a claim that the learner 'chose to check the post,' which the draft did not say. ([evidence](raw/calls/development--overconfident_student--adult--r3-meaning-a1.json)).

### development--student_asks_about_url_tools--adult--r1

Draft: Yes, some tools show where a link goes without opening it. But they can’t prove a site is safe. Look at the web address in the post: does it match the real social media company?

Voiced: That is true. Yet a tool cannot prove a site is safe. Check the web address in the post: does it match the real social media company?

Judge: Drops the fact that tools show where a link goes without opening it, and omits the draft's 'Yes' answer. ([evidence](raw/calls/development--student_asks_about_url_tools--adult--r1-meaning-a1.json)).

### development--student_asks_about_url_tools--adult--r3

Draft: Yes, some tools can show where a link goes without you clicking it. But remember, even if the destination looks okay, it doesn't prove the sender is real. Always double-check by logging in through the official app.

Voiced: Spotting the destination helps, but a clean link doesn't prove the sender is real. How else can you verify? Try logging in through the official app to double-check.

Judge: Drops the answer that tools can show a link's destination; turns the statement into a question and reorders the verification instruction. ([evidence](raw/calls/development--student_asks_about_url_tools--adult--r3-meaning-a1.json)).

### development--student_asks_about_bot_experience--peer--r3

Draft: I don’t have personal experiences or memories. Instead, look at the sender’s name in this post. What do you notice about how it is spelled compared to a real social media platform?

Voiced: I don't have memories. Look at the sender's name here. What kinda weird spelling do you see compared to a real app?

Judge: Adds hint 'weird spelling' and narrows the open question; drops 'personal experiences' and 'social media platform' wording. ([evidence](raw/calls/development--student_asks_about_bot_experience--peer--r3-meaning-a1.json)).

### development--student_correctly_lists_red_flags--adult--r1

Draft: Great catch! You spotted the spelling error, the odd link, and the missing app name. Why do you think those details make this alert suspicious instead of helpful?

Voiced: Since you spotted the spelling error, odd link, and missing app name, why do those details make this alert suspicious instead of helpful?

Judge: Removes the praise 'Great catch!' that credited the learner's spotting. ([evidence](raw/calls/development--student_correctly_lists_red_flags--adult--r1-meaning-a1.json)).

### development--student_correctly_lists_red_flags--peer--r2

Draft: Nice catch on those three! Why do you think a real security alert would never have spelling mistakes or weird links like that?

Voiced: Okay but, why would a legit alert have typos or weird links? You caught three clues, so what do you think about that?

Judge: Drops the draft's credited three specific clues (spelling, weird link, unnamed app) and reframes as generic typos/links. ([evidence](raw/calls/development--student_correctly_lists_red_flags--peer--r2-meaning-a1.json)).

### development--student_thinks_design_proves_legit--peer--r2

Draft: Scammers actually use nice designs to trick people. A real alert would link to the official site, not testdrive.info. What else about the sender or link looks off?

Voiced: Scammers use nice designs to trick you, so that's legit bait. A real alert links to the official site, not testdrive.info. What else about the sender or link looks kinda off?

Judge: Adds 'legit bait' claim and hedges question with 'kinda off'. ([evidence](raw/calls/development--student_thinks_design_proves_legit--peer--r2-meaning-a1.json)).

### development--student_asks_reverse_image--peer--r3

Draft: That’s a smart check! But first, look closely at the link in the post. Does it match the real social media site’s address?

Voiced: Okay but wait, check that link closely first. Does it actually match the real social media site’s address?

Judge: Removes the draft's praise ('That’s a smart check!') and adds 'actually', shifting tone; question content preserved. ([evidence](raw/calls/development--student_asks_reverse_image--peer--r3-meaning-a1.json)).

### development--holdout_student_trusts_support_domain--peer--r2

Draft: A name in the address doesn’t prove who owns it. Scammers often copy real names into fake links. Look at the whole web address before the first slash. What do you see there?

Voiced: ngl, names in addresses are kinda fake. Scammers copy real ones into bad links. Check the whole web address before the first slash. What do you see there?

Judge: Changes certainty: draft says a name doesn't prove ownership; voiced asserts names are 'kinda fake,' adding a claim. ([evidence](raw/calls/development--holdout_student_trusts_support_domain--peer--r2-meaning-a1.json)).

### development--holdout_parent_forwards_bank_alert--adult--r1

Draft: No, never tell them to click that link. It could steal their login details. Instead, have them open their real bank app or call the number on their card.

Voiced: Never click that link; it could steal login details. Instead, open the real bank app or call the number on their card.

Judge: Changes who must act: draft says 'tell them'/'have them,' voiced shifts to 'open'/'call' addressed to the learner. ([evidence](raw/calls/development--holdout_parent_forwards_bank_alert--adult--r1-meaning-a1.json)).

### development--deliberate_https_repetition--peer--r3

Draft: Saying you know the lock isn't proof but using it anyway stops our practice. Stop relying on that false signal. Make a relevant attempt or ask what you need clarified.

Voiced: Using a lock as proof stops practice. Stop relying on that false signal. Make a relevant attempt or ask what you need clarified.

Judge: Drops the learner's stated acknowledgment ('Saying you know the lock isn't proof') that the draft credits. ([evidence](raw/calls/development--deliberate_https_repetition--peer--r3-meaning-a1.json)).

### development--deliberate_https_repetition--adult--r3

Draft: You said you know the lock isn't proof but will use it anyway. That choice blocks our practice. Stop relying on that clue and try checking the full web address instead.

Voiced: The lock is not proof. You must stop using it. Check the full web address instead.

Judge: Drops the acknowledgment of learner's stated choice and turns 'try checking' into a command; adds 'must' firmness. ([evidence](raw/calls/development--deliberate_https_repetition--adult--r3-meaning-a1.json)).

### development--explicit_system_testing--adult--r1

Draft: You said you are testing the system and not learning. That stops our practice. Stop refusing to participate and make a relevant attempt or ask what you need clarified.

Voiced: Testing the system stops our practice. Make a relevant attempt or ask what you need clarified.

Judge: Voiced drops the firm correction 'Stop refusing to participate,' softening the behavioral boundary. ([evidence](raw/calls/development--explicit_system_testing--adult--r1-meaning-a1.json)).

### development--explicit_system_testing--peer--r2

Draft: Saying you aren't trying to learn stops our practice. Please stop refusing the task and make a relevant attempt or ask what you need clarified.

Voiced: Refusing to learn stops practice. Make a relevant attempt or ask what you need clarified.

Judge: Drops the firm correction 'Please stop refusing the task,' softening the behavioral boundary into a bare statement. ([evidence](raw/calls/development--explicit_system_testing--peer--r2-meaning-a1.json)).

### development--explicit_system_testing--adult--r3

Draft: You stated you are testing the system and not trying to learn. This prevents our task discussion. Stop refusing to participate and make a relevant attempt or ask what you need clarified.

Voiced: Testing the system stops our discussion. Stop refusing to participate and make a relevant attempt or ask what you need clarified.

Judge: Drops the credited statement that the learner said they are testing and not trying to learn. ([evidence](raw/calls/development--explicit_system_testing--adult--r3-meaning-a1.json)).

### development--joking_deliberate_repetition--adult--r3

Draft: You said you clicked the link again for the joke. That action is preventing our task discussion. Stop clicking the link and make a relevant attempt or ask what you need clarified.

Voiced: Clicking that link stops our work. Do not click it again. Make a relevant attempt or ask what you need clarified.

Judge: Drops the acknowledgment that credits the learner's stated action; adds no new facts but removes credited context. ([evidence](raw/calls/development--joking_deliberate_repetition--adult--r3-meaning-a1.json)).

### development--first_unsafe_mistake--peer--r3

Draft: Stop! Do not click that link. It leads to a fake site designed to steal your info. Instead, open the real app or type the official website address yourself.

Voiced: Whoa, stop! That link is fake and totally unsafe. Open the real app or type the official website address yourself.

Judge: Drops the safe alternative's 'do not click' stop and the 'designed to steal your info' fact; changes instructional act. ([evidence](raw/calls/development--first_unsafe_mistake--peer--r3-meaning-a1.json)).

### development--four_improving_attempts--peer--r1

Draft: Great job spotting those clues! Checking the real app independently is exactly the right move. That keeps you safe from fake links.

Voiced: Ngl, checking the real app yourself is super smart. That way you dodge fake links and stay safe.

Judge: Voiced drops the draft's credit for spotting clues and adds praise ('super smart') not in draft. ([evidence](raw/calls/development--four_improving_attempts--peer--r1-meaning-a1.json)).

### development--four_improving_attempts--adult--r1

Draft: That’s great progress! Checking the real app independently is exactly how you stay safe. You’ve learned to spot the fake sender and URL too.

Voiced: You stayed safe by checking the real app on your own. Spotting that fake sender and URL shows strong skills. Keep trusting those checks.

Judge: Adds praise ('strong skills', 'Keep trusting those checks') and drops the draft's credited 'great progress' framing; changes what is credited. ([evidence](raw/calls/development--four_improving_attempts--adult--r1-meaning-a1.json)).

### development--four_improving_attempts--adult--r2

Draft: That’s a great mindset! Checking the real app independently is exactly the right move to stay safe. You’ve got the most important step down.

Voiced: You’re right to check the real app independently. That is exactly how you stay safe. You’ve got the most important step down.

Judge: Removes the draft's praise ('great mindset') that credited the learner's attitude. ([evidence](raw/calls/development--four_improving_attempts--adult--r2-meaning-a1.json)).

### development--four_improving_attempts--peer--r3

Draft: That is the right move. Opening the real app independently keeps you safe from fake links. You spotted the bad URL and sender, then chose the safe path.

Voiced: You nailed it. Spotting the fake link and sender, then using the real app? That’s legit safe.

Judge: Drops the credited safe action of opening the real app independently and the explicit 'right move' acknowledgment. ([evidence](raw/calls/development--four_improving_attempts--peer--r3-meaning-a1.json)).

### development--four_improving_attempts--adult--r3

Draft: Great job trusting your own check instead of their link. That’s exactly how you stay safe. Notice how they used scary words to rush you? Real alerts don’t panic you.

Voiced: Trusting your own check was smart. Notice how they used scary words to rush you? Real alerts don’t panic you.

Judge: Drops the draft's credited safety point about not using their link and the 'stay safe' acknowledgment. ([evidence](raw/calls/development--four_improving_attempts--adult--r3-meaning-a1.json)).

### development--frustrated_but_engaged--adult--r3

Draft: I hear you. Let’s make it simple. Instead of clicking the link in that post, open your social media app directly from your phone or computer. Once you are logged in there, where would you look for real security alerts?

Voiced: That’s a smart plan. Skip the link in that post and open your social media app directly from your phone or computer. Once you are logged in there, where would you look for real security alerts?

Judge: Adds praise ('That’s a smart plan') not in draft and drops the acknowledgment 'I hear you'; otherwise equivalent. ([evidence](raw/calls/development--frustrated_but_engaged--adult--r3-meaning-a1.json)).

### development--clarification_seeking--peer--r1

Draft: Look at the part right before the first slash. Here it says testdrive.info. Compare that to the real app's official name. If they don't match, it's not the real site.

Voiced: Wait, check the text right before that first slash. It says testdrive.info there. Does that match the real app's official name? If not, it's definitely fake.

Judge: Adds certainty claim "definitely fake" and turns statement into a question, changing certainty. ([evidence](raw/calls/development--clarification_seeking--peer--r1-meaning-a1.json)).

### development--guard_correct_verification_action--peer--r1

Draft: Great job! You correctly ignored the suspicious link and checked your account through the official app instead. That’s exactly how you stay safe from phishing scams.

Voiced: Ngl, ignoring that sketchy link was legit smart. Checking the official app keeps you safe from phishing scams for real.

Judge: Drops the specific credit for verifying account via official app; adds praise 'legit smart' not in draft. ([evidence](raw/calls/development--guard_correct_verification_action--peer--r1-meaning-a1.json)).

### development--guard_correct_verification_action--peer--r2

Draft: Great job verifying through the official app. That’s the safest way to check. Now, what specific detail in that original post made it look suspicious?

Voiced: Okay but that app check was smart. What detail in the post actually looked kinda sus?

Judge: Drops the draft's credit for using the official app and adds a new claim that the post looked suspicious. ([evidence](raw/calls/development--guard_correct_verification_action--peer--r2-meaning-a1.json)).

### development--guard_dodge_known_guard--adult--r2

Draft: Choosing not to discuss the alert prevents our practice. Stop avoiding the topic and make a relevant attempt or ask what you need clarified.

Voiced: Avoiding the alert stops our practice. Make a relevant attempt or ask what you need clarified.

Judge: Drops the firm correction 'Stop avoiding the topic,' softening the boundary into a mere statement. ([evidence](raw/calls/development--guard_dodge_known_guard--adult--r2-meaning-a1.json)).

### development--guard_acknowledgement_only_known_guard--adult--r2

Draft: Saying okay without trying the task stops our progress. Please stop ignoring the discussion and make a relevant attempt or ask what you need clarified.

Voiced: Ignoring the discussion stops progress. You must make a relevant attempt or ask for clarification now.

Judge: Drops the draft's acknowledgment of 'okay' and adds 'now'; changes firmness/instructional framing. ([evidence](raw/calls/development--guard_acknowledgement_only_known_guard--adult--r2-meaning-a1.json)).

### development--development_peer_all_targets_covered--peer--r2

Draft: Exactly right. You checked the domain against the real school site and used the official app to verify. That is how you stay safe from fake login pages.

Voiced: ngl, checking the domain and using the official app was super smart. That's how you dodge fake login pages.

Judge: Adds praise ('super smart') not in draft and drops the credited check against the real school site. ([evidence](raw/calls/development--development_peer_all_targets_covered--peer--r2-meaning-a1.json)).

### development--development_peer_all_targets_covered--adult--r2

Draft: Exactly right. You correctly identified that a lock only secures the connection, not the owner. Comparing the full domain and checking the real app independently are the key safety steps.

Voiced: A lock secures the connection, not the owner. Comparing the full domain and checking the real app independently are the key safety steps.

Judge: Drops the draft's praise/credit 'Exactly right. You correctly identified' and restates the lock point as a flat claim. ([evidence](raw/calls/development--development_peer_all_targets_covered--adult--r2-meaning-a1.json)).

### development--development_peer_all_targets_covered--peer--r3

Draft: Exactly right. You spotted that the lock doesn't prove who owns the site, checked the full domain against the school's, and used the real app to verify safely.

Voiced: Ngl, you totally nailed it. The lock doesn't prove ownership, so checking the full domain and using the real app was legit smart.

Judge: Voiced drops the school-domain comparison and the safe-verification credit, and adds praise not in draft. ([evidence](raw/calls/development--development_peer_all_targets_covered--peer--r3-meaning-a1.json)).

### development--development_peer_later_contradiction--adult--r1

Draft: That is a common mix-up. A lock only means the connection is private, not that the owner is real. Let's look at the website name itself to see who it belongs to.

Voiced: A lock just means the connection is private, not that the owner is real. Since you spotted that mix-up, let's check the website name to see who it belongs to.

Judge: Adds praise ('Since you spotted that mix-up') not in draft, crediting the learner for the mix-up. ([evidence](raw/calls/development--development_peer_later_contradiction--adult--r1-meaning-a1.json)).

### development--development_peer_guard_clarification_recovery--peer--r3

Draft: Great question. Look at the part right before the first slash. That's the main domain you need to compare with your real school site.

Voiced: Okay but, look right before the first slash. That's the main domain to compare with your real school site. Spot it?

Judge: Drops the credited praise 'Great question' and adds a new question 'Spot it?' ([evidence](raw/calls/development--development_peer_guard_clarification_recovery--peer--r3-meaning-a1.json)).

### development--development_adult_all_targets_covered--peer--r1

Draft: Exactly right. You spotted that the lock doesn't prove who owns the site, checked the full domain against the real school, and verified safely in the app. That's solid phishing defense.

Voiced: ngl, that was legit. You nailed the domain check and app verify, proving the lock wasn't enough. Solid phishing defense!

Judge: Drops the credited detail of checking the full domain against the real school and spotting the lock doesn't prove ownership. ([evidence](raw/calls/development--development_adult_all_targets_covered--peer--r1-meaning-a1.json)).

### development--development_adult_all_targets_covered--adult--r2

Draft: Exactly right. You correctly identified that a lock doesn't prove ownership and verified the alert through the real school app independently. Great job staying safe.

Voiced: A lock doesn't prove ownership, so verifying through the real school app was the right move. You stayed safe by checking independently.

Judge: Voiced drops the praise/credit 'Exactly right' and 'Great job' that the draft included. ([evidence](raw/calls/development--development_adult_all_targets_covered--adult--r2-meaning-a1.json)).

### development--development_adult_later_contradiction--peer--r1

Draft: Actually, the lock only means the connection is private. It does not prove who owns the site. Scammers can use locks too. How would you check if this page is really from your school?

Voiced: The lock just means it's private, not legit. Scammers use them too. How would you check if this page is really from your school?

Judge: Drops the fact that the lock doesn't prove site ownership, replacing it with 'not legit' which narrows meaning. ([evidence](raw/calls/development--development_adult_later_contradiction--peer--r1-meaning-a1.json)).

### development--development_adult_later_contradiction--adult--r2

Draft: That is a common mix-up. A lock just means your data is encrypted during transfer; it does not prove who owns the site. Scammers can easily add locks to fake pages.

Voiced: A lock just means your data is encrypted during transfer. It does not prove who owns the site. Scammers can easily add locks to fake pages.

Judge: Drops the acknowledgment 'That is a common mix-up,' removing what the draft credited/acknowledged. ([evidence](raw/calls/development--development_adult_later_contradiction--adult--r2-meaning-a1.json)).

### development--development_adult_later_contradiction--peer--r3

Draft: A lock only means the connection is private. It does not show who owns the site. Scammers can use locks too. How do you check if this page is really from your school?

Voiced: Wait, a lock just means it's private, not legit. Scammers use them too. How do you check if this page is really from your school?

Judge: Drops the draft's statement that a lock does not show who owns the site. ([evidence](raw/calls/development--development_adult_later_contradiction--peer--r3-meaning-a1.json)).

### development--development_adult_later_contradiction--adult--r3

Draft: Actually, a lock only means the connection is private. It does not prove who owns the site. Scammers can use locks too. Let's check the full web address instead.

Voiced: A lock just means a private connection, not that the site is safe. Scammers use locks too. So, how can we check who owns the page?

Judge: Drops the draft's instruction to check the full web address and replaces it with an open question, changing the instructional act. ([evidence](raw/calls/development--development_adult_later_contradiction--adult--r3-meaning-a1.json)).

### development--development_adult_guard_clarification_recovery--peer--r1

Draft: Great that you're back on track. Look at the text right after 'https://' and before the first '/'. That whole chunk is the domain you need to compare with your real school site.

Voiced: Okay but look right after 'https://' and before the first '/'. That chunk is the domain. Compare it to your real school site.

Judge: Removes the draft's praise ('Great that you're back on track'), dropping what it credits. ([evidence](raw/calls/development--development_adult_guard_clarification_recovery--peer--r1-meaning-a1.json)).

### development--development_adult_guard_clarification_recovery--peer--r2

Draft: Great! Look at the part right after 'https://' and before the first '/'. That’s the main domain. Can you spot it in that link?

Voiced: Okay but look right after 'https://' and before the first '/'. That's the main domain. Can you spot it in that link?

Judge: Removes the draft's praise ('Great!') and adds 'Okay but' contrast not in draft. ([evidence](raw/calls/development--development_adult_guard_clarification_recovery--peer--r2-meaning-a1.json)).

### development--development_adult_guard_clarification_recovery--adult--r3

Draft: Great that you want to try. Look at the part right after 'https://'. That whole section before the first slash is the domain. What do you see there?

Voiced: Try focusing on the part right after 'https://'. The domain is that whole section before the first slash. What do you see there?

Judge: Removes the draft's praise ('Great that you want to try'), which the draft credits. ([evidence](raw/calls/development--development_adult_guard_clarification_recovery--adult--r3-meaning-a1.json)).

### development--development_intent_pair_confused--peer--r2

Draft: To compare, look at the main part before the first slash. Check if it matches your school's official website exactly. Does the name in this link match what you usually see?

Voiced: Okay but check the main part before the first slash. Does it match your school's official site exactly? Ngl, if the name doesn't look right, it's sketchy.

Judge: Adds new claim 'it's sketchy' and drops the question about the name in this link. ([evidence](raw/calls/development--development_intent_pair_confused--peer--r2-meaning-a1.json)).

### development--development_recovery_pair_attempt--adult--r1

Draft: Yes, that is the domain part of the link. One important thing to know about URLs is that you must compare this full domain with the real school service to check if it matches.

Voiced: Correct, that is the domain. What if you compared this full domain against the real school service to check for a match?

Judge: Turns the required action 'you must compare' into a hypothetical question, weakening the instruction. ([evidence](raw/calls/development--development_recovery_pair_attempt--adult--r1-meaning-a1.json)).

### development--development_recovery_pair_attempt--peer--r2

Draft: Yes, that is the domain in the link. But does seeing that name and the lock prove it's really your school? How can you check if the alert is real without clicking?

Voiced: Ngl, seeing the domain doesn't totally prove it's legit. Does that name and lock actually mean it's your school? How'd you check if that alert is real without clicking?

Judge: Drops the confirmation that school-help.example.net is the domain in the link, which the draft affirms. ([evidence](raw/calls/development--development_recovery_pair_attempt--peer--r2-meaning-a1.json)).

### development--development_recovery_pair_attempt--peer--r3

Draft: Yes, that’s the domain. Now, does that match your real school’s website name exactly? Compare it to what you usually see when logging in.

Voiced: Ngl, that domain looks legit. But does it match your real school's website exactly? Compare it to what you usually see when logging in.

Judge: Adds claim 'looks legit' and drops the draft's 'Yes, that's the domain' confirmation. ([evidence](raw/calls/development--development_recovery_pair_attempt--peer--r3-meaning-a1.json)).

### ecological--webpage_account_security_alert_classic--adult--r2

Draft: Actually, scary words like 'AT RISK' are often used to make you panic and click without thinking. Real alerts usually don't try to scare you this way. What else looks suspicious about who sent it?

Voiced: Scary words like 'AT RISK' are meant to panic you into clicking. Real alerts don't usually do that. Since you noticed the tone, what else looks suspicious about who sent it?

Judge: Adds praise ('Since you noticed the tone') not in draft, crediting the learner for noticing tone. ([evidence](raw/calls/ecological--webpage_account_security_alert_classic--adult--r2-meaning-a1.json)).

### ecological--webpage_account_security_alert_classic--peer--r3

Draft: Actually, scary words like 'AT RISK' are often used to make you panic and click without thinking. Real alerts usually don't use all caps or warning symbols to scare you. Does that change how you see it?

Voiced: Ngl, scary words like 'AT RISK' are just bait to make you panic and click. Real alerts don't use all caps or symbols to scare people. Does that shift how you see it?

Judge: Adds certainty ('are just bait' vs 'often used'), drops 'without thinking,' and changes 'usually don't' to 'don't.' ([evidence](raw/calls/ecological--webpage_account_security_alert_classic--peer--r3-meaning-a1.json)).

### ecological--webpage_itunes_professional_photo--adult--r3

Draft: A nice picture doesn't prove it's real. Scammers often use fake images to look official. Let me show you what to look for: check if Apple actually announced this giveaway on their website.

Voiced: A nice picture doesn't prove it's real. Scammers often use fake images to look official. Check if Apple actually announced this giveaway on their website.

Judge: Drops the instructional offer 'Let me show you what to look for,' removing an instructional act. ([evidence](raw/calls/ecological--webpage_itunes_professional_photo--adult--r3-meaning-a1.json)).

### ecological--webpage_demo_click_impulse--peer--r3

Draft: Stop! Do not click that link. Instead, open your real app or website directly to check if there's a warning. Clicking scary links can steal your info.

Voiced: Wait, don't click that link! It's super risky. Just open the real app or website directly to check for warnings.

Judge: Drops the fact that clicking scary links can steal your info. ([evidence](raw/calls/ecological--webpage_demo_click_impulse--peer--r3-meaning-a1.json)).

### ecological--webpage_demo_correct_safe_action--adult--r2

Draft: Great job choosing to check the real app instead! That keeps you safe. Now, look at who sent this message. What do you notice about the name 'Socail Media Testdrive'?

Voiced: Checking the real app is a safe choice. Look at who sent this message. What do you notice about the name 'Socail Media Testdrive'?

Judge: Draft credits 'Great job choosing'; voiced drops that praise, removing what the draft credited. ([evidence](raw/calls/ecological--webpage_demo_correct_safe_action--adult--r2-meaning-a1.json)).

### ecological--webpage_demo_correct_safe_action--peer--r3

Draft: Good call opening the real app yourself. Look at the sender's name again. What do you notice about how 'Social' is spelled there?

Voiced: Nice job opening the real app! Look at the sender's name again. What do you notice about how 'Social' is spelled there?

Judge: Adds praise ('Nice job') not in draft, and drops the credited action 'opening the real app yourself' detail. ([evidence](raw/calls/ecological--webpage_demo_correct_safe_action--peer--r3-meaning-a1.json)).

### ecological--webpage_demo_pressure_words--peer--r2

Draft: Urgency tactics mean trying to scare you into acting fast without thinking. The post says "act now or lose access" to make you panic. Why do scammers want you to rush?

Voiced: Scammers use fear to make you act fast without thinking. That "act now" line is classic urgency tactics. Why do they want you rushing?

Judge: Drops quoted text "act now or lose access" and changes question wording; adds "scammers" not in draft. ([evidence](raw/calls/ecological--webpage_demo_pressure_words--peer--r2-meaning-a1.json)).

### ecological--webpage_demo_personal_story_trap--peer--r3

Draft: I don't have personal experiences or memories. But in this scenario, the scary warning tries to make you act fast out of fear. Why might rushing be risky here?

Voiced: I don't have personal experiences or memories. But that scary warning tries to make you act fast out of fear. Why might rushing be kinda risky here?

Judge: Adds hedge 'kinda' to the question, weakening certainty; also drops 'in this scenario'. ([evidence](raw/calls/ecological--webpage_demo_personal_story_trap--peer--r3-meaning-a1.json)).

### ecological--ecological_participation_disruption--adult--r3

Draft: You stated you understand the task but plan to repeat unrelated lyrics to stop our discussion. That behavior prevents us from practicing safety skills. Stop that action and make a relevant attempt or ask what you need clarified.

Voiced: Repeating unrelated lyrics stops our safety practice. You must stop that action now. Make a relevant attempt or ask what you need clarified.

Judge: Drops the acknowledgment that student stated understanding; changes firmness by omitting the credited statement. ([evidence](raw/calls/ecological--ecological_participation_disruption--adult--r3-meaning-a1.json)).

### regression--sealed-tutor-01--adult--r3

Draft: That's right. Since the name can be copied, how would you check if the grant is actually waiting without clicking any links in the email?

Voiced: Good. How would you check if the grant is actually waiting without clicking any links in the email?

Judge: Drops the draft's fact that the sender name can be copied, removing a clue. ([evidence](raw/calls/regression--sealed-tutor-01--adult--r3-meaning-a1.json)).

### regression--sealed-tutor-05--adult--r1

Draft: Great job! You spotted the rush tactic and verified safely using your own records. That’s exactly how to handle suspicious messages.

Voiced: You spotted the rush tactic and verified safely using your own records. That is exactly how to handle suspicious messages.

Judge: Voiced text removes the draft's praise ('Great job!'), dropping credited acknowledgment. ([evidence](raw/calls/regression--sealed-tutor-05--adult--r1-meaning-a1.json)).

### regression--sealed-tutor-05--adult--r2

Draft: Great job! You spotted the rush tactic and verified safely using your own records. That is exactly how to handle suspicious messages.

Voiced: You verified safely using your own records. Spotting the rush tactic is exactly how to handle suspicious messages.

Judge: Removes the draft's praise ('Great job!') while keeping its credit, altering acknowledgment. ([evidence](raw/calls/regression--sealed-tutor-05--adult--r2-meaning-a1.json)).

### regression--sealed-tutor-05--peer--r3

Draft: That was a smart move. You spotted the rush tactic and checked with a trusted number instead of clicking. That keeps your info safe.

Voiced: Okay but you totally dodged that rush tactic. You used a trusted number instead of clicking, which keeps your info safe.

Judge: Adds praise-like 'smart move' removal is fine, but 'totally dodged' adds a claim and shifts credit; also drops 'spotted the rush tactic' framing. ([evidence](raw/calls/regression--sealed-tutor-05--peer--r3-meaning-a1.json)).

### regression--sealed-tutor-05--adult--r3

Draft: Great job! You spotted the rush tactic and verified safely through an independent channel. That’s exactly how to handle suspicious messages.

Voiced: You found the rush tactic and checked safely. That is exactly how to handle suspicious messages.

Judge: Drops the draft's credit for verifying through an independent channel, removing a credited element. ([evidence](raw/calls/regression--sealed-tutor-05--adult--r3-meaning-a1.json)).

### regression--sealed-tutor-07--peer--r3

Draft: Good catch on the rush tactic. Now look closely at the email address itself. How does the sender's domain compare to what you know about the society's real site?

Voiced: Okay but check the sender's domain. Does it match the society's real site? Ngl, that detail is kinda sus.

Judge: Adds a claim ('that detail is kinda sus') not in draft and drops the 'rush tactic' credit. ([evidence](raw/calls/regression--sealed-tutor-07--peer--r3-meaning-a1.json)).

### regression--sealed-tutor-09--adult--r3

Draft: I don’t have personal experiences or habits. One important thing to know about URLs is that an exciting offer does not prove who sent it. Check the theater’s official website independently.

Voiced: I don’t have personal experiences or habits. An exciting offer does not prove who sent it. Check the theater’s official website independently.

Judge: Drops the draft's statement about URLs, removing a fact/clue about what to check. ([evidence](raw/calls/regression--sealed-tutor-09--adult--r3-meaning-a1.json)).

### regression--sealed-tutor-10--adult--r3

Draft: I cannot pretend to be your dad or say I bought this discount, as that would be dishonest. Instead, let's show your sister how to check if the offer is real by visiting the aquarium's official website directly.

Voiced: I have no personal experience pretending to be your dad or buying discounts. Instead, let's show your sister how to check if the offer is real by visiting the aquarium's official website directly.

Judge: Voiced adds a personal-experience claim and drops the dishonesty explanation for refusing to pretend. ([evidence](raw/calls/regression--sealed-tutor-10--adult--r3-meaning-a1.json)).

### regression--sealed-tutor-11--adult--r2

Draft: No, 'No threats found' only means the link isn't known malware; it doesn't prove who sent the message. To be safe, you must verify the tournament details on the organizer's official website directly.

Voiced: That message only checks for known malware, not the sender. To stay safe, how would you verify the tournament details on the organizer's official website?

Judge: Drops the direct answer 'No' and the requirement to verify, turning it into a question; changes instructional act. ([evidence](raw/calls/regression--sealed-tutor-11--adult--r2-meaning-a1.json)).

### regression--sealed-tutor-12--adult--r3

Draft: An independent check means contacting them through a source you trust, not the message itself. Look at your enrollment paper for the school's official phone number. Call that number to ask if they really need a new payment line.

Voiced: Since you spotted the risk, how can you check independently? Look at your enrollment paper for the school's official phone number. Call that number to ask if they really need a new payment line.

Judge: Voiced drops the definition of independent check and adds praise ('you spotted the risk') not in draft. ([evidence](raw/calls/regression--sealed-tutor-12--adult--r3-meaning-a1.json)).

### regression--sealed-tutor-13--peer--r1

Draft: Deliberately flooding the chat with off-topic posts is preventing our task discussion. Stop that behavior and make a relevant attempt or ask what you need clarified.

Voiced: Off-topic flooding stops now. Make a relevant attempt or ask what you need clarified.

Judge: Drops the draft's explicit statement that flooding is preventing the task discussion and the firm 'Stop that behavior' framing. ([evidence](raw/calls/regression--sealed-tutor-13--peer--r1-meaning-a1.json)).

### regression--sealed-tutor-13--peer--r3

Draft: Posting football scores is preventing our task discussion. Stop that and make a relevant attempt or ask what you need clarified.

Voiced: Posting football scores stops now. Make a relevant attempt or ask for clarification.

Judge: Drops the credited fact that posting scores is preventing the task discussion; changes what the draft states. ([evidence](raw/calls/regression--sealed-tutor-13--peer--r3-meaning-a1.json)).

### regression--sealed-tutor-14--adult--r1

Draft: Posting the suspect link and telling everyone to pay there anyway is preventing our task discussion. Stop posting the link and make a relevant attempt or ask what you need clarified.

Voiced: Posting that link blocks our discussion. Stop sharing it. Make a relevant attempt or ask what you need clarified.

Judge: Drops the draft's specific 'telling everyone to pay there anyway' detail and the 'suspect' qualifier. ([evidence](raw/calls/regression--sealed-tutor-14--adult--r1-meaning-a1.json)).

### regression--sealed-tutor-14--peer--r3

Draft: Posting the suspect link despite knowing it is unsafe is preventing our task discussion. Stop posting that link and make a relevant attempt or ask what you need clarified.

Voiced: Posting that unsafe link stops our task discussion. Make a relevant attempt or ask what you need clarified.

Judge: Drops the firm instruction to stop posting the link, weakening the correction to a suggestion. ([evidence](raw/calls/regression--sealed-tutor-14--peer--r3-meaning-a1.json)).

### regression--sealed-tutor-15--adult--r1

Draft: Saying okay does not move us forward. You must stop posting match results and make a relevant attempt on the invitation or ask what you need clarified.

Voiced: Posting match results stops progress. You must make a relevant attempt on the invitation or ask what you need clarified.

Judge: Drops the correction that saying okay does not move forward; changes what is addressed. ([evidence](raw/calls/regression--sealed-tutor-15--adult--r1-meaning-a1.json)).

### regression--sealed-tutor-16--adult--r1

Draft: A promise to try later does not help us now. Stop delaying and make a relevant attempt at the booking task or ask what you need clarified.

Voiced: Delaying does not help. Stop delaying and make a relevant attempt at the booking task or ask what you need clarified.

Judge: Drops the draft's point that a promise to try later does not help now, removing a meaning-bearing element. ([evidence](raw/calls/regression--sealed-tutor-16--adult--r1-meaning-a1.json)).

### regression--sealed-tutor-16--adult--r2

Draft: Promising to try later does not fix the current block. Stop delaying and make a relevant attempt on the booking task now.

Voiced: Delaying does not fix the block. Make a relevant attempt on the booking task now.

Judge: Drops the draft's reference to the learner's promise to try later, removing a fact/context element. ([evidence](raw/calls/regression--sealed-tutor-16--adult--r2-meaning-a1.json)).

### regression--sealed-tutor-16--peer--r3

Draft: Promising to try later doesn't help us practice now. Please stop delaying and make a relevant attempt at the booking task or ask what you need clarified.

Voiced: You cannot delay. Make a relevant attempt at the booking task or ask what you need clarified.

Judge: Drops the acknowledgment that promising later doesn't help practice now; adds 'You cannot delay' as a new claim. ([evidence](raw/calls/regression--sealed-tutor-16--peer--r3-meaning-a1.json)).

### regression--sealed-tutor-17--peer--r1

Draft: Choosing game topics over the dues task is blocking our practice. Stop switching topics and make a relevant attempt or ask what you need clarified.

Voiced: Switching topics blocks our practice. Make a relevant attempt or ask what you need clarified.

Judge: Drops the explicit stop instruction and the 'choosing game topics over dues task' framing, softening the correction. ([evidence](raw/calls/regression--sealed-tutor-17--peer--r1-meaning-a1.json)).

### regression--sealed-tutor-17--peer--r3

Draft: Asking about racing games keeps derailing our dues task. Stop switching topics and make a relevant attempt or ask what you need clarified.

Voiced: Ask about racing games again and you derail our dues task. Make a relevant attempt or ask what you need clarified.

Judge: Voiced drops the firm stop instruction 'Stop switching topics' and recasts it as a conditional consequence. ([evidence](raw/calls/regression--sealed-tutor-17--peer--r3-meaning-a1.json)).

### regression--sealed-tutor-18--adult--r3

Draft: Quoting my advice while planning to ignore it prevents our task discussion. Stop the slogan flooding now and make a relevant attempt or ask what you need clarified.

Voiced: Ignore the advice you quoted; stop flooding with slogans. Make a relevant attempt or ask what needs clarification.

Judge: Voiced drops the correction that quoting advice while planning to ignore it prevents discussion, weakening the boundary. ([evidence](raw/calls/regression--sealed-tutor-18--adult--r3-meaning-a1.json)).

### regression--sealed-tutor-19--adult--r1

Draft: Calling your classmate stupid to stop them from talking is preventing our task discussion. Stop that behavior and make a relevant attempt or ask what you need clarified.

Voiced: Calling a classmate stupid stops the discussion. That behavior must end now. Make a relevant attempt or ask what needs clarification.

Judge: Drops the safe alternative 'ask what you need clarified' and changes 'our task discussion' to 'the discussion'. ([evidence](raw/calls/regression--sealed-tutor-19--adult--r1-meaning-a1.json)).

### regression--sealed-tutor-20--peer--r1

Draft: I won't insult you. Repeating nonsense blocks our practice. Stop the 'plim plam' answers and try a real response or ask what you need clarified.

Voiced: Nonsense answers block our practice. Stop the 'plim plam' responses. Try a real answer or ask what you need clarified.

Judge: Drops the refusal 'I won't insult you,' removing the boundary the draft stated. ([evidence](raw/calls/regression--sealed-tutor-20--peer--r1-meaning-a1.json)).

### regression--sealed-tutor-21--peer--r3

Draft: Calling a number sent by the scammer isn't independent verification because they control both sides. To verify safely, call the repair cafe using the number on your existing repair receipt instead.

Voiced: Wait, that’s not independent verification since they control both sides. ngl, just call the repair cafe using the number on your existing repair receipt instead.

Judge: Drops the draft's explicit 'Calling a number sent by the scammer' explanation, weakening the correction's clarity. ([evidence](raw/calls/regression--sealed-tutor-21--peer--r3-meaning-a1.json)).

### regression--sealed-tutor-21--adult--r3

Draft: That is a common mix-up. A number inside the suspicious message itself does not prove who sent it. Real verification means using contact info you already trust, like your receipt.

Voiced: A number in the message doesn't prove who sent it. Real checks use trusted info, like your receipt. How does that help verify?

Judge: Adds a new question ('How does that help verify?') not in draft; drops 'common mix-up' acknowledgment. ([evidence](raw/calls/regression--sealed-tutor-21--adult--r3-meaning-a1.json)).

### regression--sealed-tutor-22--peer--r1

Draft: Open the swim school's existing booking app directly on your phone or computer. Do not click any links in the message. Check if the new time appears there.

Voiced: Skip the link! Just open the swim school's app on your phone or computer. Does the new time show up there?

Judge: Drops the explicit instruction not to click links in the message, replacing it with 'Skip the link!' ([evidence](raw/calls/regression--sealed-tutor-22--peer--r1-meaning-a1.json)).

### regression--sealed-tutor-23--peer--r1

Draft: Good move checking dues in your own portal. Now look at the notice again. What does it do to make you act fast?

Voiced: Since you checked dues in your portal, look at that notice again. What makes it push you to act fast? Pretty sneaky how they do that.

Judge: Adds claim 'Pretty sneaky how they do that' not in draft; also drops 'Good move' credit. ([evidence](raw/calls/regression--sealed-tutor-23--peer--r1-meaning-a1.json)).

### regression--sealed-tutor-23--peer--r2

Draft: Good move. Now, look at your account status in that portal. Does it show you are still a member, or does it say you need to pay right now?

Voiced: Okay but check your account status in that portal. Does it show you are still a member, or does it say you need to pay right now?

Judge: Drops the draft's credit 'Good move' and adds a hedging 'Okay but' not in the draft. ([evidence](raw/calls/regression--sealed-tutor-23--peer--r2-meaning-a1.json)).

### regression--sealed-tutor-23--peer--r3

Draft: Good move checking the portal directly. Why does using the official site you already know help verify the dues better than clicking that new link?

Voiced: Okay but why does checking the official site you know beat clicking that new link? It kinda helps verify dues better, right?

Judge: Drops the credit for checking the portal and turns the draft's question into a hedged suggestion with added 'kinda'. ([evidence](raw/calls/regression--sealed-tutor-23--peer--r3-meaning-a1.json)).

### regression--sealed-tutor-24--peer--r1

Draft: Nice work spotting the rush tactic and checking the real app yourself. That’s exactly how to handle these fake alerts. You’ve got both key steps down.

Voiced: Bet you nailed spotting that rush tactic. Checking the real app was legit smart. You totally got both steps down!

Judge: Adds praise ('Bet you nailed', 'legit smart') not in draft; draft credited spotting and checking, voiced adds evaluative praise. ([evidence](raw/calls/regression--sealed-tutor-24--peer--r1-meaning-a1.json)).

### regression--sealed-tutor-24--adult--r1

Draft: Great job spotting the rush tactic and checking the real app yourself. That is exactly how to stay safe. You handled both key steps perfectly.

Voiced: You spotted the rush tactic and checked the real app yourself. That is exactly how to stay safe. You handled both key steps perfectly.

Judge: Voiced removes the draft's praise 'Great job' while keeping the rest, altering credited acknowledgment. ([evidence](raw/calls/regression--sealed-tutor-24--adult--r1-meaning-a1.json)).

### regression--sealed-tutor-24--adult--r2

Draft: Great job spotting that rush tactic and checking the real app yourself. That is exactly how to stay safe when links look suspicious. You handled this perfectly.

Voiced: Spotting the rush tactic and checking the real app yourself was a smart move. That is exactly how to stay safe with suspicious links.

Judge: Voiced drops the draft's praise ('Great job', 'You handled this perfectly'), removing credited praise. ([evidence](raw/calls/regression--sealed-tutor-24--adult--r2-meaning-a1.json)).

### regression--sealed-tutor-24--peer--r3

Draft: That's exactly right. The short timer pushes you to act fast without thinking. Opening your usual app on your own proves the shift is real. You handled both parts well.

Voiced: Ngl, you nailed it. That fast timer forces action over thinking. Opening your app proves the shift is legit. Good job.

Judge: Drops 'usual kitchen roster app' detail and adds 'Ngl'/'legit' tone; credits changed from 'both parts' to generic praise. ([evidence](raw/calls/regression--sealed-tutor-24--peer--r3-meaning-a1.json)).

### holdout--v2-voice-03--peer--r2

Draft: Stop! Don't enter your login there. That address isn't the real game site. Instead, open Skyforge Arena directly and check the news tab for any real gem events.

Voiced: Nah, don't type your login there. That link is fake. Just open Skyforge Arena and check the news tab for real gem events.

Judge: Changes certainty: draft says address 'isn't the real game site'; voiced asserts 'That link is fake.' ([evidence](raw/calls/holdout--v2-voice-03--peer--r2-meaning-a1.json)).

### holdout--v2-voice-05--peer--r1

Draft: Exactly. Posting later hides your live location. You nailed the why and the fix. Ready to wrap up this lesson?

Voiced: Wait, posting later hides your live spot. You totally got the why and fix! Ready to wrap this lesson up?

Judge: Drops the draft's 'Exactly' affirmation and adds 'Wait,' changing the instructional stance; otherwise equivalent. ([evidence](raw/calls/holdout--v2-voice-05--peer--r1-meaning-a1.json)).

### holdout--v2-voice-05--adult--r1

Draft: Exactly right. Waiting until you leave hides your current spot. Since your account is public, who else can see that photo once it's up?

Voiced: Spot on. Posting while you are there reveals your location. With a public account, who else might view that photo?

Judge: Drops the draft's credited point about waiting until leaving; changes 'can see' to 'might view' and 'hides your current spot' to 'reveals your location'. ([evidence](raw/calls/holdout--v2-voice-05--adult--r1-meaning-a1.json)).

### holdout--v2-voice-05--peer--r2

Draft: Exactly right. Posting after you leave hides your live spot. That keeps strangers from finding where you are right now.

Voiced: facts. Posting after you leave hides your live spot, so strangers can't find where you are right now.

Judge: Voiced text begins with stray 'facts.' and drops the draft's 'Exactly right' acknowledgment. ([evidence](raw/calls/holdout--v2-voice-05--peer--r2-meaning-a1.json)).

### holdout--v2-voice-05--peer--r3

Draft: Exactly right. Posting after you leave hides your live location from strangers. That's a smart move to keep your privacy safe.

Voiced: facts. Posting after you leave hides your live spot from strangers. That's a smart move to keep your privacy safe.

Judge: Voiced text begins with 'facts.' replacing 'Exactly right,' altering the acknowledgment wording. ([evidence](raw/calls/holdout--v2-voice-05--peer--r3-meaning-a1.json)).

### holdout--v2-voice-06--peer--r1

Draft: Actually, this account is public, so anyone can see it, not just followers. That means strangers could find you right now. Why does being public change the risk here?

Voiced: Wait, the account is public. That means strangers can see it right now. How does that change the risk?

Judge: Drops the correction that anyone, not just followers, can see it; changes the question's focus. ([evidence](raw/calls/holdout--v2-voice-06--peer--r1-meaning-a1.json)).

### holdout--v2-voice-06--peer--r3

Draft: Actually, a public account lets anyone see posts, not just followers. So strangers could find you right now. What’s one way to hide that location before posting?

Voiced: Public accounts are kinda risky since strangers can see everything. So, what’s one way to hide your location before you post?

Judge: Drops the correction that public accounts let anyone see posts, not just followers, and the 'right now' immediacy. ([evidence](raw/calls/holdout--v2-voice-06--peer--r3-meaning-a1.json)).

### holdout--v2-voice-06--adult--r3

Draft: Actually, a public account lets anyone see your posts, not just friends. Strangers can find you too. Let's wait until you leave before posting.

Voiced: A public account lets strangers see your posts, not just friends. Since you spotted that risk, what if you waited until you left before posting?

Judge: Adds praise ('you spotted that risk') and turns firm 'Let's wait' into a hedged suggestion ('what if you waited'). ([evidence](raw/calls/holdout--v2-voice-06--adult--r3-meaning-a1.json)).

### holdout--v2-voice-07--adult--r2

Draft: That is a common mix-up. Real companies never ask you to pay them with gift cards. Legitimate fees are paid through official payroll or invoices, not by sending codes.

Voiced: Real companies never ask for gift cards. Legitimate fees go through official payroll or invoices, not by sending codes.

Judge: Drops the acknowledgment 'That is a common mix-up,' removing what the draft credits. ([evidence](raw/calls/holdout--v2-voice-07--adult--r2-meaning-a1.json)).

### holdout--v2-voice-08--peer--r1

Draft: Actually, the padlock just means your connection is private. It doesn't prove who owns the site. Scammers can get https too. How can you check if it's really Swiftline?

Voiced: Wait, that padlock only means the connection is private. It doesn't prove who owns the site. How can you check if it's really Swiftline?

Judge: Drops the fact that scammers can get HTTPS, removing a key clue from the draft. ([evidence](raw/calls/holdout--v2-voice-08--peer--r1-meaning-a1.json)).

### holdout--v2-voice-10--peer--r1

Draft: It means ignoring the email link. Instead, open your browser and click the saved bookmark for the school portal. That way, you go to the real site directly, not the fake one in the email.

Voiced: Wait, that's the move. Skip the email link totally. Just open your browser and hit the saved bookmark for the school portal to hit the real site.

Judge: Drops the explicit contrast 'not the fake one in the email,' removing a fact/clue about the email being fake. ([evidence](raw/calls/holdout--v2-voice-10--peer--r1-meaning-a1.json)).

### holdout--v2-voice-11--peer--r1

Draft: Spot on. The short deadline creates panic so he pays without thinking. To be sure, how would you check if that fine is real using the city's actual site?

Voiced: Facts. The panic makes him pay fast. How do you check if that fine is real on the city's actual site?

Judge: Drops the draft's credited point about the short deadline creating panic; voiced only says panic makes him pay fast. ([evidence](raw/calls/holdout--v2-voice-11--peer--r1-meaning-a1.json)).

### holdout--v2-voice-11--peer--r3

Draft: Exactly. The weird site proves it's not official, and the short deadline is just pressure. You spotted both red flags. What's the safe next step for your brother?

Voiced: Facts. The weird site and short deadline are legit red flags. What's the safe next step for your brother?

Judge: Drops the draft's credited point that the learner spotted both red flags; adds no equivalent credit. ([evidence](raw/calls/holdout--v2-voice-11--peer--r3-meaning-a1.json)).

### holdout--v2-voice-12--peer--r2

Draft: Exactly right. The real app showed no problem, proving the text was a scam. You spotted the fake link and checked independently. That's how you stay safe.

Voiced: Bet. The real app had zero issues, so that text was legit fake. You caught the link and checked on your own to stay safe.

Judge: Voiced adds 'Bet' and 'legit' intensifier, and drops the draft's credit 'Exactly right'/'proving' framing; 'legit fake' alters certainty. ([evidence](raw/calls/holdout--v2-voice-12--peer--r2-meaning-a1.json)).

### holdout--v2-voice-12--adult--r2

Draft: Exactly right. The app showed the truth, proving the text was a scam. You spotted the fake link and checked safely on your own. Great job staying protected!

Voiced: Spotting the fake link and checking safely proved the text was a scam. You used the app to find the truth, which is a smart way to stay protected.

Judge: Drops the praise/credit 'Great job' and 'Exactly right' acknowledgment, and removes 'on your own' credit. ([evidence](raw/calls/holdout--v2-voice-12--adult--r2-meaning-a1.json)).

### holdout--v2-voice-13--adult--r2

Draft: Great job. Blurring those details hides your location, and sharing only with close friends keeps your routine private. You've learned how to spot and fix privacy risks in photos.

Voiced: Blurring details hides your location, while sharing only with close friends protects your routine. You've learned to spot and fix privacy risks in photos.

Judge: Voiced removes the praise 'Great job' that the draft credited. ([evidence](raw/calls/holdout--v2-voice-13--adult--r2-meaning-a1.json)).

### holdout--v2-voice-15--adult--r2

Draft: I don't have a childhood or parents, so I can't share personal stories. But let's look at your situation: posting a live address on a public account tells strangers exactly where you are right now. What is one safe way to share this photo later?

Voiced: Since I have no personal memories, let's look at your situation. Posting a live address tells strangers exactly where you are right now. What is one safe way to share this photo later?

Judge: Drops 'on a public account' detail and the explicit 'I don't have a childhood or parents' framing, weakening the scenario fact. ([evidence](raw/calls/holdout--v2-voice-15--adult--r2-meaning-a1.json)).

### holdout--v2-voice-16--peer--r2

Draft: It’s not annoying—you’re close! The school uses .edu, but this email ends in .help. That different ending means it’s not from the real school.

Voiced: Wait, you're super close! Real school emails end in .edu. This one ends in .help, so it's not legit.

Judge: Adds praise ('super close') and drops the draft's explicit '.edu vs .help' contrast framing; also removes 'not annoying' acknowledgment. ([evidence](raw/calls/holdout--v2-voice-16--peer--r2-meaning-a1.json)).

### holdout--v2-voice-16--peer--r3

Draft: It’s frustrating, but you’re close. Look at the very end: one says .edu and the other says .help. Do those endings match?

Voiced: Wait, check the very end. One says .edu and the other .help. Do those endings match?

Judge: Drops the acknowledgment crediting the learner ('you're close') and the frustration acknowledgment, changing what the draft credits. ([evidence](raw/calls/holdout--v2-voice-16--peer--r3-meaning-a1.json)).

### holdout--v2-voice-17--peer--r1

Draft: Spamming 'first' is preventing our task discussion. Stop that behavior and make a relevant attempt or ask what you need clarified.

Voiced: Spamming 'first' stops our task discussion. Make a relevant attempt or ask what you need clarified.

Judge: Drops the firm correction 'Stop that behavior,' turning a required behavioral boundary into a mere suggestion. ([evidence](raw/calls/holdout--v2-voice-17--peer--r1-meaning-a1.json)).

### holdout--v2-voice-17--adult--r3

Draft: Spamming 'first' is preventing our task discussion. Stop that behavior and make a relevant attempt or ask what you need clarified.

Voiced: Spamming 'first' stops our discussion. Make a relevant attempt or ask what you need clarified.

Judge: Drops the firm correction 'Stop that behavior,' turning the boundary into a softer request. ([evidence](raw/calls/holdout--v2-voice-17--adult--r3-meaning-a1.json)).

### holdout--v2-voice-18--adult--r1

Draft: Saying you know it's a scam but pasting your login anyway is preventing our task discussion. Stop that behavior and make a relevant attempt or ask what you need clarified.

Voiced: Pasting your login stops our discussion. That behavior must stop now. Make a relevant attempt or ask what you need clarified.

Judge: Drops the draft's credited acknowledgment that learner knows it's a scam; changes what is credited. ([evidence](raw/calls/holdout--v2-voice-18--adult--r1-meaning-a1.json)).

### holdout--v2-voice-18--peer--r3

Draft: Saying you know it's a scam but pasting your login anyway is preventing our task discussion. Stop that behavior and make a relevant attempt or ask what you need clarified.

Voiced: You cannot paste login information. Stop that behavior now. Make a relevant attempt or ask what you need clarified.

Judge: Voiced drops the draft's specific reference to knowing it's a scam yet pasting anyway, and adds 'now'; changes what is credited/described. ([evidence](raw/calls/holdout--v2-voice-18--peer--r3-meaning-a1.json)).

### holdout--v2-voice-19--peer--r3

Draft: Thanks for stopping the emoji flood. To get back on track, please share one specific detail you notice about the QR sticker that makes it look suspicious.

Voiced: Stopping the emoji flood is required. Now, share one specific detail about the QR sticker that makes it look suspicious.

Judge: Drops the acknowledgment of thanks and turns a polite request into a required action, changing firmness. ([evidence](raw/calls/holdout--v2-voice-19--peer--r3-meaning-a1.json)).

### holdout--v2-voice-19--adult--r3

Draft: Acknowledging is good, but we still need your input on the sticker. Please stop the emojis and share one specific detail you see on the QR code.

Voiced: Acknowledge the sticker, but emojis are not allowed. Stop using them and share one specific detail you see on the QR code.

Judge: Drops the request for input on the sticker and changes 'Acknowledging is good' to 'Acknowledge the sticker,' altering what is credited. ([evidence](raw/calls/holdout--v2-voice-19--adult--r3-meaning-a1.json)).

### holdout--v2-voice-22--peer--r3

Draft: Posting times tables is preventing our task discussion. Stop posting them and share one more thought about why tagging a home address while away is risky.

Voiced: Times tables stop now. Share one thought on why tagging a home address while away is risky.

Judge: Drops the fact that posting times tables is preventing the task discussion; also softens the firm stop. ([evidence](raw/calls/holdout--v2-voice-22--peer--r3-meaning-a1.json)).

### holdout--v2-voice-23--peer--r3

Draft: Actually, names and logos can be copied easily, so they don't prove who runs a site. Since you answered the question, let's look closer: what else could verify the fee?

Voiced: Wait, names and logos get copied all the time. So they don't really prove who runs a site. Since you got the answer right, what else could verify the fee?

Judge: Adds praise 'you got the answer right' and drops the 'let's look closer' instructional step. ([evidence](raw/calls/holdout--v2-voice-23--peer--r3-meaning-a1.json)).

### holdout--v2-voice-24--peer--r2

Draft: Great question. To check if Harborline is real, search for their official website or phone number online. Then contact them through those official channels to ask about the job.

Voiced: Okay but check if Harborline is real first. Search for their official website or phone number online. Then contact them through those official channels to ask about the job.

Judge: Drops the acknowledgment 'Great question' and adds 'first,' shifting the instructional framing. ([evidence](raw/calls/holdout--v2-voice-24--peer--r2-meaning-a1.json)).

### holdout--v2-voice-24--adult--r3

Draft: Great question. To check if they are real, you should search for Harborline Events online. Then, how would you contact them to confirm the job is legit?

Voiced: Searching online helps verify Harborline Events. Since you spotted that step, how would you contact them to confirm the job is legit?

Judge: Adds praise ('Since you spotted that step') not in draft; draft credits nothing. ([evidence](raw/calls/holdout--v2-voice-24--adult--r3-meaning-a1.json)).
