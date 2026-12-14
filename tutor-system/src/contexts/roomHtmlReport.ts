/** Render the role-filtered room export as a portable, offline report. */
import type { RoomExportData } from './roomExportBuilder';

type ReportEvent = {
  id: string; time: number; kind: string; actor: string; body: string; raw: unknown; flags: string[];
};
const escapeText = (value: unknown): string => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]!));
const json = (value: unknown) => escapeText(JSON.stringify(value, null, 2));
const details = (label: string, value: unknown) => `<details><summary>${escapeText(label)}</summary><pre>${json(value)}</pre></details>`;
const bubble = (value: unknown) => `<div class="bubble">${escapeText(value)}</div>`;
const tag = (value: unknown) => `<span class="tag">${escapeText(value)}</span>`;
const timeOf = (value: string) => Date.parse(value);
const compareTimes = (a: number, b: number) => {
  const left = Number.isFinite(a) ? a : Infinity, right = Number.isFinite(b) ? b : Infinity;
  return left === right ? 0 : left < right ? -1 : 1;
};
const evidenceActor = (method: string) => {
  switch (method) {
    case 'ai_analysis': return 'Classifier evidence';
    case 'tutor_manual': return 'Tutor evidence';
    case 'student_self_assessment': return 'Learner self-assessment';
    default: return method;
  }
};
const clock = (time: number) => Number.isFinite(time) ? new Date(time).toISOString().replace('T', ' ').replace('.000Z', ' UTC') : 'Time unavailable';
const record = (value: unknown): Record<string, unknown> => value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};

/** Word-level LCS, bounded for unusually large pasted messages. */
function wordDiff(before: string, after: string): string {
  const a = before.split(/(\s+)/), b = after.split(/(\s+)/);
  if (a.length * b.length > 250000) return `<del>${escapeText(before)}</del><ins>${escapeText(after)}</ins>`;
  const lengths = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) {
    lengths[i][j] = a[i] === b[j] ? lengths[i + 1][j + 1] + 1 : Math.max(lengths[i + 1][j], lengths[i][j + 1]);
  }
  let i = 0, j = 0, output = '';
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { output += escapeText(a[i++]); j++; }
    else if (i < a.length && (j === b.length || lengths[i + 1][j] >= lengths[i][j + 1])) output += `<del>${escapeText(a[i++])}</del>`;
    else output += `<ins>${escapeText(b[j++])}</ins>`;
  }
  return output;
}

