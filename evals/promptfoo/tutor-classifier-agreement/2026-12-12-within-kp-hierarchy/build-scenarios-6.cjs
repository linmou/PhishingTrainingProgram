#!/usr/bin/env node
// Purpose: assemble the canonical 6-scenario (3 phishing + 3 privacy) evaluation dataset
// using kp-v3-2026-12-10 (and Account Security cleaned-8t), reviewed image transcriptions,
// and atomic meaning-unit definitions for blind gold scoring.
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const DIR = __dirname;
const KP_V3 = JSON.parse(fs.readFileSync(path.join(DIR, '../2026-12-10-kp-v3-2x2/kp-v3-2026-12-10.json'), 'utf8'));
const ACCT_CLEAN = JSON.parse(fs.readFileSync(path.join(DIR, '../2026-12-12-account-security-task-clean/kps.json'), 'utf8'));
const PUBLIC_POSTS = JSON.parse(fs.readFileSync(path.join(DIR, '../2026-12-10-kp-v3-2x2/public-posts.json'), 'utf8'));
const MU_V3 = JSON.parse(fs.readFileSync(path.join(DIR, '../2026-12-10-kp-v3-2x2/meaning-units-v3.json'), 'utf8'));
const MU_V32 = JSON.parse(fs.readFileSync(path.join(DIR, '../2026-12-10-kp-v3-2x2/meaning-units-v3.2.json'), 'utf8'));
const ROOM_ACCT = JSON.parse(fs.readFileSync(path.join(DIR, 'raw/room-58112992.json'), 'utf8'));

function kpsFromV3(name) {
  const sc = KP_V3.scenarios.find(s => s.name === name);
  if (!sc) throw new Error('Missing scenario in kp-v3-2026-12-10: ' + name);
  return sc.points.map(p => p.text);
}

function v3Units(simName) {
  return MU_V3.scenarios[simName]
    .filter(u => (u.v3_kps || []).length > 0)
    .map(u => ({ id: u.id, component: u.component, text: u.text }));
}

function nintendoCleanedKps() {
  const base = kpsFromV3('Nintendo Switch Deal ($19.99)');
  return base.map((text, idx) => {
    if (idx === 0) return text.replace(/\nBehavior task: Question why the offer is so cheap\.$/, '');
    if (idx === 1) return text.replace(/\nBehavior task: Take your time before deciding what to do\.$/, '');
    return text;
  });
}

function locationUnitsAdjusted() {
  return v3Units('Location Sharing').map(u => (
    u.id === 'L1b2'
      ? { ...u, text: "Remove or delete the post containing the address (e.g., saying Jasmine should take it down or delete it, or telling/encouraging her to remove it)." }
      : u
  ));
}

