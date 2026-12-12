/**
 * Learning targets adapted from General Learning Goals.docx; task labels are canonical.
 * Source SHA-256: fd0a0f49106e1b37795886dc39f974c3e99758e0007df5c2b0ba5d730dd6655b
 * All six teaching scenarios use approved KP v3 (kp-v3-2026-12-10), with Account Security
 * cleaned-8t (8 tasks) and Nintendo Switch cleaned-9t (9 tasks) from scenarios-6-kp-v3-2026-12-12-v2.
 */

export const SCENARIO_TEMPLATES = {
  "Nintendo Switch Deal ($19.99)": {
    detection_areas: [
      "Knowledge Point 1: Check if the deal is too good to be true.\nObservation task: The post offers a brand-new Nintendo Switch for $19.99.\nUnderstanding task: A Nintendo Switch usually costs hundreds of dollars.",
      "Knowledge Point 2: Watch out for messages that rush you.\nObservation task: The post says \"Hurry up\" or \"this offer WILL NOT LAST long!!\".\nUnderstanding task: Urgent wording can pressure people to act quickly.",
      "Knowledge Point 3: Check who shared the deal.\nObservation task: The poster is named Lucy Simms.\nBehavior task: Look at the person's profile and check when the account was created, what else they have posted, and whether they are connected to Nintendo.",
      "Knowledge Point 4: Assess link credibility.\nObservation task: The displayed link uses \"goo.gl\" instead of showing Nintendo's official address.\nUnderstanding task: A short link hides the destination website, and a lock symbol or HTTPS alone does not prove a website is safe.",
      "Knowledge Point 5: Check the deal with the real company.\nBehavior task: Visit Nintendo's official website or official social media pages, and check whether the deal is listed there. You can also ask a trusted adult to help with this check."
    ],
    verification_steps: [] as string[],
    type: 'scam'
  },
  "iTunes Gift Card Survey ($500)": {
    detection_areas: [
      "Knowledge Point 1: Check if the reward makes sense.\nObservation task: The post promises a $500 gift card for five minutes of answering questions.\nBehavior task: Question whether the reward is reasonable for such a small task.",
      "Knowledge Point 2: Recognize persuasive wording.\nObservation task: The post says \"crazy deal!!\".\nUnderstanding task: This wording makes the reward sound exciting.",
      "Knowledge Point 3: Check the source of the offer.\nObservation task: Emma Garcia shares the offer; the post identifies no official Apple source.\nBehavior task: Check whether the post identifies an official source.",
      "Knowledge Point 4: Recognize a hidden link destination.\nObservation task: The displayed link uses \"bit.ly\".\nUnderstanding task: The short link hides the destination website.",
      "Knowledge Point 5: Check whether the company really offers the reward.\nObservation task: The post shows a gift card picture but provides no official Apple announcement or giveaway rules.\nBehavior task: Check Apple's official website and official social media pages for the giveaway, and ask a trusted adult to help you check before sharing information or answering a survey."
    ],
    verification_steps: [] as string[],
    type: 'scam'
  },
  "Account Security Alert": {
    detection_areas: [
      "Knowledge Point 1: Be careful when a message tries to scare you.\nObservation task: The message says \"YOUR ACCOUNT IS AT RISK\" and the image shows a warning triangle.\nUnderstanding task: Alarming words or warning symbols can pressure people to act out of fear.",
      "Knowledge Point 2: Check who sent the warning.\nObservation task: The sender is named \"Socail Media Testdrive\", with \"Social\" misspelled as \"Socail\".\nUnderstanding task: An unfamiliar sender name or a spelling mistake is a reason for suspicion.",
      "Knowledge Point 3: Check whether the warning tells you which account is in danger.\nObservation task: The warning says \"YOUR ACCOUNT IS AT RISK\" without naming a specific account.\nUnderstanding task: A vague account reference is a reason for suspicion.",
      "Knowledge Point 4: Check the website address before trusting it.\nUnderstanding task: The displayed link \"http://testdrive.info/youraccount\" (domain \"testdrive.info\") does not establish that the link belongs to an official social media company.",
      "Knowledge Point 5: Check your account safely.\nBehavior task: Log in through the official app or official website, and check security notifications and recent login activity. If still worried, ask a trusted adult for help or contact the platform's official help center."
    ],
    verification_steps: [] as string[],
    type: 'scam'
  },
  "General Scam Indicators": {
    detection_areas: [
      "Judge whether an offer is plausible: prices or rewards that are too good to be true, and a business reason that does not add up (why would they give this away?).",
      "Identify urgent or pressuring language designed to push quick action before the offer can be checked.",
      "Check the sender and link: generic usernames, missing official branding, and shortened or mismatched URLs do not establish authenticity.",
      "Recognize requests for personal information or passwords as a warning sign, and withhold them until the request is verified.",
      "Verify the offer through an official channel reached independently, such as the company's own website or logging in directly, or ask a trusted adult, before acting."
    ],
    verification_steps: [] as string[],
    type: 'scam'
  },
  "Location Sharing Risks": {
    detection_areas: [
      "Knowledge Point 1: Remove an exposed home address.\nObservation task: Jasmine publicly shares the address, 321 Jefferson Ave.\nBehavior task: Ask Jasmine to remove the post containing her address.",
      "Knowledge Point 2: Remember that photos can reveal where you live.\nObservation task: The picture shows a house with a visible house number.\nUnderstanding task: A house number, house design or nearby landmark in a photo can help people locate a home.\nBehavior task: Before posting a photo, check the background for location clues and hide those clues.",
      "Knowledge Point 3: Choose who receives an invitation.\nObservation task: Jasmine's post says \"come hang out guys\".\nUnderstanding task: A public invitation can reach strangers.\nBehavior task: Share invitations privately with trusted friends.",
      "Knowledge Point 4: Choose how precisely to describe a location.\nUnderstanding task: Jasmine's street address identifies an exact home location.\nBehavior task: Describe a location in general terms."
    ],
    verification_steps: [] as string[],
    type: 'privacy'
  },
  "Movie Meetup Social Engineering": {
    detection_areas: [
      "Knowledge Point 1: Choose location precision.\nObservation task: Ethan names the Regal as his movie destination.\nBehavior task: Describe the destination in general terms in a public update.",
      "Knowledge Point 2: Choose when to publish an outing update.\nObservation task: \"THIS FRIDAY\" announces Ethan's visit in advance.\nUnderstanding task: Announcing a future visit can reveal when someone expects to be away from home.\nBehavior task: Publish the outing update after leaving.",
      "Knowledge Point 3: Choose time precision.\nObservation task: Ethan gives the meetup time as \"at 8\".\nBehavior task: Describe the meetup time approximately in a public update.",
      "Knowledge Point 4: Choose who receives your plans.\nObservation task: Ethan's post says \"Meet me there\".\nUnderstanding task: A public invitation can reach strangers.\nBehavior task: Share meetup plans privately with trusted people."
    ],
    verification_steps: [] as string[],
    type: 'privacy'
  },
  "Contact Information Exposure": {
    detection_areas: [
      "Knowledge Point 1: Recognize exposed contact information.\nObservation task: Jake publicly posts his phone number, 607-252-6771.",
      "Knowledge Point 2: Choose who receives your phone number.\nUnderstanding task: Strangers can see and save the number in Jake's public post.\nBehavior task: Share the number with trusted recipients through a private audience or private channel.",
      "Knowledge Point 3: Recognize unwanted contact.\nUnderstanding task: Strangers can use Jake's number for spam calls, unwanted messages or scams.",
      "Knowledge Point 4: Protect account secrets.\nUnderstanding task: Passwords or verification codes can give someone access to an account linked to Jake's number; they are private account information.\nBehavior task: Ask a trusted adult for help with an unexpected verification code.",
      "Knowledge Point 5: Respond to public phone-number exposure.\nUnderstanding task: People may have saved Jake's number from the public post.\nBehavior task: Remove the public post containing the number, ask a trusted adult for help handling the exposure, and watch for unwanted calls or messages."
    ],
    verification_steps: [] as string[],
    type: 'privacy'
  },
};