const styles = `
:root{color-scheme:light dark;--bg:#f6f7f9;--panel:#fff;--ink:#1b1f24;--muted:#5d6670;--line:#e2e5ea;--soft:#eef1f5;--student:#2f6fdb;--tutor:#1f9d6b;--llm:#8b5cf6;--kp:#b16a04;--sys:#64748b;--err:#b91c1c;--pending:#d7dce3;--partial:#f5c66b;--covered:#34b27b}
@media(prefers-color-scheme:dark){:root{--bg:#0f1216;--panel:#171b21;--ink:#e6e9ee;--muted:#a6b0bd;--line:#343c46;--soft:#252c35;--student:#8bb1ff;--tutor:#43c891;--llm:#bba4ff;--kp:#f5b343;--sys:#a1afc3;--err:#ff9696;--pending:#39414c;--partial:#a77d2a;--covered:#2a8f62}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:14px/1.5 system-ui,sans-serif}main{max-width:1320px;margin:auto;padding:24px 16px 60px}h1{font-size:24px;margin:0}h2{font-size:15px;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}a{color:var(--student)}.panel{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:14px 16px;margin:16px 0}.muted,small{color:var(--muted)}.kv,.toolbar,.legend{display:flex;flex-wrap:wrap;gap:10px 18px}.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}.stat,.bubble{background:var(--soft);border-radius:8px;padding:9px}.stat b{display:block;font-size:23px}.stat small{display:block}.bubble,.reason{white-space:pre-wrap;overflow-wrap:anywhere;margin:5px 0}.tag{display:inline-block;padding:1px 6px;margin:2px;border:1px solid var(--line);border-radius:4px;font-size:12px}.find{padding:8px 0;border-top:1px solid var(--line)}.flag td:first-child{box-shadow:inset 3px 0 var(--err)}.alert{color:var(--err)}.gate{border-left:3px solid var(--kp);padding:8px;white-space:pre-wrap;background:var(--soft)}.scroll{overflow:auto}table{border-collapse:collapse;width:100%;font-size:13px}th,td{text-align:left;vertical-align:top;padding:8px;border-bottom:1px solid var(--line)}th{color:var(--muted)}.log td:last-child{min-width:350px}.log td:first-child,.delta{white-space:nowrap;font:12px ui-monospace,monospace}.kind{font-weight:700}.k-student .kind{color:var(--student)}.k-tutor .kind{color:var(--tutor)}.k-llm .kind{color:var(--llm)}.k-kp .kind{color:var(--kp)}.k-sys .kind{color:var(--sys)}summary{cursor:pointer;color:var(--muted)}pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:360px;overflow:auto;background:var(--soft);padding:10px;font:12px/1.5 ui-monospace,monospace}details{margin:5px 0}del{background:color-mix(in srgb,var(--err) 18%,transparent)}ins{background:color-mix(in srgb,var(--covered) 25%,transparent)}svg text{fill:var(--muted);font:12px system-ui,sans-serif}.kp th:first-child{min-width:220px}.kp td{min-width:100px;font-size:11px}.cell{border-radius:4px;padding:5px}.pending{background:var(--pending)}.partially_covered{background:var(--partial)}.covered{background:var(--covered)}.changed{outline:2px solid var(--ink)}.hl{outline:2px solid var(--student)}[hidden]{display:none!important}@media print{.toolbar{display:none}details pre{max-height:none}.scroll{overflow:visible}}
`;

// This script operates only on report-owned DOM. Exported text never becomes executable code.
const controls = `
(() => {
  const rows = Array.from(document.querySelectorAll('#log tbody tr'));
  const filters = Array.from(document.querySelectorAll('.kind-filter'));
  const only = document.getElementById('only-flagged');
  function filter() {
    const kinds = new Set(filters.filter(input => input.checked).map(input => input.value));
    let previous = null;
    rows.forEach(row => {
      row.hidden = !kinds.has(row.dataset.kind) || (only.checked && row.dataset.flag !== '1');
      const time = Number(row.dataset.time);
      const valid = row.dataset.time !== '' && Number.isFinite(time);
      row.querySelector('.delta').textContent = !row.hidden && valid && previous !== null ? '+' + ((time - previous) / 1000).toFixed(1) + 's' : '';
      if (!row.hidden && valid) previous = time;
    });
    document.getElementById('visible-count').textContent = rows.filter(row => !row.hidden).length + ' / ' + rows.length + ' events';
  }
  filters.concat([only]).forEach(input => input.addEventListener('change', filter));
  document.addEventListener('click', event => {
    const link = event.target.closest('[data-jump]');
    if (!link) return;
    event.preventDefault();
    const row = document.getElementById(link.dataset.jump);
    if (!row) return;
    filters.forEach(input => { if (input.value === row.dataset.kind) input.checked = true; });
    if (row.dataset.flag !== '1') only.checked = false;
    filter();
    if (row.scrollIntoView) row.scrollIntoView({block:'center'});
    row.classList.add('hl');
    setTimeout(() => row.classList.remove('hl'), 1600);
  });
  filter();
})();`;

