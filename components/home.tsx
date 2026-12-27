'use client';

import { HISTORY, useStore } from '@/lib/store';
import { S } from '@/lib/strings';
import type { Exercise, MoodValue } from '@/lib/types';
import { ChevronIcon, MOOD_CLASS, MoodFace } from './icons';
import { dateKey, lastWeek } from './mood';
import { NewsSection } from './news';
import { Button, Caption, Card, Page } from './ui';

const HIGH_BPM = 100;
const ROTATION: Exercise[] = ['breathing', 'sigh', 'box', 'grounding'];

export function HomeTab() {
  const { state, dispatch } = useStore();
  const hour = new Date().getHours();
  const talked = state.messages.some((m) => m.from === 'user');

  return (
    <Page>
      <h1 className="mt-2 text-display font-semibold">{S.home.greeting(hour)}</h1>
      <p className="mt-1 text-slate">{S.home.intro}</p>
      <Button className="mt-4" onClick={() => dispatch({ type: 'patch', patch: { view: 'chat' } })}>
        {talked ? S.home.resume : S.home.talk}
      </Button>

      <BodyCard />
      {state.ageGroup === 'adult' && <MoodToday />}
      <MinuteCard hour={hour} />
      <NewsSection />
    </Page>
  );
}

function BodyCard() {
  const { state, dispatch, bpm, bpmHistory, setOverlay } = useStore();

  if (!state.wearable.connected || !bpm)
    return (
      <Card className="mt-5 flex items-center gap-4">
        <WatchGlyph />
        <div className="flex-1">
          <p className="text-label font-semibold">{S.home.connectTitle}</p>
          <Caption>{S.home.connectBody}</Caption>
        </div>
        <Button small variant="secondary" onClick={() => dispatch({ type: 'patch', patch: { wearable: { connected: true } } })}>
          {S.home.connect}
        </Button>
      </Card>
    );

  const high = bpm >= HIGH_BPM;
  const steps = Math.round((new Date().getHours() + new Date().getMinutes() / 60) * 410 + 260);

  return (
    <section
      aria-label={S.home.body}
      className={`mt-5 rounded-card border p-5 transition-colors duration-700 ${high ? 'border-pollen bg-pollen-tint' : 'border-line bg-surface'}`}
    >
      <div className="flex items-center justify-between">
        <p className="text-caption text-slate">{S.home.body} · {S.home.watch}</p>
        <p className="flex items-center gap-1.5 text-caption text-sage">
          <span aria-hidden="true" className="live-dot size-2 rounded-full bg-sage" />
          {S.home.live}
        </p>
      </div>
      <p className="mt-1 flex items-baseline gap-2" aria-live="off">
        <span className="text-display font-semibold text-deep-water" aria-label={S.heartRate(bpm)}>{bpm}</span>
        <span className="text-label text-slate">{S.bpm} · {high ? S.home.high : S.home.resting}</span>
      </p>
      <BpmChart values={bpmHistory} high={high} />
      {high ? (
        <>
          <p className="mt-2 text-label text-ink">{S.home.highBody}</p>
          <Button className="mt-3" onClick={() => setOverlay('breathing')}>{S.home.breathe}</Button>
        </>
      ) : (
        <dl className="mt-2 flex gap-6 text-caption text-slate">
          <div className="flex gap-1.5"><dt>{S.home.sleep}</dt><dd className="font-semibold text-ink">{S.home.sleepValue}</dd></div>
          <div className="flex gap-1.5"><dt>{S.home.steps}</dt><dd className="font-semibold text-ink">{steps.toLocaleString('en')}</dd></div>
        </dl>
      )}
    </section>
  );
}

