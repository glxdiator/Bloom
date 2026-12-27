'use client';

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { useStore } from '@/lib/store';
import { S } from '@/lib/strings';
import type { Exercise } from '@/lib/types';
import { Button, Caption, Chip, Page } from './ui';

type Breath = Exclude<Exercise, 'grounding'>;
type Phase = { cue: keyof typeof S.exercises.cues; ms: number; open: number };

// About a minute each. Calm is ~6 breaths a minute, the pace best supported for settling the heart.
const PACES: Record<Breath, { phases: Phase[]; rounds: number }> = {
  breathing: { rounds: 6, phases: [{ cue: 'in', ms: 5500, open: 1 }, { cue: 'out', ms: 5500, open: 0 }] },
  box: {
    rounds: 4,
    phases: [
      { cue: 'in', ms: 4000, open: 1 },
      { cue: 'hold', ms: 4000, open: 1 },
      { cue: 'out', ms: 4000, open: 0 },
      { cue: 'hold', ms: 4000, open: 0 },
    ],
  },
  sigh: {
    rounds: 7,
    phases: [
      { cue: 'in', ms: 2000, open: 0.75 },
      { cue: 'again', ms: 1200, open: 1 },
      { cue: 'longOut', ms: 6000, open: 0 },
    ],
  },
};

const EASE = 'cubic-bezier(.37,0,.63,1)'; // ease-in-out sine: no snaps at the turn of a breath

const CAN_VIBRATE = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
const VIBRATION: Record<Phase['cue'], number | number[]> = { in: 70, again: 40, hold: 30, out: [50, 110, 50], longOut: [50, 110, 50] };

// Back to front, like the logo. Angles fan out as the lotus opens.
const PETALS = [
  { angle: -62, scale: 0.74, fill: '#B7C8E2' },
  { angle: 62, scale: 0.74, fill: '#B7C8E2' },
  { angle: -33, scale: 0.88, fill: '#7F9DCB' },
  { angle: 33, scale: 0.88, fill: '#7F9DCB' },
  { angle: 0, scale: 1, fill: '#4A6FA5' },
];
const PETAL = 'M0 0 C-48 -60 -42 -152 0 -200 C42 -152 48 -60 0 0 Z';

function BreathingLotus({ open, ms, ripple }: { open: number; ms: number; ripple: number }) {
  const k = 0.72 + 0.28 * open;
  const t = (transform: string): CSSProperties => ({ transitionDuration: `${ms}ms`, transitionTimingFunction: EASE, transform });
  return (
    <svg viewBox="0 0 440 360" aria-hidden="true" className="mx-auto w-full max-w-[22rem]">
      <g transform="translate(220 250)">
        <circle cy={-90} r={160} className="breath-part glow fill-pond" style={t(`scale(${0.62 + 0.38 * open})`)} />
        <ellipse key={ripple} cy={44} rx={150} ry={22} fill="none" strokeWidth={2} className="ripple stroke-lotus" />
        <ellipse cy={44} rx={130} ry={16} className="fill-line" opacity={0.7} />
        {PETALS.map((p, i) => (
          <path
            key={i}
            d={PETAL}
            fill={p.fill}
            className="breath-part"
            style={t(`rotate(${p.angle * (0.18 + 0.82 * open)}deg) scale(${p.scale * k})`)}
          />
        ))}
        <circle cy={-6} r={9} fill="#E3C17A" />
      </g>
    </svg>
  );
}

/** Brown noise through a low-pass filter: a soft, rain-like hush, made in the browser with no audio files. */
function useRain(on: boolean) {
  useEffect(() => {
    if (!on) return;
    const ctx = new AudioContext();
    const len = ctx.sampleRate * 6;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      d[i] = last * 3.5;
    }
    const blend = ctx.sampleRate / 4; // fade the tail into the head so the loop has no click
    for (let i = 0; i < blend; i++) d[len - blend + i] = d[len - blend + i] * (1 - i / blend) + d[i] * (i / blend);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.loopStart = blend / ctx.sampleRate;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1400;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.35, ctx.currentTime + 2);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();
    return () => {
      ctx.close();
    };
  }, [on]);
}

/** Heart rate from the simulated watch: starts the calming curve and remembers where it began. */
function useHeartRate() {
  const { bpm, calmDown } = useStore();
  const [start, setStart] = useState(bpm);
  useEffect(() => {
    calmDown();
  }, [calmDown]);
  const restart = () => {
    setStart(bpm);
    calmDown();
  };
  return { bpm, start, restart };
}

function HeartLine({ bpm, start, done }: { bpm: number | null; start: number | null; done: boolean }) {
  if (!bpm || !start) return null;
  if (done)
    return (
      <p className="mt-3 text-center text-label text-ink">
        {start - bpm >= 4 ? S.exercises.hrDrop(start, bpm) : S.exercises.hrSteady(bpm)}
      </p>
    );
  return (
    <p className="mt-3 text-center text-caption text-slate">
      {S.exercises.heartRate} <span className="font-semibold text-ink" aria-label={S.heartRate(bpm)}>{bpm}</span> {S.bpm}
      {bpm < start && <span aria-hidden="true" className="text-sage"> ↓</span>} · {S.exercises.fromWatch}
    </p>
  );
}

