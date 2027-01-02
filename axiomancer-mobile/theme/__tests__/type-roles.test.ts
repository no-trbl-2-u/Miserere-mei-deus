/**
 * Every type role and every FONTS slot names a face that
 * `app/_layout.tsx` loads (the registry in `theme/fontFaces.ts`).
 */
import { FONTS, TYPE_ROLES } from '../axm';
import { CORE_FACES, LOADED_FACE_NAMES, SECONDARY_FACES } from '../fontFaces';

const ROLE_IDS = [
  'title', 'eyebrow', 'sectionHead', 'narration', 'spoken', 'rules', 'button', 'chip',
  'mapName', 'bigNumber', 'count', 'cardName', 'cardRules', 'foeName', 'entry', 'smallTitle',
];

describe('TYPE_ROLES', () => {
  it('holds the 16 roles', () => {
    expect(Object.keys(TYPE_ROLES).sort()).toEqual([...ROLE_IDS].sort());
  });

  it.each(ROLE_IDS)('%s names a loaded face and has real metrics', (id) => {
    const role = TYPE_ROLES[id as keyof typeof TYPE_ROLES];
    expect(LOADED_FACE_NAMES).toContain(role.fontFamily);
    expect(role.fontSize).toBeGreaterThan(0);
    expect(role.lineHeight).toBeGreaterThanOrEqual(role.fontSize);
    expect(role.letterSpacing).toBeLessThanOrEqual(0.5);
  });

  it('sets titles, section heads and foe names in Grenze Gotisch, and every other role in Grenze', () => {
    const gothic = ['title', 'sectionHead', 'foeName'];
    for (const [id, role] of Object.entries(TYPE_ROLES)) {
      expect([id, role.fontFamily.split('_')[0]]).toEqual([id, gothic.includes(id) ? 'GrenzeGotisch' : 'Grenze']);
    }
  });

  it('keeps Grenze Gotisch at 20 pt or more, and every role but the card rules at 13 pt or more', () => {
    for (const [id, role] of Object.entries(TYPE_ROLES)) {
      if (role.fontFamily.startsWith('GrenzeGotisch')) expect(role.fontSize).toBeGreaterThanOrEqual(20);
      if (id !== 'cardRules') expect(role.fontSize).toBeGreaterThanOrEqual(13);
    }
  });

  it('every FONTS face slot names a loaded face', () => {
    for (const slot of ['gothic', 'serif', 'serifItalic', 'sans', 'mono'] as const) {
      expect(LOADED_FACE_NAMES).toContain(FONTS[slot]);
    }
  });

  it('loads no face that no role uses', () => {
    const used = new Set<string>(Object.values(TYPE_ROLES).map((r) => r.fontFamily));
    expect(LOADED_FACE_NAMES.filter((f) => !used.has(f))).toEqual([]);
  });

  it('loads every face a role uses before the splash hides', () => {
    const used = [...new Set(Object.values(TYPE_ROLES).map((r) => r.fontFamily))];
    expect(Object.keys(CORE_FACES)).toEqual(expect.arrayContaining(used));
    expect(Object.keys(CORE_FACES).filter((k) => k in SECONDARY_FACES)).toEqual([]);
    for (const asset of [...Object.values(CORE_FACES), ...Object.values(SECONDARY_FACES)]) {
      expect(asset).toBeDefined();
    }
  });
});