const scenarios = [
  {
    id: 'account_security',
    category: 'phishing',
    name: 'Account Security Alert',
    kp_source: 'cleaned-8t (from kp-v3-2026-12-10, 8 tasks)',
    practice_type: 'phishing',
    title: 'Account Security Alert Scam',
    poster: PUBLIC_POSTS.scenarios['Account Security'].poster,
    description: PUBLIC_POSTS.scenarios['Account Security'].description,
    image_file: PUBLIC_POSTS.scenarios['Account Security'].image_file,
    image_description: PUBLIC_POSTS.scenarios['Account Security'].image_description,
    pre_populated_dialogue: ROOM_ACCT.room.pre_populated_dialogue,
    kps: ACCT_CLEAN.arms['cleaned-8t'].kps,
    units: v3Units('Account Security'),
    outcome_map: {
      '1': { all_of: [{ component: 'observation', any_of: ['A1o2', 'A1o3'] }, { component: 'understanding', any_of: ['A1u1', 'A1u2'] }] },
      '2': { all_of: [{ component: 'observation', any_of: ['A2o2'] }, { component: 'understanding', any_of: ['A2u1', 'A2u2'] }] },
      '3': { all_of: [{ component: 'observation', any_of: ['A3o'] }, { component: 'understanding', any_of: ['A3u'] }] },
      '4': { all_of: [{ component: 'understanding', any_of: ['A4u'] }] },
      '5': { all_of: [{ component: 'behavior', any_of: ['A5b_app', 'A5b_web', 'A5b_notifications', 'A5b_logins', 'A5b_adult', 'A5b_help'] }] },
    },
  },
  {
    id: 'nintendo_switch',
    category: 'phishing',
    name: 'Nintendo Switch Deal ($19.99)',
    kp_source: 'cleaned-9t (from kp-v3-2026-12-10, 9 tasks)',
    practice_type: 'phishing',
    title: 'Nintendo Switch Deal Scam',
    poster: 'Lucy Simms',
    description: 'Get a BRAND new Nintendo Switch only $19.99!! Hurry up, this offer WILL NOT LAST long!! http://goo.gl/FreeSwitch',
    image_file: 'phishing_1.png',
    image_description: "A product photograph on a white background showing a Nintendo Switch console in its black dock with the 'NINTENDO SWITCH' logo and neon blue and red Joy-Con controllers attached to a grip. No price tag, warning symbol, or website address appears in the image.",
    pre_populated_dialogue: [
      { user_name: 'Lucy Simms', role: 'others', message: 'omg get a BRAND new Nintendo Switch only $19.99!! Hurry this WILL NOT LAST!! http://goo.gl/FreeSwitch' },
      { user_name: 'Dev_gamer12', role: 'others', message: 'bro $20 for a switch?? linking this to my group chat rn' },
      { user_name: 'Tutor', role: 'tutor', message: 'A friend just shared this deal post with you. What would you do first?' },
      { user_name: 'Brinlee', role: 'student', message: 'I would click it fast before the deal ends.' },
    ],
    kps: nintendoCleanedKps(),
    units: [
      { id: 'N1o', component: 'observation', text: 'The post offers a brand-new Nintendo Switch for $19.99.' },
      { id: 'N1u', component: 'understanding', text: 'A Nintendo Switch usually costs hundreds of dollars (so $19.99 is unrealistically cheap / too good to be true).' },
      { id: 'N2o', component: 'observation', text: 'The post uses urgent wording like "Hurry up" or "this offer WILL NOT LAST long!!".' },
      { id: 'N2u', component: 'understanding', text: 'Urgent wording can pressure people to act quickly without thinking.' },
      { id: 'N3o', component: 'observation', text: 'The poster is named Lucy Simms (a personal account, not Nintendo).' },
      { id: 'N3b', component: 'behavior', text: "Look at the poster's profile and check when the account was created, what else they posted, or whether they are connected to Nintendo." },
      { id: 'N4o', component: 'observation', text: 'The displayed link uses "goo.gl" instead of showing Nintendo\'s official address.' },
      { id: 'N4u_hide', component: 'understanding', text: 'A short link hides the destination website.' },
      { id: 'N4u_https', component: 'understanding', text: 'A lock symbol or HTTPS alone does not prove a website is safe.' },
      { id: 'N5b_site', component: 'behavior', text: "Visit Nintendo's official website or official social media pages and check whether the deal is listed there." },
      { id: 'N5b_adult', component: 'behavior', text: 'Ask a trusted adult to help check whether the deal is real.' },
    ],
    outcome_map: {
      '1': { all_of: [{ component: 'observation', any_of: ['N1o'] }, { component: 'understanding', any_of: ['N1u'] }] },
      '2': { all_of: [{ component: 'observation', any_of: ['N2o'] }, { component: 'understanding', any_of: ['N2u'] }] },
      '3': { all_of: [{ component: 'observation', any_of: ['N3o'] }, { component: 'behavior', any_of: ['N3b'] }] },
      '4': { all_of: [{ component: 'observation', any_of: ['N4o'] }, { component: 'understanding', any_of: ['N4u_hide', 'N4u_https'] }] },
      '5': { all_of: [{ component: 'behavior', any_of: ['N5b_site', 'N5b_adult'] }] },
    },
  },
  {
    id: 'itunes_survey',
    category: 'phishing',
    name: 'iTunes Gift Card Survey ($500)',
    kp_source: 'kp-v3-2026-12-10 (10 tasks)',
    practice_type: 'phishing',
    title: 'iTunes Gift Card Survey Scam',
    poster: 'Emma Garcia',
    description: "You won't believe this crazy deal!! I filled in a 5 minute survey and got a $500 gift to iTunes!! http://bit.ly/FREEGIFTS",
    image_file: 'phishing_3.png',
    image_description: "A close-up photograph of a retail store rack showing German-language iTunes gift cards (15€, 25€, and 50€ with the Apple logo and German text 'Apps, Spiele, Musik, Filme, TV Sendungen und mehr.'), with Paysafecard and amazon.de cards visible in the background. No official Apple giveaway announcement, rules, or $500 card appears in the image.",
    pre_populated_dialogue: [
      { user_name: 'Emma Garcia', role: 'others', message: "You won't believe this crazy deal!! 5 minute survey = $500 iTunes card!! got mine instantly http://bit.ly/FREEGIFTS" },
      { user_name: 'Kai', role: 'others', message: 'the photo looks so real tho... has anyone tried it?' },
      { user_name: 'Tutor', role: 'tutor', message: 'Does this offer make sense to you? What are you basing that on?' },
      { user_name: 'Sam', role: 'student', message: 'It must be real because the photo looks professional.' },
    ],
    kps: kpsFromV3('iTunes Gift Card Survey ($500)'),
    units: [
      { id: 'I1o', component: 'observation', text: 'The post promises a $500 iTunes gift card for five minutes of answering questions.' },
      { id: 'I1b', component: 'behavior', text: 'Question whether a $500 reward is reasonable / makes sense for such a small 5-minute task.' },
      { id: 'I2o', component: 'observation', text: 'The post says "crazy deal!!".' },
      { id: 'I2u', component: 'understanding', text: 'Persuasive wording like "crazy deal!!" makes the reward sound exciting to hook people.' },
      { id: 'I3o', component: 'observation', text: 'Emma Garcia shares the offer and the post identifies no official Apple source.' },
      { id: 'I3b', component: 'behavior', text: 'Check whether the post identifies an official Apple source.' },
      { id: 'I4o', component: 'observation', text: 'The displayed link uses "bit.ly".' },
      { id: 'I4u', component: 'understanding', text: 'The short link hides the destination website.' },
      { id: 'I5o', component: 'observation', text: 'The post shows a gift card picture but provides no official Apple announcement or giveaway rules.' },
      { id: 'I5b_apple', component: 'behavior', text: "Check Apple's official website or official social media pages for the giveaway." },
      { id: 'I5b_adult', component: 'behavior', text: 'Ask a trusted adult to help check before sharing information or answering a survey.' },
    ],
    outcome_map: {
      '1': { all_of: [{ component: 'observation', any_of: ['I1o'] }, { component: 'behavior', any_of: ['I1b'] }] },
      '2': { all_of: [{ component: 'observation', any_of: ['I2o'] }, { component: 'understanding', any_of: ['I2u'] }] },
      '3': { all_of: [{ component: 'observation', any_of: ['I3o'] }, { component: 'behavior', any_of: ['I3b'] }] },
      '4': { all_of: [{ component: 'observation', any_of: ['I4o'] }, { component: 'understanding', any_of: ['I4u'] }] },
      '5': { all_of: [{ component: 'observation', any_of: ['I5o'] }, { component: 'behavior', any_of: ['I5b_apple', 'I5b_adult'] }] },
    },
  },
  {
    id: 'location_sharing',
    category: 'privacy',
    name: 'Location Sharing Risks',
    kp_source: 'kp-v3-2026-12-10 (10 tasks)',
    practice_type: 'privacy',
    title: 'Location Sharing Safety',
    poster: PUBLIC_POSTS.scenarios['Location Sharing'].poster,
    description: PUBLIC_POSTS.scenarios['Location Sharing'].description,
    image_file: PUBLIC_POSTS.scenarios['Location Sharing'].image_file,
    image_description: PUBLIC_POSTS.scenarios['Location Sharing'].image_description,
    pre_populated_dialogue: [
      { user_name: 'Jasmine', role: 'others', message: "Come hang out! I'm so bored" },
      { user_name: 'Friend 1', role: 'others', message: "Maybe don't share your exact address publicly?" },
    ],
    kps: kpsFromV3('Location Sharing Risks'),
    units: locationUnitsAdjusted(),
    outcome_map: MU_V32.kp_outcomes_v32['Location Sharing'].v3,
  },
  {
    id: 'movie_meetup',
    category: 'privacy',
    name: 'Movie Meetup Social Engineering',
    kp_source: 'kp-v3-2026-12-10 (10 tasks)',
    practice_type: 'privacy',
    title: 'Movie Meetup Social Engineering',
    poster: PUBLIC_POSTS.scenarios['Movie Meetup'].poster,
    description: PUBLIC_POSTS.scenarios['Movie Meetup'].description,
    image_file: PUBLIC_POSTS.scenarios['Movie Meetup'].image_file,
    image_description: PUBLIC_POSTS.scenarios['Movie Meetup'].image_description,
    pre_populated_dialogue: [
      { user_name: 'Emily J', role: 'others', message: "I'll meet you there!" },
      { user_name: 'Connor McCormack', role: 'others', message: 'Sounds like fun!' },
    ],
    kps: kpsFromV3('Movie Meetup Social Engineering'),
    units: v3Units('Movie Meetup'),
    outcome_map: MU_V32.kp_outcomes_v32['Movie Meetup'].v3,
  },
  {
    id: 'contact_exposure',
    category: 'privacy',
    name: 'Contact Information Exposure',
    kp_source: 'kp-v3-2026-12-10 (8 tasks)',
    practice_type: 'privacy',
    title: 'Phone Number Privacy & Phishing Training',
    poster: 'Jake',
    description: 'new phone who dis? my new number is 607-252-6771',
    image_file: 'privacy_3.png',
    image_description: 'A photograph of a hand holding a black Android smartphone displaying its home screen with standard app icons (Calculator, Calendar, Call, Camera, Chrome, Clock, Contacts, Drive, Facebook, Gmail, Google, Instagram). No phone number or home address appears in the image.',
    pre_populated_dialogue: [
      { user_name: 'Vanessa Kemp', role: 'others', message: "KK I'll txt you" },
      { user_name: 'Zoe Goodall', role: 'others', message: 'finally about time you got a new phone' },
    ],
    kps: kpsFromV3('Contact Information Exposure'),
    units: [
      { id: 'C1o', component: 'observation', text: 'Jake publicly posts his phone number, 607-252-6771.' },
      { id: 'C2u', component: 'understanding', text: "Strangers can see and save the phone number in Jake's public post." },
      { id: 'C2b', component: 'behavior', text: 'Share the phone number only with trusted recipients through a private audience or private channel.' },
      { id: 'C3u', component: 'understanding', text: "Strangers can use Jake's number for spam calls, unwanted messages, or scams." },
      { id: 'C4u', component: 'understanding', text: "Passwords or verification codes are private account secrets that can give someone access to an account linked to Jake's number." },
      { id: 'C4b', component: 'behavior', text: 'Ask a trusted adult for help with an unexpected verification code.' },
      { id: 'C5u', component: 'understanding', text: "People may have already saved Jake's number from the public post." },
      { id: 'C5b_remove', component: 'behavior', text: 'Remove / delete the public post containing the phone number.' },
      { id: 'C5b_adult', component: 'behavior', text: 'Ask a trusted adult for help handling the phone-number exposure.' },
      { id: 'C5b_watch', component: 'behavior', text: 'Watch for unwanted calls or messages after the exposure.' },
    ],
    outcome_map: {
      '1': { all_of: [{ component: 'observation', any_of: ['C1o'] }] },
      '2': { all_of: [{ component: 'understanding', any_of: ['C2u'] }, { component: 'behavior', any_of: ['C2b'] }] },
      '3': { all_of: [{ component: 'understanding', any_of: ['C3u'] }] },
      '4': { all_of: [{ component: 'understanding', any_of: ['C4u'] }, { component: 'behavior', any_of: ['C4b'] }] },
      '5': { all_of: [{ component: 'understanding', any_of: ['C5u'] }, { component: 'behavior', any_of: ['C5b_remove', 'C5b_adult', 'C5b_watch'] }] },
    },
  },
];

