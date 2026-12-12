// Tests assessmentCondition.ts: effective conditions, stored timing while off, and malformed room data.
import { roomAssessmentCondition, roomAssessmentTiming } from '../assessmentCondition';

describe('assessment condition readers', () => {
  it.each([
    [true, 'exit', 'exit'],
    [true, 'in_dialogue', 'in_dialogue'],
    [false, 'exit', 'off'],
    [false, 'in_dialogue', 'off'],
  ])('reads enabled=%s timing=%s as %s', (enabled, timing, condition) => {
    const room = { in_room_assessment_enabled: enabled, assessment_timing: timing };
    expect(roomAssessmentCondition(room)).toBe(condition);
    expect(roomAssessmentTiming(room)).toBe(timing);
  });

  it.each([undefined, null, '', 'off', 'invalid', true, 1])('rejects invalid timing %s even while off', (timing) => {
    for (const enabled of [true, false]) {
      const room = { in_room_assessment_enabled: enabled, assessment_timing: timing };
      expect(() => roomAssessmentCondition(room)).toThrow('ASSESSMENT_CONDITION_UNAVAILABLE');
      expect(() => roomAssessmentTiming(room)).toThrow('ASSESSMENT_CONDITION_UNAVAILABLE');
    }
  });

  it.each([undefined, null, {}])('rejects missing room data %s', (room) => {
    expect(() => roomAssessmentCondition(room)).toThrow('ASSESSMENT_CONDITION_UNAVAILABLE');
    expect(() => roomAssessmentTiming(room)).toThrow('ASSESSMENT_CONDITION_UNAVAILABLE');
  });

  it.each([undefined, null, 'false', 0])('rejects invalid enabled flag %s', (enabled) => {
    expect(() => roomAssessmentCondition({ assessment_timing: 'exit', in_room_assessment_enabled: enabled }))
      .toThrow('ASSESSMENT_CONDITION_UNAVAILABLE');
  });
});
