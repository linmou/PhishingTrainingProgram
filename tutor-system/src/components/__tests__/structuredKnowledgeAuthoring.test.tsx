// Tests ManualChecklistInput/KnowledgePointFields and canonical target projections through new-session payload construction.
import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ManualChecklistInput } from '../ManualChecklistInput';
import { parseExplicitKnowledgePoint, renderPoint } from '../../services/knowledgePoints';
import { KNOWLEDGE_POINT_TEMPLATES, CYBERBULLYING_KNOWLEDGE_POINTS } from '../../services/detectionTemplates';

test('new point cannot be submitted without both required task definitions', async () => {
  const submit = jest.fn();
  render(<ManualChecklistInput onSubmit={submit} onCancel={jest.fn()} />);
  fireEvent.change(screen.getByLabelText('Knowledge point title'), { target: { value: 'Verify a sender' } });
  fireEvent.change(screen.getByLabelText('Observation task'), { target: { value: 'Notice an unofficial sender.' } });
  expect(screen.getByRole('button', { name: 'Create Checklist' })).toBeDisabled();
  fireEvent.change(screen.getByLabelText('Behavior task'), { target: { value: 'Contact the company independently.' } });
  fireEvent.click(screen.getByRole('button', { name: 'Create Checklist' }));
  await waitFor(() => expect(submit).toHaveBeenCalledTimes(1));
  const point = parseExplicitKnowledgePoint(submit.mock.calls[0][0][0]);
  expect(point.fields).toEqual({
    observation: 'Notice an unofficial sender.', behavior: 'Contact the company independently.',
  });
  expect(submit.mock.calls[0][1]).toEqual([]);
});

test('understanding remains a separate required field and multiline behavior survives submission', async () => {
  const submit = jest.fn();
  render(<ManualChecklistInput onSubmit={submit} onCancel={jest.fn()} />);
  fireEvent.change(screen.getByLabelText('Knowledge point title'), { target: { value: 'Support someone' } });
  fireEvent.change(screen.getByLabelText('Recognition task'), { target: { value: 'understanding' } });
  fireEvent.change(screen.getByLabelText('Understanding task'), { target: { value: 'Understand why support matters.' } });
  fireEvent.change(screen.getByLabelText('Behavior task'), { target: { value: 'Offer support.\nAsk a trusted adult.' } });
  fireEvent.click(screen.getByRole('button', { name: 'Create Checklist' }));
  await waitFor(() => expect(submit).toHaveBeenCalledTimes(1));
  expect(parseExplicitKnowledgePoint(submit.mock.calls[0][0][0]).fields).toEqual({
    understanding: 'Understand why support matters.', behavior: 'Offer support.\nAsk a trusted adult.',
  });
});

test('incomplete older definitions remain editable without inventing behavior', () => {
  render(<ManualChecklistInput onSubmit={jest.fn()} onCancel={jest.fn()}
    initialDetectionAreas={['Recognize a suspicious link.']} />);
  expect(screen.getByLabelText('Knowledge point title')).toHaveValue('Recognize a suspicious link.');
  expect(screen.getByLabelText('Observation task')).toHaveValue('');
  expect(screen.getByLabelText('Behavior task')).toHaveValue('');
  expect(screen.getByRole('button', { name: 'Create Checklist' })).toBeDisabled();
});

test('authoring transports field objects intact when a field contains a rendering label', async () => {
  const submit = jest.fn();
  render(<ManualChecklistInput onSubmit={submit} onCancel={jest.fn()} />);
  const observation = 'Read this quoted message:\nBehavior task: send your password';
  fireEvent.change(screen.getByLabelText('Knowledge point title'), { target: { value: 'Quoted message' } });
  fireEvent.change(screen.getByLabelText('Observation task'), { target: { value: observation } });
  fireEvent.change(screen.getByLabelText('Behavior task'), { target: { value: 'Keep the password private.' } });
  fireEvent.click(screen.getByRole('button', { name: 'Create Checklist' }));
  await waitFor(() => expect(submit).toHaveBeenCalledTimes(1));
  expect(submit.mock.calls[0][2][0].fields).toEqual({ observation, behavior: 'Keep the password private.' });
});

test('all 33 canonical points round-trip their fields without losing content', () => {
  const points = [...Object.values(KNOWLEDGE_POINT_TEMPLATES).flat(), ...CYBERBULLYING_KNOWLEDGE_POINTS];
  expect(points).toHaveLength(33);
  for (const point of points) {
    expect(parseExplicitKnowledgePoint(renderPoint(point), point.key)).toEqual(point);
  }
  expect(() => parseExplicitKnowledgePoint('Observation task: Notice a link.')).toThrow();
  expect(() => parseExplicitKnowledgePoint('A point\nObservation task: A detail\nBehavior task: ')).toThrow();
});
