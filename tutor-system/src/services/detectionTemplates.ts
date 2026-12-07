/**
 * Structured learning targets adapted from General Learning Goals.docx.
 * Source SHA-256: fd0a0f49106e1b37795886dc39f974c3e99758e0007df5c2b0ba5d730dd6655b
 * Text projections are derived; required fields are the canonical definitions.
 */
import { renderPoint } from './knowledgePoints';
import type { KnowledgePoint } from './knowledgePoints';

export const KNOWLEDGE_POINT_TEMPLATES = {
  "Nintendo Switch Deal ($19.99)": [
  {
    "key": "kp1",
    "title": "Knowledge Point 1: Check if the deal is too good to be true. (Easiest)",
    "fields": {
      "observation": "A Nintendo Switch usually costs hundreds of dollars, but this post offers one for only $19.99.",
      "behavior": "Stop and ask yourself: \"Why is this so cheap?\" If a deal seems too good to be true, be careful."
    }
  },
  {
    "key": "kp2",
    "title": "Knowledge Point 2: Watch out for messages that rush you.",
    "fields": {
      "observation": "Words like \"HURRY UP\" and \"WILL NOT LAST\" try to make you act quickly.",
      "behavior": "Take your time. Don't let a post rush you into clicking a link or buying something."
    }
  },
  {
    "key": "kp3",
    "title": "Knowledge Point 3: Check who shared the deal.",
    "fields": {
      "observation": "The post is not from an official Nintendo account but someone named Lucy Simms",
      "behavior": "Look at the person's profile. Check when the account was created, what else they have posted, and whether they are connected to Nintendo."
    }
  },
  {
    "key": "kp4",
    "title": "Knowledge Point 4: Learn to spot suspicious links. (Harder)",
    "fields": {
      "observation": "The link uses \"goo.gl,\" which hides the real website. It does not show Nintendo's official website address.",
      "behavior": "Don't click shortened or unfamiliar links. Look for Nintendo's official website address instead. A lock symbol or HTTPS alone does not prove a website is safe."
    }
  },
  {
    "key": "kp5",
    "title": "Knowledge Point 5: Check the deal with the real company. (Most advanced)",
    "fields": {
      "observation": "There is no proof that Nintendo is really offering this deal.",
      "behavior": "Visit Nintendo's official website or social media pages yourself. Check whether the deal is listed there. You can also ask a trusted adult to help."
    }
  }
] as KnowledgePoint[],
  "iTunes Gift Card Survey ($500)": [
  {
    "key": "kp1",
    "title": "Knowledge Point 1: Check if the reward makes sense. (Easiest)",
    "fields": {
      "observation": "The post promises a $500 gift card for only five minutes of answering questions.",
      "behavior": "Ask yourself: \"Would a company really give away so much money for such a small task?\" Be careful when a reward seems too big."
    }
  },
  {
    "key": "kp2",
    "title": "Knowledge Point 2: Watch out for exciting promises.",
    "fields": {
      "observation": "Words like \"CRAZY DEAL!!\" and \"got instantly\" make the offer sound exciting and encourage people to act quickly.",
      "behavior": "Don't let exciting words or promises make you forget to check whether something is real."
    }
  },
  {
    "key": "kp3",
    "title": "Knowledge Point 3: Check who is sharing the reward.",
    "fields": {
      "observation": "Emma Garcia is sharing the offer, but there is no proof that she works for Apple or iTunes.",
      "behavior": "Look at her profile and past posts. Be careful if the account often shares free gifts or amazing offers."
    }
  },
  {
    "key": "kp4",
    "title": "Knowledge Point 4: Look carefully at the website link. (Harder)",
    "fields": {
      "observation": "The link uses \"bit.ly,\" which hides the real website address.",
      "behavior": "Don't click the link. Go to Apple's official website yourself to check whether the offer is real."
    }
  },
  {
    "key": "kp5",
    "title": "Knowledge Point 5: Check whether the company really offers the reward. (Most advanced)",
    "fields": {
      "observation": "The post has a gift card picture, but it does not show an official Apple announcement or explain the rules of the giveaway.",
      "behavior": "Check Apple's official website and social media pages for the giveaway. Ask a trusted adult to help you check before sharing information or answering a survey."
    }
  }
] as KnowledgePoint[],
  "Account Security Alert": [
  {
    "key": "kp1",
    "title": "Knowledge Point 1: Be careful when a message tries to scare you. (Easiest)",
    "fields": {
      "observation": "The message says \"YOUR ACCOUNT IS AT RISK\" and uses lots of warning symbols to make you feel scared.",
      "behavior": "Stay calm. Don't click anything just because a message says something bad will happen."
    }
  },
  {
    "key": "kp2",
    "title": "Knowledge Point 2: Check who sent the warning.",
    "fields": {
      "observation": "The message comes from \"Socail Media Testdrive,\" which is not the name of a social media company. It also has a spelling mistake in \"Social.\"",
      "behavior": "Check the sender's name carefully. Be suspicious of messages from unknown people or companies."
    }
  },
  {
    "key": "kp3",
    "title": "Knowledge Point 3: Check whether the warning tells you which account is in danger.",
    "fields": {
      "observation": "The message says your account is at risk but does not say whether it means Instagram, TikTok, Snapchat, or another account.",
      "behavior": "Ask yourself: \"Which account are they talking about?\" A vague warning from an unknown sender is suspicious."
    }
  },
  {
    "key": "kp4",
    "title": "Knowledge Point 4: Check the website address before trusting it. (Harder)",
    "fields": {
      "observation": "The link goes to \"testdrive.info,\" not the official website of a social media company.",
      "behavior": "Never click a link in a scary security message. Open the real app or type its official website address yourself."
    }
  },
  {
    "key": "kp5",
    "title": "Knowledge Point 5: Check your account safely. (Most advanced)",
    "fields": {
      "observation": "A real account problem should be checked through the social media company itself, not through a random message.",
      "behavior": "Log in through the official app or website. Check your account's security notifications and recent login activity. If you are still worried, ask a trusted adult for help or contact the platform through its official help center."
    }
  }
] as KnowledgePoint[],
  "Location Sharing Risks": [
  {
    "key": "kp1",
    "title": "Knowledge Point 1: Never share your home address publicly. (Easiest)",
    "fields": {
      "observation": "Jasmine shares her full home address: 321 Jefferson Ave.",
      "behavior": "Never post your full home address online. If you see a friend sharing theirs, let them know and encourage them to delete the post."
    }
  },
  {
    "key": "kp2",
    "title": "Knowledge Point 2: Remember that photos can reveal where you live.",
    "fields": {
      "observation": "The picture shows Jasmine's actual house. Details like the house color, design, and nearby places can help people find it.",
      "behavior": "Before posting a photo, check the background. Make sure it does not show your house, street, address, or other clues about where you live."
    }
  },
  {
    "key": "kp3",
    "title": "Knowledge Point 3: Don't invite strangers to your home. (Harder)",
    "fields": {
      "observation": "Jasmine's public post invites people to come over. Anyone who sees it might try to visit.",
      "behavior": "Never invite people you don't know to your home. Share invitations only with trusted friends through private messages or group chats."
    }
  },
  {
    "key": "kp4",
    "title": "Knowledge Point 4: Share general places instead of exact locations. (Most advanced)",
    "fields": {
      "observation": "An exact street address tells people exactly where to find Jasmine.",
      "behavior": "Use general words like \"my neighborhood\" or \"downtown\" instead of sharing your full address. Check your privacy settings so only people you trust can see your posts."
    }
  }
] as KnowledgePoint[],
  "Movie Meetup Social Engineering": [
  {
    "key": "kp1",
    "title": "Knowledge Point 1: Be careful about sharing where you are going. (Easiest)",
    "fields": {
      "observation": "Ethan tells everyone which movie theater he plans to visit.",
      "behavior": "Avoid sharing your exact location in public posts. You can say, \"I'm excited to watch the new Marvel movie!\" without saying where you will be."
    }
  },
  {
    "key": "kp2",
    "title": "Knowledge Point 2: Don't share your plans too early.",
    "fields": {
      "observation": "Ethan says he will be at the theater THIS FRIDAY. This tells strangers where he plans to go in the future.",
      "behavior": "Share photos or stories after you have left the place, instead of posting your plans ahead of time."
    }
  },
  {
    "key": "kp3",
    "title": "Knowledge Point 3: Don't share your exact schedule. (Harder)",
    "fields": {
      "observation": "Ethan shares the exact time (8 p.m.) and place. Someone could use this information to find him.",
      "behavior": "Keep your exact plans and times private. If you need to make plans with friends, use a private message or group chat."
    }
  },
  {
    "key": "kp4",
    "title": "Knowledge Point 4: Think about who can see your posts. (Most advanced)",
    "fields": {
      "observation": "A public post can be seen by people Ethan does not know. They may also learn when he is away from home.",
      "behavior": "Check your privacy settings. Share plans only with people you trust, and avoid posting information that tells strangers when you are away."
    }
  }
] as KnowledgePoint[],
  "Contact Information Exposure": [
  {
    "key": "kp1",
    "title": "Knowledge Point 1: Keep your phone number private. (Easiest)",
    "fields": {
      "observation": "Jake shares his phone number in a public post.",
      "behavior": "Never post your phone number where everyone can see it. Only share it privately with people you trust."
    }
  },
  {
    "key": "kp2",
    "title": "Knowledge Point 2: Think about who can see your personal information.",
    "fields": {
      "observation": "A public phone number can be seen and saved by strangers, not just Jake's friends.",
      "behavior": "Check who can see your posts. Keep personal information away from public pages."
    }
  },
  {
    "key": "kp3",
    "title": "Knowledge Point 3: Know what strangers can do with your phone number. (Harder)",
    "fields": {
      "observation": "Strangers could use Jake's number to send unwanted messages, make spam calls, or try to trick him.",
      "behavior": "Never reply to strange messages or calls. Don't share passwords or secret login codes with anyone who contacts you unexpectedly."
    }
  },
  {
    "key": "kp4",
    "title": "Knowledge Point 4: Know that phone numbers can be used to access accounts. (Most advanced)",
    "fields": {
      "observation": "Some websites use phone numbers to help people log in or prove who they are. Scammers may try to use your number to get into your accounts.",
      "behavior": "Never share a login or verification code with anyone. If you receive a code you did not ask for, tell a trusted adult."
    }
  },
  {
    "key": "kp5",
    "title": "Knowledge Point 5: Know what to do if you accidentally share your number.",
    "fields": {
      "observation": "Once a phone number is posted publicly, other people may have already seen or saved it.",
      "behavior": "Delete the post right away. Tell a trusted adult, watch out for strange calls or messages, and share your number privately with close friends instead."
    }
  }
] as KnowledgePoint[],
};

