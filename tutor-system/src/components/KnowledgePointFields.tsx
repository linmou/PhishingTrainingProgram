// Purpose: edit the required learning tasks separately while preserving their configured meaning.
import React from 'react';
import type { KnowledgePoint } from '../services/knowledgePoints';
import './ManualChecklistInput.css';

export const emptyKnowledgePoint = (key: string): KnowledgePoint => ({
  key, title: '', fields: { observation: '', behavior: '' },
});

export function KnowledgePointFields({ point, onChange, id, disabled = false }: {
  point: KnowledgePoint;
  onChange: (point: KnowledgePoint) => void;
  id: string;
  disabled?: boolean;
}) {
  const kind = 'understanding' in point.fields ? 'understanding' : 'observation';
  const recognition = kind === 'understanding' ? point.fields.understanding : point.fields.observation;
  return <div className="knowledge-point-fields">
    <label htmlFor={id + '-title'}>Knowledge point title</label>
    <input id={id + '-title'} value={point.title} disabled={disabled}
      onChange={event => onChange({ ...point, title: event.target.value })} />
    <label htmlFor={id + '-recognition-kind'}>Recognition task</label>
    <select id={id + '-recognition-kind'} value={kind} disabled={disabled}
      onChange={event => onChange({ ...point, fields: event.target.value === 'understanding'
        ? { understanding: recognition || '', behavior: point.fields.behavior }
        : { observation: recognition || '', behavior: point.fields.behavior } })}>
      <option value="observation">Observation</option>
      <option value="understanding">Understanding</option>
    </select>
    <label htmlFor={id + '-recognition'}>{kind === 'understanding' ? 'Understanding task' : 'Observation task'}</label>
    <textarea id={id + '-recognition'} rows={3} value={recognition || ''} disabled={disabled}
      onChange={event => onChange({ ...point, fields: kind === 'understanding'
        ? { understanding: event.target.value, behavior: point.fields.behavior }
        : { observation: event.target.value, behavior: point.fields.behavior } })} />
    <label htmlFor={id + '-behavior'}>Behavior task</label>
    <textarea id={id + '-behavior'} rows={3} value={point.fields.behavior} disabled={disabled}
      onChange={event => onChange({ ...point, fields: { ...point.fields, behavior: event.target.value } })} />
  </div>;
}