function FeelCheck({ onTalk }: { onTalk: () => void }) {
  const [feel, setFeel] = useState<keyof typeof S.exercises.feel.options | null>(null);
  const { feel: F } = S.exercises;
  return (
    <div className="mt-6 text-center animate-in">
      <p className="text-label font-semibold">{F.question}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {(Object.keys(F.options) as (keyof typeof F.options)[]).map((k) => (
          <Chip key={k} aria-pressed={feel === k} onClick={() => setFeel(k)} className={feel === k ? 'border-lotus bg-pond' : ''}>
            {F.options[k]}
          </Chip>
        ))}
      </div>
      <div aria-live="polite">
        {feel && <p className="mt-3 text-label text-slate animate-in">{F.replies[feel]}</p>}
        {feel === 'worse' && <Button className="mt-3 animate-in" onClick={onTalk}>{F.talk}</Button>}
      </div>
    </div>
  );
}

function Toggle({ on, onChange, children }: { on: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => onChange(!on)}
      className={`flex min-h-11 items-center gap-2 rounded-full border px-4 text-caption transition-colors ${on ? 'border-lotus bg-pond text-lotus' : 'border-line bg-surface text-slate'}`}
    >
      <span aria-hidden="true" className={`size-2 rounded-full ${on ? 'bg-lotus' : 'bg-line'}`} />
      {children}
    </button>
  );
}

