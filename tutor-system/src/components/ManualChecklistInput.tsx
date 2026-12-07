// Purpose: author new knowledge points with separate required recognition and behavior tasks.
import React, { useRef, useState } from 'react';
import { KnowledgePointFields, emptyKnowledgePoint } from './KnowledgePointFields';
import { isKnowledgePoint, parseExplicitKnowledgePoint, renderPoint } from '../services/knowledgePoints';
import type { KnowledgePoint } from '../services/knowledgePoints';
import './ManualChecklistInput.css';

export interface ManualChecklistInputProps {
  onSubmit: (detectionAreas: string[], verificationSteps: string[], knowledgePoints?: KnowledgePoint[]) => void;
  onCancel: () => void;
  suggestedTemplate?: string;
  initialDetectionAreas?: string[];
  initialVerificationSteps?: string[];
  title?: string;
  allowVerificationOnly?: boolean;
  submitDisabled?: boolean;
}

export const ManualChecklistInput: React.FC<ManualChecklistInputProps> = ({
  onSubmit, onCancel, initialDetectionAreas = [], initialVerificationSteps = [],
  title = 'Create Manual Checklist', submitDisabled = false
}) => {
  const [points, setPoints] = useState<KnowledgePoint[]>(() => {
    const initial = [...initialDetectionAreas, ...initialVerificationSteps];
    return initial.length ? initial.map((text, i) => {
      try { return parseExplicitKnowledgePoint(text, `custom-${i}`); }
      catch { return { ...emptyKnowledgePoint(`custom-${i}`), title: text }; }
    }) : [emptyKnowledgePoint('custom-0')];
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const nextKey = useRef(points.length);
  const [error, setError] = useState('');
  const valid = points.length > 0 && points.every(isKnowledgePoint);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitDisabled || !valid) return;
    setIsSubmitting(true);
    setError('');
    try { await onSubmit(points.map(renderPoint), [], points); }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'Could not save knowledge points.'); }
    finally { setIsSubmitting(false); }
  };
  return <div className="manual-checklist-input">
    <h2>{title}</h2>
    <p>Each point needs both a recognition task and a behavior task.</p>
    <form onSubmit={submit} className="manual-checklist-form">
      {points.map((point, index) => <fieldset key={point.key} disabled={isSubmitting || submitDisabled}>
        <legend>Knowledge point {index + 1}</legend>
        <KnowledgePointFields point={point} id={'manual-' + point.key}
          onChange={next => setPoints(current => current.map((entry, i) => i === index ? next : entry))} />
        {points.length > 1 && <button type="button"
          onClick={() => setPoints(current => current.filter((_, i) => i !== index))}>Remove point</button>}
      </fieldset>)}
      <button type="button" disabled={isSubmitting || submitDisabled}
        onClick={() => { const key = 'custom-' + nextKey.current++; setPoints(current => [...current, emptyKnowledgePoint(key)]); }}>Add knowledge point</button>
      {error && <p role="alert">{error}</p>}
      <div className="form-actions">
        <button type="button" onClick={onCancel} disabled={isSubmitting}>Cancel</button>
        <button type="submit" disabled={isSubmitting || submitDisabled || !valid}>
          {isSubmitting ? 'Creating...' : 'Create Checklist'}
        </button>
      </div>
    </form>
  </div>;
};
