'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { S } from '@/lib/strings';
import type { MoodEntry, MoodValue } from '@/lib/types';
import { MOOD_CLASS, MoodFace } from './icons';
import { Button, Caption, Card, Page } from './ui';

export const dateKey = (d: Date) => d.toLocaleDateString('en-CA'); // YYYY-MM-DD in local time

export function lastWeek() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d;
  });
}

const BAR = 28;
const GAP = 12;
const AXIS = 30; // left column for the faces
const TOP = 10; // room for the top face

/** Last 7 days as bars coloured by mood, with the picker's faces as the 1–5 axis. `small` drops the axis and labels. */
export function MoodBars({ mood, small = false }: { mood: MoodEntry[]; small?: boolean }) {
  const days = lastWeek().map((d) => ({ d, entry: mood.find((m) => m.date === dateKey(d)) }));
  const left = small ? 0 : AXIS;
  const top = small ? 0 : TOP;
  const chartH = small ? 36 : 150;
  const w = left + 7 * BAR + 6 * GAP;
  const h = top + chartH + (small ? 0 : 26);
  const yOf = (v: number) => top + chartH - (v / 5) * chartH;
  const summary = days
    .map(({ d, entry }) => `${d.toLocaleDateString('en', { weekday: 'long' })} ${entry ? S.mood.labels[entry.value - 1] : S.mood.noEntry}`)
    .join(', ');

  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={S.mood.chartLabel(summary)} className={small ? 'mt-2 h-9 w-auto' : 'mt-4 w-full'}>
      {!small &&
        ([1, 2, 3, 4, 5] as MoodValue[]).map((v) => (
          <g key={v}>
            <line x1={left - 4} x2={w} y1={yOf(v)} y2={yOf(v)} strokeDasharray="2 4" className="stroke-line" />
            <MoodFace value={v} x={0} y={yOf(v) - 10} width={20} height={20} className={MOOD_CLASS.text[v - 1]} />
          </g>
        ))}
      {days.map(({ d, entry }, i) => {
        const x = left + i * (BAR + GAP);
        const bh = entry ? (entry.value / 5) * chartH : 6;
        return (
          <g key={i}>
            <rect
              x={x}
              y={top + chartH - bh}
              width={BAR}
              height={bh}
              rx={6}
              className={entry ? MOOD_CLASS.fill[entry.value - 1] : 'fill-none stroke-line'}
              strokeDasharray={entry ? undefined : '3 3'}
            />
            {!small && (
              <text x={x + BAR / 2} y={h - 4} textAnchor="middle" className="fill-slate text-caption">
                {d.toLocaleDateString('en', { weekday: 'narrow' })}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function MoodTab() {
  const { state, dispatch } = useStore();
  const today = dateKey(new Date());
  const existing = state.mood.find((m) => m.date === today);
  const [value, setValue] = useState<MoodValue | null>(existing?.value ?? null);
  const [note, setNote] = useState(existing?.note ?? '');
  const [saved, setSaved] = useState(false);

  if (state.ageGroup !== 'adult')
    return (
      <Page>
        <h1 className="text-display font-semibold">{S.mood.title}</h1>
        <Card className="mt-5"><p>{S.mood.unavailable}</p></Card>
      </Page>
    );

  const save = () => {
    if (!value) return;
    const entry: MoodEntry = { date: today, value, ...(note.trim() ? { note: note.trim() } : {}) };
    dispatch({ type: 'patch', patch: { mood: [...state.mood.filter((m) => m.date !== today), entry] } });
    setSaved(true);
  };

  // Fills only the empty days, so a mood the user really logged is never overwritten.
  const fillDemo = () => {
    const values: MoodValue[] = [2, 3, 2, 3, 4, 3, 4];
    const filled = lastWeek().map((d, i) => state.mood.find((m) => m.date === dateKey(d)) ?? { date: dateKey(d), value: values[i] });
    dispatch({ type: 'patch', patch: { mood: [...state.mood.filter((m) => !filled.includes(m)), ...filled] } });
  };

  return (
    <Page>
      <h1 className="text-display font-semibold">{S.mood.title}</h1>
      <Card className="mt-5">
        <fieldset>
          <legend className="text-label font-semibold">{S.mood.question}</legend>
          <div className="mt-3 grid grid-cols-5 gap-2">
            {S.mood.labels.map((label, i) => {
              const v = (i + 1) as MoodValue;
              return (
                <label
                  key={label}
                  className={`flex min-h-16 cursor-pointer flex-col items-center justify-center gap-1 rounded-btn border text-caption font-semibold transition-colors has-focus-visible:outline-3 has-focus-visible:outline-lotus ${
                    value === v ? `${MOOD_CLASS.border[i]} ${MOOD_CLASS.tint[i]} text-ink` : 'border-line bg-surface text-deep-water'
                  }`}
                >
                  <input type="radio" name="mood" className="sr-only" checked={value === v} onChange={() => (setValue(v), setSaved(false))} />
                  <MoodFace value={v} className={`size-7 ${MOOD_CLASS.text[i]}`} />
                  {label}
                </label>
              );
            })}
          </div>
        </fieldset>
        <label htmlFor="mood-note" className="mt-4 block text-label font-semibold">{S.mood.noteLabel}</label>
        <textarea
          id="mood-note"
          maxLength={140}
          rows={2}
          value={note}
          onChange={(e) => (setNote(e.target.value), setSaved(false))}
          className="mt-2 w-full resize-none rounded-btn border border-line px-3 py-2 text-chat"
        />
        <Button className="mt-3" disabled={!value} onClick={save}>{S.mood.save}</Button>
        <p aria-live="polite" className="mt-2 text-caption text-slate">{saved ? S.mood.saved : ''}</p>
      </Card>
      <Card className="mt-4">
        <h2 className="font-sans text-label font-semibold text-ink">{S.mood.chartTitle}</h2>
        <MoodBars mood={state.mood} />
        <Button variant="secondary" className="mt-4" onClick={fillDemo}>{S.mood.demo}</Button>
      </Card>
      <Caption className="mt-4">{S.mood.private}</Caption>
    </Page>
  );
}
