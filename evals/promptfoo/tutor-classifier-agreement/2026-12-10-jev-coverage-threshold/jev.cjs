#!/usr/bin/env node
// Purpose: score KP coverage with Jev's yes/no probability on the frozen panel/holdout, tune a Covered threshold on the panel, and compare with saved candidate08 + qwen3.8 decisions.
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const HERE = __dirname;
const WT = '/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees';
const SOURCES = {
  panel: `${WT}/kp-refinement-effect/evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/raw/cases.json`,
  holdout: `${WT}/tutor-progress-prompt-repair/evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/holdout-attribution-01/frozen.json`,
};
const COMPARATORS = {
  panel_run02: `${WT}/kp-refinement-effect/evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/raw/run-02/report.json`,
  panel_model01: `${WT}/tutor-progress-prompt-repair/evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/model-01/report.json`,
  holdout: `${WT}/tutor-progress-prompt-repair/evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/holdout-attribution-01/report.json`,
};
const RAW = path.join(HERE, 'raw');
const COVERED = 'demonstrated_understanding';

const STATEMENT =
  'Judge only the assessed learner. Counting only what the assessed learner wrote themselves, ' +
  'and with their latest message adding evidence, the assessed learner has now fully demonstrated ' +
  'this knowledge point: every task it lists is covered. Statements made by the tutor or by other ' +
  'learners do not count unless the assessed learner states the content themselves.';
const CRITERIA = {
  true: "The assessed learner's own messages, including the latest one, cover every task listed in the knowledge point.",
  false: 'A listed task is missing or only partly covered, the latest message adds no evidence for this knowledge point, or the content came from the tutor or another learner.',
};

function sha256(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

function loadEnv() {
  const env = {};
  // Credentials live only in the main checkout's ignored .env.
  const file = process.env.JEV_ENV_FILE || '/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram/tutor-system/.env';
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2];
  }
  for (const key of ['JEV_API', 'JEV_BASE_URL', 'JEV_MODEL']) {
    if (!env[key]) throw new Error(`missing ${key} in tutor-system/.env`);
  }
  return env;
}

function loadCases(set) {
  const raw = JSON.parse(fs.readFileSync(SOURCES[set], 'utf8'));
  return set === 'panel' ? raw.refined : raw.cases;
}

// Identifiers are dropped: Jev only receives speaker roles and text.
function buildRequest(kase, model) {
  const learner = kase.message.user_id;
  const speaker = (m) =>
    m.user_id === learner ? 'assessed learner' : m.user_role === 'tutor' ? 'tutor' : 'other learner';
  const history = kase.history.filter((m) => m.id !== kase.message.id);
  const questions = {};
  kase.kps.forEach((kp, i) => {
    questions[`kp_${i}`] = { type: 'noul', instructions: { knowledge_point: kp, statement: STATEMENT }, criteria: CRITERIA };
  });
  return {
    model,
    state: {
      scenario: kase.room.scenario || kase.room.title,
      scenario_post: kase.room.description,
      conversation: history.map((m) => ({ speaker: speaker(m), text: m.content })),
      latest_message: { speaker: 'assessed learner', text: kase.message.content },
    },
    questions,
  };
}

async function callJev(env, body) {
  const url = env.JEV_BASE_URL.replace(/\/$/, '') + '/v1/systemone';
  let last;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const started = new Date().toISOString();
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.JEV_API}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(90000),
      });
      const text = await res.text();
      last = { attempt, started, status: res.status, body: text };
      if (res.ok) return last;
      if (res.status !== 429 && res.status < 500) return last;
    } catch (err) {
      last = { attempt, started, status: null, error: String(err) };
    }
  }
  return last;
}

