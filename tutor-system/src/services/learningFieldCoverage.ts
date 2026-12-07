// Purpose: validate structured learning fields and require independent field-level consensus.

export type LearningField = 'observation' | 'understanding' | 'behavior';
export type KnowledgeFields =
  | { observation: string; behavior: string; understanding?: never }
  | { understanding: string; behavior: string; observation?: never };
export type FieldVerdict = 'demonstrated' | 'partial' | 'contradiction';

export interface FieldAssessment {
  field: LearningField;
  verdict: FieldVerdict;
  evidence_quote: string;
  explanation: string;
}

export interface FieldEvidence {
  verdict: FieldVerdict;
  evidence_quote: string;
  explanation: string;
  source_message_id: string;
  target_revision: number;
}

export type FieldEvidenceMap = Partial<Record<LearningField, FieldEvidence>>;

const record = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);
const nonempty = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;

export function isValidKnowledgeFields(value: unknown): value is KnowledgeFields {
  if (!record(value) || !nonempty(value.behavior)) return false;
  const keys = Object.keys(value);
  return keys.length === 2 && (
    (nonempty(value.observation) && keys.includes('observation')) ||
    (nonempty(value.understanding) && keys.includes('understanding'))
  );
}

export function renderKnowledgePoint(title: string, fields: KnowledgeFields): string {
  if (!nonempty(title) || !isValidKnowledgeFields(fields)) throw new Error('INVALID_LEARNING_FIELDS');
  const recognition = fields.observation !== undefined
    ? `Observation task: ${fields.observation}`
    : `What to understand: ${fields.understanding}`;
  return `${title.trim()}\n${recognition}\nBehavior task: ${fields.behavior}`;
}

export function hasCompleteFieldEvidence(fields: KnowledgeFields, evidence: unknown, targetRevision: unknown): boolean {
  return Number.isInteger(targetRevision) && Number(targetRevision) > 0 &&
    isValidKnowledgeFields(fields) && record(evidence) && Object.keys(fields).every(field => {
    const proof = evidence[field];
    return record(proof) && proof.target_revision === targetRevision && proof.verdict === 'demonstrated' && nonempty(proof.source_message_id) &&
      nonempty(proof.evidence_quote) && nonempty(proof.explanation);
  });
}

/** Structural validity only: the model judges meaning; the database rechecks attribution and revision. */
export function isValidFieldEvent(
  event: Record<string, unknown>,
  item: Record<string, unknown>,
  currentMessage: string,
): boolean {
  const fields = item.learning_fields;
  if (!isValidKnowledgeFields(fields) ||
      !Number.isInteger(item.learning_fields_version) || Number(item.learning_fields_version) < 1 ||
      event.target_revision !== item.learning_fields_version ||
      !['component_signal', 'spontaneous_transfer'].includes(String(event.kind)) ||
      !Array.isArray(event.field_assessments) || !event.field_assessments.length ||
      event.field_assessments.length > Object.keys(fields).length) return false;
  const seen = new Set<string>();
  return event.field_assessments.every((assessment: unknown) => {
    if (!record(assessment) || typeof assessment.field !== 'string' || seen.has(assessment.field) ||
        !Object.prototype.hasOwnProperty.call(fields, assessment.field) ||
        !['demonstrated', 'partial', 'contradiction'].includes(String(assessment.verdict)) ||
        !nonempty(assessment.evidence_quote) || !currentMessage.includes(assessment.evidence_quote) ||
        !nonempty(assessment.explanation)) return false;
    seen.add(assessment.field);
    return true;
  });
}

/** A whole-item vote cannot substitute for two matching judgments about each field. */
export function selectMajorityFieldEvents(trials: Array<{ events: any[] }>): any[] {
  if (trials.length !== 3) throw new Error('ANALYSIS_INCOMPLETE');
  const items = new Map<string, { event: any; transferVotes: number; fields: Map<string, { count: number; assessment: FieldAssessment }> }>();
  for (const trial of trials) {
    const seenItems = new Set<string>();
    for (const event of trial.events) {
      if (seenItems.has(event.item_id)) throw new Error('AI_OUTPUT_INVALID');
      seenItems.add(event.item_id);
      if (!Array.isArray(event.field_assessments)) continue;
      const key = JSON.stringify([event.item_id, event.target_revision]);
      const item = items.get(key) || { event, transferVotes: 0, fields: new Map() };
      if (event.kind === 'spontaneous_transfer') item.transferVotes += 1;
      const seenFields = new Set<string>();
      for (const assessment of event.field_assessments as FieldAssessment[]) {
        if (seenFields.has(assessment.field)) throw new Error('AI_OUTPUT_INVALID');
        seenFields.add(assessment.field);
        const fieldKey = JSON.stringify([assessment.field, assessment.verdict]);
        const vote = item.fields.get(fieldKey) || { count: 0, assessment };
        vote.count += 1;
        item.fields.set(fieldKey, vote);
      }
      items.set(key, item);
    }
  }
  return Array.from(items.values()).flatMap(item => {
    const accepted = Array.from(item.fields.values()).filter(vote => vote.count >= 2).map(vote => vote.assessment);
    if (!accepted.length) return [];
    return [{
      ...item.event,
      kind: item.transferVotes >= 2 && !accepted.some(field => field.verdict === 'contradiction')
        ? 'spontaneous_transfer' : 'component_signal',
      evidence_quote: accepted[0].evidence_quote,
      explanation: accepted.map(field => `${field.field}: ${field.explanation}`).join(' '),
      field_assessments: accepted,
    }];
  });
}
