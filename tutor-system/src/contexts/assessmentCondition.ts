// Purpose: read the effective assessment condition and stored timing without inventing missing room settings.

export type AssessmentCondition = 'off' | 'in_dialogue' | 'exit';

type AssessmentRoom = {
  assessment_timing?: unknown;
  in_room_assessment_enabled?: unknown;
};

export function roomAssessmentTiming(room: AssessmentRoom | null | undefined): 'in_dialogue' | 'exit' {
  if (room?.assessment_timing !== 'in_dialogue' && room?.assessment_timing !== 'exit') {
    throw new Error('ASSESSMENT_CONDITION_UNAVAILABLE');
  }
  return room.assessment_timing;
}

export function roomAssessmentCondition(room: AssessmentRoom | null | undefined): AssessmentCondition {
  const timing = roomAssessmentTiming(room);
  if (typeof room?.in_room_assessment_enabled !== 'boolean') {
    throw new Error('ASSESSMENT_CONDITION_UNAVAILABLE');
  }
  return room.in_room_assessment_enabled ? timing : 'off';
}