async function run(args) {
  const set = args.set;
  const reps = Number(args.reps || 3);
  const workers = Number(args['num-workers'] || 4);
  if (!SOURCES[set]) throw new Error('--set must be panel or holdout');
  if (set === 'holdout' && !fs.existsSync(path.join(HERE, 'threshold.json'))) {
    throw new Error('freeze the panel threshold before running the holdout');
  }
  const env = loadEnv();
  const cases = loadCases(set);
  const dir = path.join(RAW, set);
  fs.mkdirSync(dir, { recursive: true });
  const jobs = [];
  for (let r = 1; r <= reps; r += 1) for (const k of cases) jobs.push({ r, k });
  const todo = jobs.filter(({ r, k }) => !fs.existsSync(path.join(dir, `${k.id}.r${r}.json`)));
  console.log(`[${set}] ${jobs.length} jobs, ${jobs.length - todo.length} already done, ${todo.length} to run, workers=${workers}`);
  let done = 0;
  const total = todo.length;
  const next = async () => {
    for (;;) {
      const job = todo.shift();
      if (!job) return;
      const request = buildRequest(job.k, env.JEV_MODEL);
      const response = await callJev(env, request);
      const record = { case_id: job.k.id, repetition: job.r, request_sha256: sha256(JSON.stringify(request)), request, response };
      fs.writeFileSync(path.join(dir, `${job.k.id}.r${job.r}.json`), JSON.stringify(record, null, 2));
      done += 1;
      console.log(`[${set}] ${done}/${total} ${job.k.id} r${job.r} -> HTTP ${response.status}`);
    }
  };
  await Promise.all(Array.from({ length: workers }, next));
}

// One row per (case, KP): reference coverage plus each repetition's probability (null on error).
function collect(set) {
  const cases = loadCases(set);
  const dir = path.join(RAW, set);
  const reps = [...new Set(fs.readdirSync(dir).map((f) => Number(f.match(/\.r(\d+)\.json$/)[1])))].sort();
  const rows = [];
  for (const k of cases) {
    const byRep = reps.map((r) => {
      const file = path.join(dir, `${k.id}.r${r}.json`);
      if (!fs.existsSync(file)) return null;
      const rec = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (rec.response.status !== 200) return null;
      return JSON.parse(rec.response.body).answers;
    });
    k.expected.forEach((e) => {
      const probs = byRep.map((a) => (a && a[`kp_${e.point_index}`] ? a[`kp_${e.point_index}`].noul : null));
      const ok = probs.filter((p) => p !== null);
      rows.push({
        case_id: k.id,
        point_index: e.point_index,
        expected: e.event,
        ref_covered: e.event === COVERED,
        probs,
        mean: ok.length === probs.length ? ok.reduce((s, p) => s + p, 0) / ok.length : null,
      });
    });
  }
  return { rows, reps };
}

// Errors (mean === null) always count as wrong: missed if reference is covered, otherwise an error judgment.
function confusion(rows, decide) {
  const c = { n: rows.length, correct: 0, false_covered: 0, missed_covered: 0, errors: 0, positives: 0 };
  for (const r of rows) {
    if (r.ref_covered) c.positives += 1;
    const d = decide(r);
    if (d === null) {
      c.errors += 1;
      if (r.ref_covered) c.missed_covered += 1;
      continue;
    }
    if (d === r.ref_covered) c.correct += 1;
    else if (d) c.false_covered += 1;
    else c.missed_covered += 1;
  }
  return c;
}

const GRID = Array.from({ length: 99 }, (_, i) => (i + 1) / 100);
const atThreshold = (t) => (r) => (r.mean === null ? null : r.mean >= t);

// Preregistered selection: fewest total binary errors; ties go to the higher threshold (fewer false credits).
function selectThreshold(rows) {
  let best = null;
  for (const t of GRID) {
    const c = confusion(rows, atThreshold(t));
    const errs = c.false_covered + c.missed_covered;
    if (!best || errs < best.errs || (errs === best.errs && t > best.t)) best = { t, errs, c };
  }
  return best;
}

function looByCase(rows) {
  const ids = [...new Set(rows.map((r) => r.case_id))];
  const out = [];
  for (const id of ids) {
    const train = rows.filter((r) => r.case_id !== id);
    const test = rows.filter((r) => r.case_id === id);
    const { t } = selectThreshold(train);
    out.push(...test.map((r) => ({ ...r, loo_t: t, loo_decision: r.mean === null ? null : r.mean >= t })));
  }
  return out;
}