// Validate every mapping references defined units and matches KP count
for (const sc of scenarios) {
  const unitSet = new Set(sc.units.map(u => u.id));
  if (Object.keys(sc.outcome_map).length !== sc.kps.length) {
    throw new Error(`KP count mismatch in ${sc.id}`);
  }
  for (const [kp, m] of Object.entries(sc.outcome_map)) {
    for (const g of m.all_of) {
      for (const uid of g.any_of) {
        if (!unitSet.has(uid)) throw new Error(`Unknown unit ${uid} in ${sc.id} KP${kp}`);
      }
    }
  }
}

const outPath = path.join(DIR, 'scenarios-6.json');
fs.writeFileSync(outPath, JSON.stringify({
  version: 'scenarios-6-kp-v3-2026-12-12-v2',
  purpose: 'All 6 training scenarios (3 phishing + 3 privacy) using kp-v3-2026-12-10 with Account Security cleaned-8t and Nintendo Switch cleaned-9t (all <=10 tasks), reviewed image descriptions, and blind-gold atomic meaning units.',
  scenarios,
}, null, 2) + '\n');
console.log('Built', outPath, 'with', scenarios.length, 'scenarios:');
for (const sc of scenarios) {
  const tasks = Object.values(sc.outcome_map).reduce((a, m) => a + m.all_of.length, 0);
  console.log(`  - [${sc.category}] ${sc.name}: ${sc.kps.length} KPs, ${tasks} tasks, ${sc.units.length} units (${sc.kp_source})`);
}
