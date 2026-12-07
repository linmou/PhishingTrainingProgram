// Purpose: preserve explicit knowledge-point fields through authoring, storage, and display.
import { isValidKnowledgeFields, renderKnowledgePoint } from './learningFieldCoverage';
import type { KnowledgeFields } from './learningFieldCoverage';

export interface KnowledgePoint {
  key: string;
  title: string;
  fields: KnowledgeFields;
}

export function isKnowledgePoint(value: unknown): value is KnowledgePoint {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const point = value as Record<string, unknown>;
  return typeof point.key === 'string' && Boolean(point.key.trim())
    && typeof point.title === 'string' && Boolean(point.title.trim())
    && isValidKnowledgeFields(point.fields);
}

export function renderPoint(point: KnowledgePoint): string {
  return renderKnowledgePoint(point.title, point.fields);
}

/** Decode only the explicitly labelled presentation format; never infer a missing task. */
export function parseExplicitKnowledgePoint(text: string, key = 'custom'): KnowledgePoint {
  const match = text.match(/^([\s\S]+?)\r?\n(Observation task|What to understand):[ \t]*([\s\S]+?)\r?\nBehavior task:[ \t]*([\s\S]+)$/);
  if (!match) throw new Error('Each new knowledge point needs a title, an observation or understanding task, and a behavior task.');
  const fields: KnowledgeFields = match[2] === 'Observation task'
    ? { observation: match[3].trim(), behavior: match[4].trim() }
    : { understanding: match[3].trim(), behavior: match[4].trim() };
  if (!match[1].trim() || !isValidKnowledgeFields(fields)) {
    throw new Error('Every required learning field must have a definition.');
  }
  return { key, title: match[1].trim(), fields };
}
