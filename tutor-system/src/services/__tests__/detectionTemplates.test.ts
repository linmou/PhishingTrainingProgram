/**
 * File: src/services/__tests__/detectionTemplates.test.ts
 * Purpose: prevent exact source/database template seed drift in CI.
 */
import { readFileSync, readdirSync, existsSync } from 'fs';
import { resolve } from 'path';
import { SCENARIO_TEMPLATES } from '../detectionTemplates';

describe('Detection Templates', () => {
  it('matches the approved template data update and unchanged database seed inventories', () => {
    const supabase = resolve(__dirname, '../../../supabase');
    const seeds = ['migrations', 'archived_migrations'].flatMap(directory => {
      const folder = resolve(supabase, directory);
      return existsSync(folder) ? readdirSync(folder).filter(name => name.endsWith('.sql'))
        .map(name => ({ name, path: resolve(folder, name) })) : [];
    }).sort((a, b) => b.name.localeCompare(a.name));
    const migration = seeds.map(seed => readFileSync(seed.path, 'utf8'))
      .find(sql => sql.includes('$catalog$'));
    expect(migration).toBeDefined();
    const entries: { scenario: keyof typeof SCENARIO_TEMPLATES; points: string[] }[] =
      JSON.parse(migration!.split('$catalog$')[1]);
    expect(entries.map(entry => entry.scenario).sort()).toEqual(
      Object.keys(SCENARIO_TEMPLATES).filter(name => name !== 'General Scam Indicators').sort()
    );
    const update = readFileSync(resolve(__dirname, '../../../scripts/database/2026-12-11-generous-credit-templates.sql'), 'utf8');
    const approved: typeof entries = JSON.parse(update.split('$catalog$')[1]);
    expect(approved).toHaveLength(3);
    const source = JSON.parse(readFileSync(resolve(__dirname,
      '../../../../evals/promptfoo/tutor-classifier-agreement/2026-12-10-kp-v3-2x2/kp-v3-2026-12-10.json'), 'utf8'));
    approved.forEach(entry => {
      const scenario = source.scenarios.find((item: { name: string }) => item.name === entry.scenario);
      expect(entry.points).toEqual(scenario.points.map((point: { text: string }) => point.text));
      expect(SCENARIO_TEMPLATES[entry.scenario].detection_areas).toEqual(entry.points);
    });
    entries.filter(entry => !approved.some(updated => updated.scenario === entry.scenario)).forEach(entry => {
      expect(entry.points).toEqual(SCENARIO_TEMPLATES[entry.scenario].detection_areas);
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