/** The last 3 minutes, one reading a second: bpm on the left, seconds ago along the bottom. */
function BpmChart({ values, high }: { values: number[]; high: boolean }) {
  const [L, R, T, B, W, H] = [34, 6, 8, 22, 320, 124];
  const pw = W - L - R;
  const ph = H - T - B;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const step = max - min > 40 ? 20 : 10;
  const lo = Math.floor((min - 3) / step) * step;
  const hi = Math.max(Math.ceil((max + 3) / step) * step, lo + 2 * step);
  const ticks = Array.from({ length: (hi - lo) / step + 1 }, (_, i) => lo + i * step);
  const x = (ago: number) => L + pw * (1 - ago / HISTORY);
  const y = (v: number) => T + ph * (1 - (v - lo) / (hi - lo));
  const points = values.map((v, i) => `${x(values.length - 1 - i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');

  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={S.home.chartLabel(min, max)} className="mt-3 w-full">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} strokeDasharray="2 4" className="stroke-line" />
            <text x={L - 6} y={y(t)} textAnchor="end" dominantBaseline="central" className="fill-slate text-[12px]">{t}</text>
          </g>
        ))}
        {[180, 120, 60, 0].map((ago) => (
          <text key={ago} x={x(ago)} y={H - 4} textAnchor={ago === 180 ? 'start' : ago === 0 ? 'end' : 'middle'} className="fill-slate text-[12px]">
            {ago ? S.home.secondsAgo(ago) : S.home.now}
          </text>
        ))}
        <polyline points={points} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" className={`transition-colors ${high ? 'stroke-pollen' : 'stroke-sage'}`} />
        <circle cx={x(0)} cy={y(values.at(-1)!)} r={3.5} className={high ? 'fill-pollen' : 'fill-sage'} />
      </svg>
      <p className="mt-1 text-caption text-slate">{S.home.range(min, max)}</p>
    </>
  );
}

function WatchGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-8 shrink-0 text-lotus" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
      <rect x="6" y="6" width="12" height="12" rx="3.5" />
      <path d="M9 6 9.6 3h4.8L15 6M9 18l.6 3h4.8L15 18M9.5 12.5l1.5-2 1.5 3 1.5-2" />
    </svg>
  );
}

function MoodToday() {
  const { state, dispatch } = useStore();
  const today = dateKey(new Date());
  const current = state.mood.find((m) => m.date === today)?.value;
  const week = new Set(lastWeek().map(dateKey));
  const checkins = state.mood.filter((m) => week.has(m.date)).length;

  const pick = (value: MoodValue) => {
    const note = state.mood.find((m) => m.date === today)?.note;
    dispatch({ type: 'patch', patch: { mood: [...state.mood.filter((m) => m.date !== today), { date: today, value, ...(note ? { note } : {}) }] } });
  };

  return (
    <Card className="mt-4">
      <fieldset>
        <legend className="text-label font-semibold">{S.home.moodTitle}</legend>
        <div className="mt-3 grid grid-cols-5 gap-1">
          {S.mood.labels.map((label, i) => {
            const v = (i + 1) as MoodValue;
            const on = current === v;
            return (
              <label
                key={label}
                className={`flex min-h-16 cursor-pointer flex-col items-center justify-center gap-1 rounded-btn text-caption transition-colors has-focus-visible:outline-3 has-focus-visible:outline-lotus ${
                  on ? `${MOOD_CLASS.tint[i]} font-semibold text-ink` : 'text-slate hover:bg-mist'
                }`}
              >
                <input type="radio" name="mood-today" className="sr-only" checked={on} onChange={() => pick(v)} />
                <MoodFace value={v} className={`size-8 ${MOOD_CLASS.text[i]}`} />
                {label}
              </label>
            );
          })}
        </div>
      </fieldset>
      <p aria-live="polite" className="mt-2 text-caption text-slate">
        {current ? S.home.moodSaved : ''} {checkins >= 2 ? S.home.week(checkins) : ''}
      </p>
    </Card>
  );
}

function MinuteCard({ hour }: { hour: number }) {
  const { setOverlay } = useStore();
  const night = hour >= 21 || hour < 5;
  const day = Math.floor(Date.now() / 86_400_000);
  const which: Exercise = night ? 'breathing' : ROTATION[day % ROTATION.length];
  const ex = S.exercises.list[which];

  return (
    <button
      type="button"
      onClick={() => setOverlay(which)}
      className="mt-4 flex w-full items-center gap-4 rounded-card border border-line bg-surface p-5 text-left transition-colors hover:bg-mist"
    >
      <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-pond text-lotus">
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
          {which === 'grounding' ? (
            <path d="M12 20c0-5 0-9 0-12M12 12c-3 0-6-2-6-6 3 0 6 2 6 6zM12 15c3 0 6-2 6-6-3 0-6 2-6 6z" />
          ) : (
            <path d="M3 8h10.5A2.5 2.5 0 1 0 11 5.5M3 12h15.5a2.5 2.5 0 1 1-2.5 2.5M3 16h7" />
          )}
        </svg>
      </span>
      <span className="flex-1">
        <span className="block text-caption text-slate">{night ? S.home.windDownTitle : S.home.minuteTitle}</span>
        <span className="block text-label font-semibold text-ink">{ex.title} · {ex.length}</span>
        {night && <span className="mt-1 block text-caption text-slate">{S.home.windDownBody}</span>}
      </span>
      <ChevronIcon className="size-5 text-slate" />
    </button>
  );
}