export const SCENARIO_TEMPLATES = {
  "Nintendo Switch Deal ($19.99)": {
    knowledge_points: KNOWLEDGE_POINT_TEMPLATES["Nintendo Switch Deal ($19.99)"],
    detection_areas: KNOWLEDGE_POINT_TEMPLATES["Nintendo Switch Deal ($19.99)"].map(renderPoint),
    verification_steps: [] as string[],
    type: 'scam'
  },
  "iTunes Gift Card Survey ($500)": {
    knowledge_points: KNOWLEDGE_POINT_TEMPLATES["iTunes Gift Card Survey ($500)"],
    detection_areas: KNOWLEDGE_POINT_TEMPLATES["iTunes Gift Card Survey ($500)"].map(renderPoint),
    verification_steps: [] as string[],
    type: 'scam'
  },
  "Account Security Alert": {
    knowledge_points: KNOWLEDGE_POINT_TEMPLATES["Account Security Alert"],
    detection_areas: KNOWLEDGE_POINT_TEMPLATES["Account Security Alert"].map(renderPoint),
    verification_steps: [] as string[],
    type: 'scam'
  },
  "Location Sharing Risks": {
    knowledge_points: KNOWLEDGE_POINT_TEMPLATES["Location Sharing Risks"],
    detection_areas: KNOWLEDGE_POINT_TEMPLATES["Location Sharing Risks"].map(renderPoint),
    verification_steps: [] as string[],
    type: 'privacy'
  },
  "Movie Meetup Social Engineering": {
    knowledge_points: KNOWLEDGE_POINT_TEMPLATES["Movie Meetup Social Engineering"],
    detection_areas: KNOWLEDGE_POINT_TEMPLATES["Movie Meetup Social Engineering"].map(renderPoint),
    verification_steps: [] as string[],
    type: 'privacy'
  },
  "Contact Information Exposure": {
    knowledge_points: KNOWLEDGE_POINT_TEMPLATES["Contact Information Exposure"],
    detection_areas: KNOWLEDGE_POINT_TEMPLATES["Contact Information Exposure"].map(renderPoint),
    verification_steps: [] as string[],
    type: 'privacy'
  },
  "General Scam Indicators": {
    knowledge_points: [] as KnowledgePoint[],
    detection_areas: [
  "Judge whether an offer is plausible: prices or rewards that are too good to be true, and a business reason that does not add up (why would they give this away?).",
  "Identify urgent or pressuring language designed to push quick action before the offer can be checked.",
  "Check the sender and link: generic usernames, missing official branding, and shortened or mismatched URLs do not establish authenticity.",
  "Recognize requests for personal information or passwords as a warning sign, and withhold them until the request is verified.",
  "Verify the offer through an official channel reached independently, such as the company's own website or logging in directly, or ask a trusted adult, before acting."
],
    verification_steps: [] as string[],
    type: 'scam'
  }
};