function Breathing({ initial, onClose, onTalk }: { initial: Breath; onClose: () => void; onTalk: () => void }) {
  const [pace, setPace] = useState(initial);
  const [step, setStep] = useState(-1); // -1: a short settle before the first breath
  const [rain, setRain] = useState(false);
  const hr = useHeartRate();
  useRain(rain);

  const { phases, rounds } = PACES[pace];
  const total = phases.length * rounds;
  const done = step >= total;
  const phase = step < 0 ? null : phases[step % phases.length];

  useEffect(() => {
    if (done) return;
    const id = setTimeout(() => setStep((s) => s + 1), phase ? phase.ms : 800);
    return () => clearTimeout(id);
  }, [step, done, phase]);

  // Haptics so the eyes can close: one pulse to breathe in, a double pulse to breathe out, a light tick to hold.
  // Pulses under ~30 ms are too short for many Android motors to be felt. iPhones have no Vibration API.
  const [buzz, setBuzz] = useState(CAN_VIBRATE);
  useEffect(() => {
    if (buzz && phase && !done) navigator.vibrate(VIBRATION[phase.cue]);
    // buzz is read, not a dependency: switching it on already pulses once in toggleBuzz.
  }, [phase, step, done]);
  const toggleBuzz = (on: boolean) => {
    setBuzz(on);
    if (on) navigator.vibrate(VIBRATION.in); // inside the tap, so the user feels it straight away
  };

  const restart = (p: Breath = pace) => {
    setPace(p);
    setStep(-1);
    hr.restart();
  };

  return (
    <Page
      footer={
        done ? (
          <>
            <Button onClick={onClose}>{S.exercises.done}</Button>
            <Button variant="secondary" onClick={() => restart()}>{S.exercises.again}</Button>
          </>
        ) : (
          <Button variant="secondary" onClick={onClose}>{S.exercises.stop}</Button>
        )
      }
    >
      <h1 className="text-title font-medium">{S.exercises.list[pace].title}</h1>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div role="group" aria-label={S.exercises.paceLabel} className="flex rounded-full border border-line bg-surface p-1">
          {(Object.keys(PACES) as Breath[]).map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={pace === p}
              onClick={() => restart(p)}
              className={`min-h-9 rounded-full px-3 text-caption transition-colors ${pace === p ? 'bg-lotus font-semibold text-white' : 'text-slate'}`}
            >
              {S.exercises.paces[p]}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Toggle on={rain} onChange={setRain}>{S.exercises.sound}</Toggle>
          {CAN_VIBRATE && <Toggle on={buzz} onChange={toggleBuzz}>{S.exercises.vibrate}</Toggle>}
        </div>
      </div>

      <div className="flex min-h-[calc(100dvh-16rem)] flex-col justify-center">
        <BreathingLotus open={done ? 1 : (phase?.open ?? 0)} ms={done ? 1600 : (phase?.ms ?? 800)} ripple={Math.floor(Math.max(step, 0) / phases.length)} />
      <p aria-live="polite" className="text-center font-heading text-[28px] leading-9 text-deep-water">
        {done ? S.exercises.breathingDone : phase ? S.exercises.cues[phase.cue] : ' '}
      </p>
      {!done && (
        <Caption className="mt-1 text-center">{S.exercises.round(Math.min(Math.floor(Math.max(step, 0) / phases.length) + 1, rounds), rounds)}</Caption>
      )}
      <HeartLine bpm={hr.bpm} start={hr.start} done={done} />
      {done && <FeelCheck onTalk={onTalk} />}
      </div>
    </Page>
  );
}

// The scene calms as you go: fewer ripples, and the light warms on the last steps.
const GROUND_BG = ['bg-pond', 'bg-pond', 'bg-mist', 'bg-mist', 'bg-pollen-tint', 'bg-pollen-tint'];

function Grounding({ onClose, onTalk }: { onClose: () => void; onTalk: () => void }) {
  const steps = S.exercises.steps;
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  const done = i >= steps.length;
  const need = steps.length - i;
  const full = !done && n >= need;

  useEffect(() => {
    if (!full) return;
    const id = setTimeout(() => {
      setI((x) => x + 1);
      setN(0);
    }, 900);
    return () => clearTimeout(id);
  }, [full]);

  return (
    <div className={`flex h-full flex-col transition-colors duration-[2000ms] ${GROUND_BG[i]}`}>
      <Page
        footer={
          done ? (
            <Button onClick={onClose}>{S.exercises.done}</Button>
          ) : (
            <>
              <Button disabled={full} onClick={() => setN(n + 1)}>{S.exercises.gotOne}</Button>
              <Button variant="secondary" onClick={onClose}>{S.exercises.stop}</Button>
            </>
          )
        }
      >
        <h1 className="text-title font-medium">{S.exercises.list.grounding.title}</h1>
        {done ? (
          <div className="flex min-h-[calc(100dvh-16rem)] flex-col items-center justify-center text-center animate-in">
            <p className="font-heading text-display font-semibold text-deep-water">{S.exercises.groundingDone}</p>
            <FeelCheck onTalk={onTalk} />
          </div>
        ) : (
          <div key={i} className="flex min-h-[calc(100dvh-16rem)] flex-col items-center justify-center text-center animate-in">
            <svg viewBox="0 0 240 240" aria-hidden="true" className="w-64">
              {Array.from({ length: need }, (_, r) => (
                <circle key={r} cx={120} cy={120} r={52 + r * 14} fill="none" strokeWidth={1.5} className="ring stroke-lotus" style={{ animationDelay: `${r * 0.8}s`, opacity: 0.5 }} />
              ))}
              {Array.from({ length: need }, (_, d) => {
                const a = (d / need) * Math.PI * 2 - Math.PI / 2;
                return (
                  <circle
                    key={`d${d}`}
                    cx={120 + Math.cos(a) * 96}
                    cy={120 + Math.sin(a) * 96}
                    r={10}
                    strokeWidth={2}
                    className={`stroke-lotus transition-colors duration-500 ${d < n ? 'fill-lotus' : 'fill-surface'}`}
                  />
                );
              })}
              <text x={120} y={120} textAnchor="middle" dominantBaseline="central" className="fill-deep-water font-heading text-[88px] font-semibold">
                {need}
              </text>
            </svg>
            <Caption className="mt-2">{S.exercises.stepOf(i + 1, steps.length)}</Caption>
            <p className="mt-2 font-heading text-title text-deep-water">{steps[i]}</p>
            <p aria-live="polite" className="mt-2 text-caption text-slate">{S.exercises.noticed(n, need)}</p>
          </div>
        )}
      </Page>
    </div>
  );
}

export function ExerciseView({ which, onClose }: { which: Exercise; onClose: () => void }) {
  const { dispatch } = useStore();
  const talk = () => {
    onClose();
    dispatch({ type: 'patch', patch: { view: 'chat' } });
  };
  return which === 'grounding' ? <Grounding onClose={onClose} onTalk={talk} /> : <Breathing initial={which} onClose={onClose} onTalk={talk} />;
}

const ORDER: Exercise[] = ['breathing', 'box', 'sigh', 'grounding'];

export function ExercisesTab() {
  const { setOverlay } = useStore();
  return (
    <Page>
      <h1 className="text-display font-semibold">{S.exercises.title}</h1>
      <p className="mt-2 text-slate">{S.exercises.intro}</p>
      <div className="mt-5 space-y-3">
        {ORDER.map((e) => (
          <button
            key={e}
            type="button"
            onClick={() => setOverlay(e)}
            className="flex w-full items-center gap-4 rounded-card border border-line bg-surface p-5 text-left transition-colors hover:bg-mist"
          >
            <span className="flex-1">
              <span className="flex items-center justify-between gap-2">
                <span className="font-heading text-title font-medium text-deep-water">{S.exercises.list[e].title}</span>
                <span className="shrink-0 rounded-full bg-pond px-2.5 py-0.5 text-caption text-lotus">{S.exercises.list[e].length}</span>
              </span>
              <span className="mt-1 block text-label text-slate">{S.exercises.list[e].body}</span>
            </span>
          </button>
        ))}
      </div>
    </Page>
  );
}