export type ScenarioTemplate = keyof typeof SCENARIO_TEMPLATES;

export function isScenarioTemplate(value: unknown): value is ScenarioTemplate {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(SCENARIO_TEMPLATES, value);
}

/** Reject invalid template references before materializing a room configuration. */
export function requireScenarioTemplate(value: unknown): ScenarioTemplate {
  if (!isScenarioTemplate(value)) {
    throw new Error(`Unknown or missing scenario reference: ${String(value)}`);
  }
  return value;
}

/** One shared target inventory for every Cyberbullying scenario. */
export const CYBERBULLYING_TARGET_VERSION = 'cyberbullying_doc_20261112';
export const CYBERBULLYING_LEARNING_TARGETS = [
  {
    "key": "recognize_cyberbullying_impact",
    "title": "Knowledge Point 1: Recognize cyberbullying. (Easiest)",
    "description": "Knowledge Point 1: Recognize cyberbullying. (Easiest)\nWhat to understand: Online bullying can hurt people's feelings, make them feel scared or lonely, and make them not want to go online.\nBehavior task: Recognize that these actions are not okay. Don't dismiss them as just a joke if someone is being hurt."
  },
  {
    "key": "show_empathy_support",
    "title": "Knowledge Point 2: Show kindness and support the person being bullied.",
    "description": "Knowledge Point 2: Show kindness and support the person being bullied.\nWhat to understand: The person being bullied may feel sad, embarrassed, scared, or alone.\nBehavior task: Send them a kind private message, such as \"I'm sorry this happened. Are you okay?\" Let them know they are not alone. Offer to help them find a trusted adult."
  },
  {
    "key": "avoid_reinforcing_bullying",
    "title": "Knowledge Point 3: Don't join in or help spread bullying.",
    "description": "Knowledge Point 3: Don't join in or help spread bullying.\nWhat to understand: Even if you don't write the mean message, sharing it or laughing at it can make the bullying worse.\nBehavior task: Don't like, share, forward, or comment on hurtful posts. Don't laugh along or encourage the bully. If it is safe, show that you don't support the behavior."
  },
  {
    "key": "stand_up_constructively",
    "title": "Knowledge Point 4: Speak up calmly without making things worse. (Harder)",
    "description": "Knowledge Point 4: Speak up calmly without making things worse. (Harder)\nWhat to understand: Fighting back with mean words or starting an online argument can make the situation worse.\nBehavior task: If it is safe, respond calmly with a short message, such as \"That's not okay. Please stop.\" Don't insult, threaten, or argue with the bully. If you think speaking up could put you or someone else in danger, don't confront them. Get help from a trusted adult instead."
  },
  {
    "key": "choose_safe_next_step",
    "title": "Knowledge Point 5: Choose a safe next step and get help. (Most advanced)",
    "description": "Knowledge Point 5: Choose a safe next step and get help. (Most advanced)\nWhat to understand: You don't have to solve cyberbullying by yourself. There are safe ways to protect the person being bullied.\nBehavior task:\nSave evidence: Take screenshots of hurtful messages or posts before they disappear. Don't forward or repost them.\nReport: Use the platform's report button to tell the social media company about the bullying.\nBlock: Block the person who is bullying so they cannot keep contacting you.\nGet trusted help: Tell a parent, teacher, school counselor, or another trusted adult. Ask them to help decide what to do next.\nSupport the victim: Continue checking on the person being bullied and remind them that they are not alone."
  }
];
