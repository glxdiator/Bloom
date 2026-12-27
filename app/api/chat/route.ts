import { systemPrompt } from '@/lib/prompt';
import { maxLevel, ruleLevel } from '@/lib/risk';
import type { Level, Suggest } from '@/lib/types';

export const dynamic = 'force-dynamic';

// The two fastest models this key can use; each has its own capacity and quota.
const MODELS = ['gemini-flash-lite-latest', 'gemini-3.5-flash-lite'];
const MAX_ATTEMPTS = 3;
const HEDGE_MS = 2500; // start a backup request if the current one is this slow
const BUDGET_MS = 9000; // the client gives up at 10 s and uses the script
const LEVELS: Level[] = ['low', 'medium', 'high'];
const SUGGESTS: Suggest[] = ['breathing', 'grounding', 'handover'];

type Msg = { role: 'user' | 'assistant'; content: string };
type Out = { reply: string; level: Level; suggest?: unknown };

const isMsg = (m: unknown): m is Msg =>
  !!m && typeof m === 'object' && ['user', 'assistant'].includes((m as Msg).role) && typeof (m as Msg).content === 'string';

// Chat text is never logged. Only the upstream status of a failed attempt is, to explain fallbacks.
export async function POST(req: Request) {
  const key = process.env.GEMINI_API_KEY?.trim(); // a pasted or piped key can carry a stray newline, which breaks the header
  if (!key) return new Response(null, { status: 503 });

  const raw = await req.text();
  if (raw.length > 8192) return new Response(null, { status: 413 });

  let messages: Msg[];
  let adult: boolean;
  try {
    const body = JSON.parse(raw);
    if (!Array.isArray(body.messages) || !body.messages.every(isMsg)) throw 0;
    messages = body.messages.slice(-12);
    adult = body.ageGroup === 'adult';
  } catch {
    return new Response(null, { status: 400 });
  }

  const out = await firstReply(key, systemPrompt(adult ? 'adult' : 'teen'), messages);
  if (!out) return new Response(null, { status: 502 });

  const lastUser = messages.findLast((m) => m.role === 'user')?.content ?? '';
  return Response.json({
    reply: out.reply.trim(),
    level: maxLevel(out.level, ruleLevel(lastUser)),
    suggest: Array.isArray(out.suggest) ? out.suggest.filter((s: Suggest) => SUGGESTS.includes(s)) : [],
  });
}

/**
 * Gemini is often slow (5-9 s), sometimes 503 "high demand", sometimes 429 quota.
 * Hedge: retry at once on a failure, start a backup if an attempt is slow, alternate models,
 * take the first valid reply, and give up at the budget.
 */
function firstReply(key: string, system: string, messages: Msg[]): Promise<Out | null> {
  const ctrl = new AbortController();
  const timers: ReturnType<typeof setTimeout>[] = [];
  let started = 0;
  let running = 0;
  let settled = false;

  return new Promise<Out | null>((resolve) => {
    const finish = (out: Out | null) => {
      if (settled) return;
      settled = true;
      timers.forEach(clearTimeout);
      ctrl.abort(); // cancel the attempts still running
      resolve(out);
    };
    const launch = () => {
      if (settled || started >= MAX_ATTEMPTS) return;
      const model = MODELS[started++ % MODELS.length];
      running++;
      timers.push(setTimeout(launch, HEDGE_MS));
      ask(key, model, system, messages, ctrl.signal).then((out) => {
        running--;
        if (out) return finish(out);
        if (started < MAX_ATTEMPTS) launch();
        else if (running === 0) finish(null);
      });
    };
    timers.push(setTimeout(() => finish(null), BUDGET_MS));
    launch();
  });
}

/** One call to Gemini's OpenAI-compatible endpoint; null on any failure or invalid reply. */
async function ask(key: string, model: string, system: string, messages: Msg[], signal: AbortSignal): Promise<Out | null> {
  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        max_tokens: 220,
        response_format: { type: 'json_object' },
        messages: [{ role: 'system', content: system }, ...messages],
      }),
      signal,
    });
    if (!res.ok) {
      console.warn(`[chat] ${model} HTTP ${res.status}`);
      return null;
    }
    const out = JSON.parse((await res.json()).choices?.[0]?.message?.content ?? '');
    if (typeof out.reply === 'string' && out.reply.trim() && LEVELS.includes(out.level)) return out;
    console.warn(`[chat] ${model} invalid reply shape`);
    return null;
  } catch (e) {
    if (!signal.aborted) console.warn(`[chat] ${model} ${(e as Error).name}`);
    return null;
  }
}