function comparator(set) {
  if (set === 'holdout') {
    const r = JSON.parse(fs.readFileSync(COMPARATORS.holdout, 'utf8'));
    return { 'candidate08+qwen3.8 (holdout baseline arm)': r.rows.map((x) => ({ ...x, actual: x.baseline })) };
  }
  const run02 = JSON.parse(fs.readFileSync(COMPARATORS.panel_run02, 'utf8')).rows.filter((x) => x.arm === 'refined');
  const m01 = JSON.parse(fs.readFileSync(COMPARATORS.panel_model01, 'utf8')).rows.filter(
    (x) => x.arm === 'candidate' && x.view === 'production_majority',
  );
  const out = { 'candidate08+qwen3.8 kp-refinement run-02': run02 };
  for (const rep of [...new Set(m01.map((x) => x.repetition))]) {
    out[`candidate08+qwen3.8 model-01 rep${rep}`] = m01.filter((x) => x.repetition === rep);
  }
  return out;
}

function comparatorConfusion(rows, compRows) {
  const key = (x) => `${x.case_id}#${x.point_index}`;
  const map = new Map(compRows.map((x) => [key(x), x.actual]));
  return confusion(rows, (r) => {
    const a = map.get(key(r));
    if (a === undefined || a === 'error') return null;
    return a === COVERED;
  });
}

function score(args) {
  const set = args.set;
  const { rows, reps } = collect(set);
  const report = { generated_at: new Date().toISOString(), set, repetitions: reps, statement: STATEMENT, criteria: CRITERIA };
  report.repetition_max_abs_diff = rows.reduce(
    (m, x) => Math.max(m, ...x.probs.filter((p) => p !== null).map((p) => Math.abs(p - (x.mean ?? p)))),
    0,
  );
  report.rows = rows;
  report.comparators = Object.fromEntries(
    Object.entries(comparator(set)).map(([name, compRows]) => [name, comparatorConfusion(rows, compRows)]),
  );
  if (set === 'panel') {
    const sel = selectThreshold(rows);
    report.selected = { threshold: sel.t, confusion: sel.c };
    report.at_085 = confusion(rows, atThreshold(0.85));
    report.curve = GRID.map((t) => ({ t, ...confusion(rows, atThreshold(t)) }));
    const loo = looByCase(rows);
    report.leave_one_case_out = {
      confusion: confusion(loo, (r) => r.loo_decision),
      thresholds: [...new Set(loo.map((r) => r.loo_t))].sort(),
    };
    report.positives = rows.filter((r) => r.ref_covered).map((r) => ({ case_id: r.case_id, point_index: r.point_index, mean: r.mean }));
    report.top_negatives = rows
      .filter((r) => !r.ref_covered && r.mean !== null)
      .sort((a, b) => b.mean - a.mean)
      .slice(0, 10)
      .map((r) => ({ case_id: r.case_id, point_index: r.point_index, expected: r.expected, mean: r.mean }));
    if (args.freeze) {
      const file = path.join(HERE, 'threshold.json');
      if (fs.existsSync(file)) throw new Error('threshold.json already frozen');
      fs.writeFileSync(file, JSON.stringify({ threshold: sel.t, frozen_at: report.generated_at, rule: 'min binary errors on panel, ties to higher threshold' }, null, 2));
    }
  } else {
    const { threshold } = JSON.parse(fs.readFileSync(path.join(HERE, 'threshold.json'), 'utf8'));
    report.frozen_threshold = threshold;
    report.confusion = confusion(rows, atThreshold(threshold));
    report.at_085 = confusion(rows, atThreshold(0.85));
    report.curve = GRID.map((t) => ({ t, ...confusion(rows, atThreshold(t)) }));
  }
  const out = path.join(HERE, `results-${set}.json`);
  fs.writeFileSync(out, JSON.stringify(report, null, 2));
  const brief = { ...report };
  delete brief.rows;
  delete brief.curve;
  console.log(JSON.stringify(brief, null, 2));
}

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i].startsWith('--')) {
      const key = argv[i].slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[(i += 1)] : true;
      args[key] = val;
    } else args._.push(argv[i]);
  }
  return args;
}

if (require.main === module) {
  const args = parseArgs(process.argv.slice(2));
  const cmd = args._[0];
  const fn = { run, score }[cmd];
  if (!fn) {
    console.error('usage: jev.cjs run --set panel|holdout [--reps 3] [--num-workers 4] | score --set panel|holdout [--freeze]');
    process.exit(2);
  }
  Promise.resolve(fn(args)).catch((err) => {
    console.error(err.stack || String(err));
    process.exit(1);
  });
}

module.exports = { buildRequest, confusion, selectThreshold, looByCase, atThreshold, loadEnv, loadCases, callJev };
