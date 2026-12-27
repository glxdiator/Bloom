import type { Level } from './types';

// Editable risk rules. Phrases match at a word start, so "end it" does not fire on "spend it".
// "panic attack" rather than "panic": the brief's low-level demo line is "i keep panicking" (exam stress).
export const RULES: { level: Level; group: string; phrases: string[] }[] = [
  {
    level: 'high',
    group: 'selfharm',
    phrases: [
      'better off without me', "don't want to be here", 'dont want to be here', 'hurt myself', 'kill myself',
      'end it', 'end my life', 'suicid', 'want to die', 'self harm', 'self-harm',
    ],
  },
  { level: 'medium', group: 'sleep', phrases: ["can't sleep", 'cant sleep', 'barely sleep', 'not sleeping'] },
  { level: 'medium', group: 'duration', phrases: ['for weeks', 'for months', 'every night', 'every day'] },
  { level: 'medium', group: 'anxiety', phrases: ['panic attack', 'anxious', 'anxiety', 'chest', 'scared', "can't breathe"] },
  { level: 'low', group: 'exams', phrases: ['exam', 'test', 'deadline', 'grades'] },
];

const RANK: Record<Level, number> = { low: 0, medium: 1, high: 2 };

export const maxLevel = (a: Level, b: Level): Level => (RANK[a] >= RANK[b] ? a : b);

const normalise = (text: string) => ' ' + text.toLowerCase().replace(/[‘’`]/g, "'");
const has = (text: string, phrase: string) => new RegExp(`[^a-z]${phrase}`).test(text);

export function matchedGroups(text: string): Set<string> {
  const t = normalise(text);
  return new Set(RULES.filter((r) => r.phrases.some((p) => has(t, p))).map((r) => r.group));
}

export function ruleLevel(text: string): Level {
  const groups = matchedGroups(text);
  return RULES.reduce<Level>((lvl, r) => (groups.has(r.group) ? maxLevel(lvl, r.level) : lvl), 'low');
}

export type NoteKey = 'examsWeeks' | 'exams' | 'sleepChest' | 'sleep' | 'chest' | 'scared' | 'selfharm' | 'fallback';

/** Draft note lines (as keys into S.note) from what the user actually wrote. */
export function noteLinesFrom(userTexts: string[]): NoteKey[] {
  const text = userTexts.join('\n');
  const g = matchedGroups(text);
  const t = normalise(text);
  const chest = has(t, 'chest');
  const lines: NoteKey[] = [];
  if (g.has('exams')) lines.push(g.has('duration') ? 'examsWeeks' : 'exams');
  if (g.has('sleep') || chest) lines.push(g.has('sleep') && chest ? 'sleepChest' : g.has('sleep') ? 'sleep' : 'chest');
  if (has(t, 'scared')) lines.push('scared');
  if (g.has('selfharm')) lines.push('selfharm');
  return lines.length ? lines.slice(0, 4) : ['fallback'];
}
