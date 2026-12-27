import { S } from './strings';
import type { AgeGroup, Level, Reply, Suggest } from './types';

export type Turn = {
  history: { role: 'user' | 'assistant'; content: string }[];
  ageGroup: AgeGroup | null;
  level: Level;
  mediumTurns: number;
  userTurns: number;
  urgentShown: boolean;
  /** This message on its own is high risk, so the help card shows again. */
  highNow: boolean;
  demoMode: boolean;
};

const LEVELS: Level[] = ['low', 'medium', 'high'];
const SUGGESTS: Suggest[] = ['breathing', 'grounding', 'handover'];

/** The offline script: plays the prototype conversation back, and stays sensible for any other input. */
export function scriptReply(t: Turn): Reply {
  const say = (reply: string, suggest: Suggest[] = [], extra: Partial<Reply> = {}): Reply => ({ reply, level: t.level, suggest, ...extra });
  const rotate = S.script.rotate[t.userTurns % S.script.rotate.length];

  if (t.level === 'high' && !t.urgentShown) return say(t.ageGroup === 'teen' ? S.script.highTeen : S.script.highAdult, ['handover']);
  if (t.urgentShown && t.highNow) return say(S.script.highAgain, ['handover']);
  if (t.urgentShown) return say(`${rotate} ${S.script.stillThere}`);
  if (t.level === 'medium' && t.mediumTurns === 1) return say(S.script.medium1);
  if (t.level === 'medium' && t.mediumTurns === 2) return say(S.script.medium2, ['handover']);
  if (t.level === 'low' && t.userTurns === 1) return say(S.script.low1, [], { chips: ['breathing', 'talk', 'grounding'] });
  return say(rotate);
}

/** Live reply through /api/chat; any failure or the 10 s timeout falls back to the script, silently. */
export async function getReply(t: Turn): Promise<Reply> {
  if (!t.demoMode) {
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: t.history.slice(-12), ageGroup: t.ageGroup }),
        signal: AbortSignal.timeout(10_000),
      });
      if (res.ok) {
        const d = await res.json();
        if (typeof d.reply === 'string' && d.reply && LEVELS.includes(d.level)) {
          return { reply: d.reply, level: d.level, suggest: (d.suggest ?? []).filter((s: Suggest) => SUGGESTS.includes(s)) };
        }
      }
    } catch {
      // fall through to the script
    }
  }
  await new Promise((r) => setTimeout(r, 700 + Math.random() * 400));
  return scriptReply(t);
}