export function buildRoomHtmlReport(data: RoomExportData, meta: { title?: string } = {}): string {
  const history = data.learning_progress_history;
  const items = history?.checklists.flatMap(checklist => checklist.items) ?? [];
  const evidence = [...(history?.coverage_evidence ?? [])].sort((a, b) =>
    compareTimes(timeOf(a.timestamp), timeOf(b.timestamp)) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const interactions = data.ai_interactions ?? [];
  const messages = [...data.messages].sort((a, b) => compareTimes(timeOf(a.created_at), timeOf(b.created_at)));
  const scenario = messages.filter(message => message.id.startsWith('prepop-'));
  const conversation = messages.filter(message => !message.id.startsWith('prepop-'));
  const students = conversation.filter(message => message.user_role === 'student');
  const events: ReportEvent[] = [];
  const add = (kind: string, time: number, actor: string, body: string, raw: unknown, flags: string[] = []) => {
    const event = { id: `event-${events.length}`, time, kind, actor, body, raw, flags };
    events.push(event);
    return event;
  };
  const itemEvidence = new Map(items.map(item => [item.id, evidence.filter(row => row.item_id === item.id)]));
  const messageEvents = new Map<string, ReportEvent>();
  for (const message of conversation) {
    const interaction = interactions.find(entry => entry.tutor_message_id === message.id);
    const kind = message.user_role === 'student' ? 'student' : message.user_role === 'tutor' ? 'tutor' : 'sys';
    const feedback = message.feedback_stats;
    const flags = interaction?.tutor_action === 'modified' ? ['Teacher edited a draft'] : [];
    const body = (interaction ? tag(interaction.tutor_action) : '') +
      `<div class="bubble">${interaction ? wordDiff(interaction.ai_suggestion, message.content) : escapeText(message.content)}</div>` +
      (message.public_question ? details('Question', message.public_question) : '') +
      (message.answer_lifecycle ? details('Answer result', message.answer_lifecycle) : '') +
      (message.assessment_event ? details('Assessment result', message.assessment_event) : '') +
      (feedback?.total_feedback_count ? details('Rating snapshot (event times unavailable)', feedback) : '');
    messageEvents.set(message.id, add(kind, timeOf(message.created_at), message.persona_name || message.display_name || message.user_role, body, message, flags));
  }
  const draftCounts = new Map<string, number>();
  for (const entry of interactions) draftCounts.set(entry.parent_message_id, (draftCounts.get(entry.parent_message_id) ?? 0) + 1);
  let previousConfig = '';
  for (const entry of interactions) {
    const reviewTime = timeOf(entry.timestamp);
    const reviewMs = entry.response_time_ms;
    const inferred = typeof reviewMs === 'number' && Number.isFinite(reviewMs) && reviewMs >= 0;
    const shown = inferred ? reviewTime - reviewMs! : reviewTime;
    const provenance = record(entry.generation_provenance);
    const attempts = Array.isArray(provenance.attempts) ? provenance.attempts.map(record) : [];
    const flags: string[] = [];
    if (entry.tutor_action === 'modified' || entry.tutor_action === 'rejected') flags.push(`Teacher ${entry.tutor_action} a draft`);
    if (attempts.some(attempt => attempt.error)) flags.push('Provider attempt recorded an error');
    if (attempts.length > 1) flags.push(`${attempts.length} provider attempts`);
    if ((draftCounts.get(entry.parent_message_id) ?? 0) > 1) flags.push('Multiple reviewed drafts for the same learner message');
    const reason = entry.guard_reason ?? '';
    const gateIndex = reason.indexOf('CONSOLIDATION GATE:');
    const gate = gateIndex >= 0 ? reason.slice(gateIndex) : '';
    // Match the application's gate marker, not free-form claims in model reasoning.
    const blocked = Array.from(gate.matchAll(/blocked for KP ([\d, ]+)/g)).flatMap(match => match[1].split(/[, ]+/).filter(Boolean));
    const parentTime = timeOf(students.find(message => message.id === entry.parent_message_id)?.created_at ?? '');
    for (const number of Array.from(new Set(blocked))) {
      const matches = items.filter(item => item.area_text.match(/Knowledge Point\s+(\d+)/i)?.[1] === number);
      if (Number.isFinite(parentTime) && matches.length === 1 &&
          itemEvidence.get(matches[0].id)?.some(row => row.detection_method === 'ai_analysis' && timeOf(row.timestamp) < parentTime)) {
        flags.push(`Gate blocked KP ${number} with classifier evidence before the parent learner message; evidence does not establish its status at that time`);
      }
    }
    const attemptHtml = entry.generation_provenance ? `<div class="provenance"><h3>Generation attempts</h3>${attempts.map((attempt, index) => {
      const request = record(attempt.request);
      return `<div class="attempt">${tag(`Attempt ${attempt.ordinal ?? index + 1}`)}${attempt.stage ? tag(attempt.stage) : ''}${tag(request.model ?? provenance.model ?? 'Model unavailable')}
        ${attempt.error ? `<div class="alert">${escapeText(attempt.error)}</div>` : ''}
        ${details('Full request messages', request.messages ?? [])}${details('Full request', attempt.request)}${details('Raw output', attempt.output ?? null)}</div>`;
    }).join('') || '<p class="muted">No attempts recorded.</p>'}</div>` : '';
    add('llm', shown, 'Tutor LLM suggestion', tag(`Instruction: ${entry.raw_instruction ?? 'not recorded'}`) +
      tag(`Guard: ${entry.raw_guard_mode ?? 'not recorded'} → ${entry.final_guard_mode ?? 'not recorded'}`) +
      bubble(entry.ai_suggestion) + `<div class="reason">${escapeText(gateIndex >= 0 ? reason.slice(0, gateIndex) : reason)}</div>` +
      (gate ? `<div class="gate">${escapeText(gate)}</div>` : '') +
      `<small>${inferred ? 'Shown time estimated from review timestamp minus recorded review duration.' : 'Shown time unavailable; using recorded review timestamp.'} Review: ${escapeText(clock(reviewTime))}.</small>` + attemptHtml,
      entry, flags);
    if (entry.ai_config_snapshot) {
      const snapshot = JSON.stringify(entry.ai_config_snapshot);
      if (snapshot !== previousConfig) add('sys', reviewTime, 'Config snapshot at review',
        '<small>Recorded with this review; config-change time unavailable.</small>' + details('AI configuration', entry.ai_config_snapshot), entry.ai_config_snapshot);
      previousConfig = snapshot;
    }
  }
  for (const row of evidence) {
    const item = items.find(value => value.id === row.item_id);
    const source = row.message_id ? messageEvents.get(row.message_id) : undefined;
    add('kp', timeOf(row.timestamp), evidenceActor(row.detection_method),
      bubble(item?.area_text ?? row.item_id) + bubble(row.evidence_text) +
      `<div class="reason">${escapeText(row.analysis)}</div>` + tag(`Confidence: ${row.confidence_score}`) +
      tag(row.detection_method) + (source ? `<a href="#${source.id}" data-jump="${source.id}">Evidence message</a>`
        : `<p class="muted">${row.message_id ? `Evidence message unavailable: ${escapeText(row.message_id)}` : 'No linked message recorded.'}</p>`), row);
  }
  events.sort((a, b) => compareTimes(a.time, b.time));
  const labels: Record<string, string> = { student: 'Student', llm: 'LLM suggestion', tutor: 'Teacher sent', kp: 'KP evidence', sys: 'Config / guard / system' };
  const kinds = Object.keys(labels).filter(kind => events.some(event => event.kind === kind));
  const findings = events.flatMap(event => event.flags.map(flag => `<div class="find"><span class="alert">●</span> ${escapeText(flag)} · <a href="#${event.id}" data-jump="${event.id}">jump to row</a></div>`));
  const panel = (title: string, body: string, id = '') => `<section class="panel"${id ? ` id="${id}"` : ''}><h2>${escapeText(title)}</h2>${body}</section>`;
  const stat = (value: unknown, label: string) => `<div class="stat"><b>${escapeText(value)}</b><small>${escapeText(label)}</small></div>`;
  const validEvents = events.filter(event => Number.isFinite(event.time));
  let timeline = '';
  if (validEvents.length) {
    const start = validEvents[0].time, end = validEvents[validEvents.length - 1].time;
    const width = 1100, left = 145, height = kinds.length * 45 + 55;
    const x = (time: number) => left + (time - start) / Math.max(end - start, 1) * (width - left - 20);
    timeline = `<svg role="img" aria-label="Event swimlane timeline" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">` +
      kinds.map((kind, index) => `<text x="4" y="${index * 45 + 30}">${labels[kind]}</text><line x1="${left}" x2="${width}" y1="${index * 45 + 25}" y2="${index * 45 + 25}" stroke="var(--line)"/>`).join('') +
      validEvents.map(event => `<a href="#${event.id}" data-jump="${event.id}"><circle cx="${x(event.time)}" cy="${kinds.indexOf(event.kind) * 45 + 25}" r="6" fill="var(--${event.kind})" stroke="${event.flags.length ? 'var(--err)' : 'var(--panel)'}"><title>${escapeText(`${clock(event.time)} · ${event.actor}`)}</title></circle></a>`).join('') +
      `<text x="${left}" y="${height - 8}">${escapeText(clock(start))}</text><text x="${width - 10}" y="${height - 8}" text-anchor="end">${escapeText(clock(end))}</text></svg>`;
  }
  const matrix = items.length ? `<p class="muted">Evidence available by the end of each learner turn (before the next dated learner message). Outlined cells received evidence during that turn. Records with unavailable times appear after dated records and are excluded from time-based findings and cumulative evidence. Final status and understanding are current snapshots.</p><div class="scroll"><table class="kp"><thead><tr><th>Knowledge point</th>${students.map((student, index) => `<th><a href="#${messageEvents.get(student.id)!.id}" data-jump="${messageEvents.get(student.id)!.id}">${Number.isFinite(timeOf(student.created_at)) ? `Turn ${index + 1}` : 'Time unavailable'}</a></th>`).join('')}<th>Current final status / understanding</th></tr></thead><tbody>` +
    items.map(item => `<tr><th>${escapeText(item.area_text)}</th>${students.map((student, index) => {
      const start = timeOf(student.created_at), next = timeOf(students[index + 1]?.created_at ?? '');
      const end = Number.isFinite(next) ? next : Infinity;
      const checklist = history?.checklists.find(value => value.items.some(value => value.id === item.id));
      const readable = checklist?.progress_policy_version === 'transfer_v1' && !data.unread_checklist_ids?.includes(checklist.id);
      const knownTime = Number.isFinite(start) && (end === Infinity || Number.isFinite(end));
      const rows = itemEvidence.get(item.id) ?? [];
      const hasEvidence = rows.some(row => Number.isFinite(timeOf(row.timestamp)) && timeOf(row.timestamp) < end);
      const changed = knownTime && rows.some(row => timeOf(row.timestamp) >= start && timeOf(row.timestamp) < end);
      const label = !readable ? 'Evidence not read' : !knownTime ? 'Turn time unknown' : hasEvidence ? 'Evidence recorded' : 'No evidence yet';
      return `<td><div class="cell${readable && knownTime && hasEvidence ? ' covered' : ''}${changed ? ' changed' : ''}">${label}</div></td>`;
    }).join('')}<td>${escapeText(item.status)}<br>${escapeText(item.understanding_level)}</td></tr>`).join('') + '</tbody></table></div>' : '';
  const config = interactions.map(entry => entry.ai_config_snapshot).filter(Boolean).slice(-1)[0];
  const title = meta.title ?? data.room.title;
  const encoded = JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; base-uri 'none'; form-action 'none'">
<title>${escapeText(title)} — Visual report</title><style>${styles}</style></head><body><main>
<h1>${escapeText(title)}</h1><div class="muted">Room ${escapeText(data.room.id)} · Exported ${escapeText(data.export_metadata.exported_at)}</div>
<div class="kv">${tag(data.room.practice_type ?? 'phishing')}${data.room.guard_mode === undefined ? '' : tag(`Guard snapshot: ${data.room.guard_mode}`)}${data.room.ai_model ? tag(data.room.ai_model) : ''}${config ? tag(`T=${config.temperature} · max tokens=${config.max_tokens}`) : ''}${data.participants?.map(person => tag(`${person.display_name} (${person.role ?? 'participant'})`)).join('') ?? ''}</div>
${data.generation_provenance_status ? `<p class="muted">Generation provenance: ${escapeText(data.generation_provenance_status)}${data.generation_provenance_error_code ? ` (${escapeText(data.generation_provenance_error_code)})` : ''}</p>` : ''}
${data.learning_progress_history_status ? `<p class="muted">Learning progress history: ${escapeText(data.learning_progress_history_status)}${data.unread_checklist_ids ? ` · Unread checklist IDs: ${escapeText(data.unread_checklist_ids.join(', '))}` : ''}${data.learning_progress_history_error_code ? ` (${escapeText(data.learning_progress_history_error_code)})` : ''}</p><p class="muted">Progress events come from evidence records (classifier, tutor or learner, as labelled); status transitions and manual status edits without an evidence record are not included in this export</p>` : ''}
${panel('Overview', `<div class="stats">${stat(students.length, 'student turns')}${stat(conversation.filter(message => message.user_role === 'tutor').length, 'teacher messages')}${data.ai_interactions ? stat(interactions.length, 'LLM suggestions') : ''}${history ? stat(`${items.filter(item => item.status === 'covered').length}/${items.length}`, 'KPs currently covered') + stat(evidence.length, 'KP evidence events') : ''}${data.feedback_summary ? stat(data.feedback_summary.average_rating ?? '—', 'average rating') : ''}${stat(findings.length, 'findings')}</div>`)}
${panel('Auto-detected findings', findings.join('') || '<p class="muted">No findings in the available data.</p>')}
${timeline ? panel('Timeline', `<div class="scroll">${timeline}</div><small>Times are UTC. Suggestion shown times are estimates when review duration is available; flagged marks have a red outline.</small>`) : ''}
${matrix ? panel('Learning progress per turn', matrix, 'progress-history') : ''}
${data.learning_progress ? panel('Learning progress', details('Current learning progress', data.learning_progress), 'learning-progress') : ''}
${scenario.length || data.room.scenario_config ? panel('Pre-populated scenario', scenario.map(message => `<b>${escapeText(message.persona_name || message.display_name || message.user_role)}</b>${bubble(message.content)}`).join('') + (data.room.scenario_config ? details('Scenario configuration', data.room.scenario_config) : '')) : ''}
${config ? panel('AI configuration snapshot', details('System prompt and prompt configuration', config)) : ''}
${data.feedback_summary ? panel('Ratings', '<p class="muted">Rating totals are snapshots. Individual rating timestamps are not recorded in this export.</p>' + details('Feedback summary', data.feedback_summary)) : ''}
${panel('Chronological event log', `<div class="toolbar">${kinds.map(kind => `<label><input class="kind-filter" type="checkbox" value="${kind}" checked> ${labels[kind]}</label>`).join('')}<label><input id="only-flagged" type="checkbox"> only flagged</label><span id="visible-count"></span></div><div class="scroll"><table class="log" id="log"><thead><tr><th>Time (UTC)</th><th>Δ previous visible row</th><th>Type</th><th>Actor</th><th>Event</th></tr></thead><tbody>${events.map(event => `<tr id="${event.id}" class="k-${event.kind}${event.flags.length ? ' flag' : ''}" data-kind="${event.kind}" data-time="${Number.isFinite(event.time) ? event.time : ''}" data-flag="${event.flags.length ? '1' : '0'}"><td>${escapeText(clock(event.time))}</td><td class="delta"></td><td class="kind">${labels[event.kind]}</td><td>${escapeText(event.actor)}</td><td>${event.flags.map(flag => `<div class="alert">${escapeText(flag)}</div>`).join('')}${event.body}${details('Raw JSON', event.raw)}</td></tr>`).join('')}</tbody></table></div>`)}
</main><script type="application/json" id="report-data">${encoded}</script><script>${controls}</script></body></html>`;
}
