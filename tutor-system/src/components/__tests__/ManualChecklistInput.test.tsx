// Tests ManualChecklistInput.tsx: required-field authoring, draft preservation, asynchronous save and cancellation.
import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ManualChecklistInput } from '../ManualChecklistInput';
import { parseExplicitKnowledgePoint } from '../../services/knowledgePoints';

function fillPoint() {
  fireEvent.change(screen.getByLabelText('Knowledge point title'), { target: { value: 'Check a link' } });
  fireEvent.change(screen.getByLabelText('Observation task'), { target: { value: 'The link hides its destination.' } });
  fireEvent.change(screen.getByLabelText('Behavior task'), { target: { value: 'Open the official website independently.' } });
}

describe('ManualChecklistInput', () => {
  test('renders separate title, recognition and behavior fields', () => {
    render(<ManualChecklistInput onSubmit={jest.fn()} onCancel={jest.fn()} />);
    expect(screen.getByLabelText('Knowledge point title')).toBeInTheDocument();
    expect(screen.getByLabelText('Observation task')).toBeInTheDocument();
    expect(screen.getByLabelText('Behavior task')).toBeInTheDocument();
  });

  test('requires both tasks and a title', () => {
    render(<ManualChecklistInput onSubmit={jest.fn()} onCancel={jest.fn()} />);
    expect(screen.getByRole('button', { name: 'Create Checklist' })).toBeDisabled();
    fillPoint();
    expect(screen.getByRole('button', { name: 'Create Checklist' })).toBeEnabled();
    fireEvent.change(screen.getByLabelText('Knowledge point title'), { target: { value: ' ' } });
    expect(screen.getByRole('button', { name: 'Create Checklist' })).toBeDisabled();
  });

  test('adds a point without changing the existing draft', () => {
    render(<ManualChecklistInput onSubmit={jest.fn()} onCancel={jest.fn()} />);
    fillPoint();
    fireEvent.click(screen.getByRole('button', { name: 'Add knowledge point' }));
    expect(screen.getAllByLabelText('Knowledge point title')).toHaveLength(2);
    expect(screen.getAllByLabelText('Knowledge point title')[0]).toHaveValue('Check a link');
    expect(screen.getByRole('button', { name: 'Create Checklist' })).toBeDisabled();
  });

  test('removes an unfinished added point while retaining the complete one', () => {
    render(<ManualChecklistInput onSubmit={jest.fn()} onCancel={jest.fn()} />);
    fillPoint();
    fireEvent.click(screen.getByRole('button', { name: 'Add knowledge point' }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Remove point' })[1]);
    expect(screen.getByLabelText('Knowledge point title')).toHaveValue('Check a link');
    expect(screen.getByRole('button', { name: 'Create Checklist' })).toBeEnabled();
  });

  test('submits one complete inventory rather than unrelated recognition and action lists', async () => {
    const submit = jest.fn();
    render(<ManualChecklistInput onSubmit={submit} onCancel={jest.fn()} />);
    fillPoint();
    fireEvent.click(screen.getByRole('button', { name: 'Create Checklist' }));
    await waitFor(() => expect(submit).toHaveBeenCalledTimes(1));
    expect(submit.mock.calls[0][0]).toHaveLength(1);
    expect(submit.mock.calls[0][1]).toEqual([]);
    expect(parseExplicitKnowledgePoint(submit.mock.calls[0][0][0]).fields).toEqual({
      observation: 'The link hides its destination.',
      behavior: 'Open the official website independently.'
    });
  });

  test('accepts complete initial verification targets without separating their fields', () => {
    render(<ManualChecklistInput onSubmit={jest.fn()} onCancel={jest.fn()}
      initialVerificationSteps={['Verify\nObservation task: A claim.\nBehavior task: Check it.']} />);
    expect(screen.getByLabelText('Knowledge point title')).toHaveValue('Verify');
    expect(screen.getByLabelText('Observation task')).toHaveValue('A claim.');
    expect(screen.getByRole('button', { name: 'Create Checklist' })).toBeEnabled();
  });

  test('keeps multiline task content intact', async () => {
    const submit = jest.fn();
    render(<ManualChecklistInput onSubmit={submit} onCancel={jest.fn()} />);
    fillPoint();
    fireEvent.change(screen.getByLabelText('Behavior task'), { target: { value: 'First action.\nSecond action.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create Checklist' }));
    await waitFor(() => expect(submit).toHaveBeenCalledTimes(1));
    expect(parseExplicitKnowledgePoint(submit.mock.calls[0][0][0]).fields.behavior).toBe('First action.\nSecond action.');
  });

  test('does not invent tasks for an unlabelled historical input', () => {
    render(<ManualChecklistInput onSubmit={jest.fn()} onCancel={jest.fn()}
      initialDetectionAreas={['Recognize pressure']} />);
    expect(screen.getByLabelText('Knowledge point title')).toHaveValue('Recognize pressure');
    expect(screen.getByLabelText('Observation task')).toHaveValue('');
    expect(screen.getByLabelText('Behavior task')).toHaveValue('');
  });

  test('calls cancellation without submitting', () => {
    const cancel = jest.fn(), submit = jest.fn();
    render(<ManualChecklistInput onSubmit={submit} onCancel={cancel} />);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(submit).not.toHaveBeenCalled();
  });

  test('honors a remote saved-target lock and retains the draft', () => {
    const props = { onSubmit: jest.fn(), onCancel: jest.fn() };
    const view = render(<ManualChecklistInput {...props} />);
    fillPoint();
    view.rerender(<ManualChecklistInput {...props} submitDisabled />);
    expect(screen.getByLabelText('Knowledge point title')).toHaveValue('Check a link');
    expect(screen.getByRole('button', { name: 'Create Checklist' })).toBeDisabled();
  });

  test('disables repeated submission while a save is pending', async () => {
    let finish!: () => void;
    const submit = jest.fn(() => new Promise<void>(resolve => { finish = resolve; }));
    render(<ManualChecklistInput onSubmit={submit} onCancel={jest.fn()} />);
    fillPoint();
    fireEvent.click(screen.getByRole('button', { name: 'Create Checklist' }));
    expect(screen.getByRole('button', { name: 'Creating...' })).toBeDisabled();
    await act(async () => finish());
    expect(submit).toHaveBeenCalledTimes(1);
  });

  test('retains the draft and exposes a failed save for retry', async () => {
    const submit = jest.fn().mockRejectedValue(new Error('Save failed'));
    render(<ManualChecklistInput onSubmit={submit} onCancel={jest.fn()} />);
    fillPoint();
    fireEvent.click(screen.getByRole('button', { name: 'Create Checklist' }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Save failed'));
    expect(screen.getByLabelText('Knowledge point title')).toHaveValue('Check a link');
    expect(screen.getByRole('button', { name: 'Create Checklist' })).toBeEnabled();
  });
});
