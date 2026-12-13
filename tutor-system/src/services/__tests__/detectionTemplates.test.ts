/**
 * File: src/services/__tests__/detectionTemplates.test.ts
 * Purpose: prevent exact source/database template seed drift in CI.
 */
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { SCENARIO_TEMPLATES } from '../detectionTemplates';

describe('Detection Templates', () => {
  it('matches the approved six-scenario KP v3 inventory and prepared hosted template SQL', () => {
    const scenariosFile = JSON.parse(readFileSync(resolve(__dirname,
      '../../../../evals/promptfoo/tutor-classifier-agreement/2026-12-12-within-kp-hierarchy/scenarios-6.json'), 'utf8'));
    const scenarios: { name: keyof typeof SCENARIO_TEMPLATES; kps: string[] }[] = scenariosFile.scenarios;
    expect(scenarios.map(entry => entry.name).sort()).toEqual(
      Object.keys(SCENARIO_TEMPLATES).filter(name => name !== 'General Scam Indicators').sort()
    );
    scenarios.forEach(entry => {
      expect(SCENARIO_TEMPLATES[entry.name].detection_areas).toEqual(entry.kps);
    });
    const update = readFileSync(resolve(__dirname, '../../../scripts/database/2026-12-12-within-kp-hierarchy-templates.sql'), 'utf8');
    const approved: { name: string; scenario: keyof typeof SCENARIO_TEMPLATES; points: string[] }[] =
      JSON.parse(update.split('$catalog$')[1]);
    expect(approved).toHaveLength(4);
    approved.forEach(entry => {
      const scenario = scenarios.find(item => item.name === entry.scenario);
      expect(scenario).toBeDefined();
      expect(entry.points).toEqual(scenario!.kps);
      expect(SCENARIO_TEMPLATES[entry.scenario].detection_areas).toEqual(entry.points);
    });
  });

  it.each([
    ['Nintendo Switch Deal ($19.99)', 5],
    ['iTunes Gift Card Survey ($500)', 5],
    ['Account Security Alert', 5],
    ['Location Sharing Risks', 4],
    ['Movie Meetup Social Engineering', 4],
    ['Contact Information Exposure', 5],
    ['General Scam Indicators', 5]
  ] as const)('provides the approved inventory for %s', (name, count) => {
    const scenario = SCENARIO_TEMPLATES[name];
    expect(scenario.detection_areas).toHaveLength(count);
    expect(scenario.verification_steps).toEqual([]);
    expect(scenario.detection_areas.every((target) => target.trim().length > 0)).toBe(true);
    expect(new Set(scenario.detection_areas.map((target) => target.trim().toLowerCase())).size).toBe(count);
  });

  it('keeps home-location and future-meetup inventories distinct', () => {
    expect(SCENARIO_TEMPLATES['Movie Meetup Social Engineering'].detection_areas)
      .not.toEqual(SCENARIO_TEMPLATES['Location Sharing Risks'].detection_areas);
  });

  it('exposes the complete catalog: six teaching scenarios plus the generic scam fallback', () => {
    expect(Object.keys(SCENARIO_TEMPLATES)).toHaveLength(7);
    expect(Object.values(SCENARIO_TEMPLATES).filter((scenario) => scenario.type === 'scam')).toHaveLength(4);
    expect(Object.values(SCENARIO_TEMPLATES).filter((scenario) => scenario.type === 'privacy')).toHaveLength(3);
    expect(Object.keys(SCENARIO_TEMPLATES)).not.toContain('Personal Details Protection');
  });
});