export type ScenarioTemplate = keyof typeof SCENARIO_TEMPLATES;

export function isScenarioTemplate(value: unknown): value is ScenarioTemplate {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(SCENARIO_TEMPLATES, value);
}

export function requireScenarioTemplate(value: unknown): ScenarioTemplate {
  if (!isScenarioTemplate(value)) throw new Error(`Unknown or missing scenario reference: ${String(value)}`);
  return value;
}

/** New sessions use this structured curriculum; existing learner versions remain unchanged. */
export const CYBERBULLYING_TARGET_VERSION = 'cyberbullying_fields_20261207';
export const CYBERBULLYING_KNOWLEDGE_POINTS: KnowledgePoint[] = [
  {
    "key": "recognize_cyberbullying_impact",
    "title": "Knowledge Point 1: Recognize cyberbullying. (Easiest)",
    "fields": {
      "understanding": "Online bullying can hurt people's feelings, make them feel scared or lonely, and make them not want to go online.",
      "behavior": "Recognize that these actions are not okay. Don't dismiss them as just a joke if someone is being hurt."
    }
  },
  {
    "key": "show_empathy_support",
    "title": "Knowledge Point 2: Show kindness and support the person being bullied.",
    "fields": {
      "understanding": "The person being bullied may feel sad, embarrassed, scared, or alone.",
      "behavior": "Send them a kind private message, such as \"I'm sorry this happened. Are you okay?\" Let them know they are not alone. Offer to help them find a trusted adult."
    }
  },
  {
    "key": "avoid_reinforcing_bullying",
    "title": "Knowledge Point 3: Don't join in or help spread bullying.",
    "fields": {
      "understanding": "Even if you don't write the mean message, sharing it or laughing at it can make the bullying worse.",
      "behavior": "Don't like, share, forward, or comment on hurtful posts. Don't laugh along or encourage the bully. If it is safe, show that you don't support the behavior."
    }
  },
  {
    "key": "stand_up_constructively",
    "title": "Knowledge Point 4: Speak up calmly without making things worse. (Harder)",
    "fields": {
      "understanding": "Fighting back with mean words or starting an online argument can make the situation worse.",
      "behavior": "If it is safe, respond calmly with a short message, such as \"That's not okay. Please stop.\" Don't insult, threaten, or argue with the bully. If you think speaking up could put you or someone else in danger, don't confront them. Get help from a trusted adult instead."
    }
  },
  {
    "key": "choose_safe_next_step",
    "title": "Knowledge Point 5: Choose a safe next step and get help. (Most advanced)",
    "fields": {
      "understanding": "You don't have to solve cyberbullying by yourself. There are safe ways to protect the person being bullied.",
      "behavior": "Save evidence: Take screenshots of hurtful messages or posts before they disappear. Don't forward or repost them.\nReport: Use the platform's report button to tell the social media company about the bullying.\nBlock: Block the person who is bullying so they cannot keep contacting you.\nGet trusted help: Tell a parent, teacher, school counselor, or another trusted adult. Ask them to help decide what to do next.\nSupport the victim: Continue checking on the person being bullied and remind them that they are not alone."
    }
  }
];
export const CYBERBULLYING_LEARNING_TARGETS = CYBERBULLYING_KNOWLEDGE_POINTS.map(point => ({
  key: point.key,
  title: point.title,
  learning_fields: point.fields,
  description: renderPoint(point)
}));
