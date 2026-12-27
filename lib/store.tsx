'use client';

import { createContext, useCallback, useContext, useEffect, useReducer, useRef, useState, type Dispatch, type ReactNode } from 'react';
import { maxLevel } from './risk';
import { S } from './strings';
import type { AppState, Exercise, Handover, Level, Message } from './types';

const KEY = 'bloom:v1';

export const initialState: AppState = {
  view: 'welcome',
  ageGroup: null,
  consentGiven: false,
  demoMode: false,
  messages: [],
  level: 'low',
  mediumTurns: 0,
  shown: { checkin: false, urgent: false },
  handover: null,
  mood: [],
  sosContact: null,
  wearable: { connected: false },
  smiles: [],
};

export type Patch = Partial<Omit<AppState, 'level'>>;

type Action =
  | { type: 'load'; state: AppState }
  | { type: 'patch'; patch: Patch }
  | { type: 'raise'; level: Level }
  | { type: 'add'; messages: Message[] }
  | { type: 'answer'; id: string }
  | { type: 'handover'; patch: Partial<Handover> }
  | { type: 'reset'; demoMode: boolean };

function reducer(s: AppState, a: Action): AppState {
  switch (a.type) {
    case 'load':
      return a.state;
    case 'patch':
      return { ...s, ...a.patch };
    case 'raise': // the only way the level changes, and it never goes down
      return { ...s, level: maxLevel(s.level, a.level) };
    case 'add':
      return { ...s, messages: [...s.messages, ...a.messages] };
    case 'answer':
      return { ...s, messages: s.messages.map((m) => (m.id === a.id ? { ...m, answered: true } : m)) };
    case 'handover':
      return s.handover ? { ...s, handover: { ...s.handover, ...a.patch } } : s;
    case 'reset':
      return { ...initialState, demoMode: a.demoMode };
  }
}

// Adults persist in localStorage; teens and undecided users only in sessionStorage (under-18 mode).
function save(s: AppState) {
  try {
    if (!s.ageGroup) return clearAll();
    const [keep, drop] = s.ageGroup === 'adult' ? [localStorage, sessionStorage] : [sessionStorage, localStorage];
    keep.setItem(KEY, JSON.stringify(s));
    drop.removeItem(KEY);
  } catch {
    // storage blocked: the app still works for this page view
  }
}

function load(): AppState | null {
  try {
    const raw = localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY);
    return raw ? { ...initialState, ...JSON.parse(raw) } : null;
  } catch {
    return null;
  }
}

export function clearAll() {
  try {
    localStorage.removeItem(KEY);
    sessionStorage.removeItem(KEY);
  } catch {}
}

export const msg = (from: Message['from'], text?: string, extra: Partial<Message> = {}): Message => ({
  // Not crypto.randomUUID: it only exists on HTTPS/localhost, and teammates open the app over plain http on the LAN.
  id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`,
  at: Date.now(),
  from,
  text,
  ...extra,
});

// After onboarding the app opens on Home; the stage demo goes straight to the conversation.
export const startChat = (demoMode: boolean): Patch => ({ view: demoMode ? 'chat' : 'home', messages: [msg('bloom', S.script.opening)] });

export const newHandover = (p: Partial<Handover>): Handover => ({
  mode: 'fresh',
  lines: [],
  includeMood: false,
  includeName: false,
  firstName: '',
  sentAt: null,
  joined: false,
  with: 'maria',
  thread: [],
  ...p,
});

type Ctx = {
  state: AppState;
  dispatch: Dispatch<Action>;
  overlay: Exercise | null;
  setOverlay: (e: Exercise | null) => void;
  bpm: number | null;
  /** Recent heart-rate readings, oldest first, for the sparkline. */
  bpmHistory: number[];
  spike: () => void;
  /** Starts a simulated slow-down of the heart rate while an exercise runs. */
  calmDown: () => void;
};

const StoreContext = createContext<Ctx | null>(null);

const TICK_MS = 1000; // one reading a second
const CALM_MS = 60_000;
export const HISTORY = 180; // the last 3 minutes

const walk = (prev: number) => Math.min(80, Math.max(66, prev + Math.round(Math.random() * 2 - 1)));

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [ready, setReady] = useState(false);
  const [overlay, setOverlay] = useState<Exercise | null>(null);
  const [bpmHistory, setHistory] = useState<number[]>([]);
  const hr = useRef({ spikeUntil: 0, calmFrom: 0, calmTo: 0, calmAt: 0 });

  useEffect(() => {
    const demo = new URLSearchParams(location.search).get('demo') === '1';
    const s = load() ?? initialState;
    // Opening /app always lands on Home once onboarding is done; unfinished onboarding resumes where it was.
    const onboarded = s.ageGroup === 'adult' || (s.ageGroup === 'teen' && s.consentGiven);
    // Demo mode follows the URL on every load, so one visit to ?demo=1 never sticks.
    dispatch({ type: 'load', state: { ...s, demoMode: demo, ...(onboarded ? { view: 'home' as const } : {}) } });
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) save(state);
  }, [ready, state]);

  // Simulated wearable: heart rate only, never stored, never interpreted as an emotion.
  const connected = state.wearable.connected;
  useEffect(() => {
    if (!connected) {
      setHistory([]);
      return;
    }
    let v = 72;
    setHistory(Array.from({ length: HISTORY }, () => (v = walk(v))));
    const id = setInterval(() => {
      const { spikeUntil, calmFrom, calmTo, calmAt } = hr.current;
      const now = Date.now();
      setHistory((h) => {
        const prev = h.at(-1) ?? 72;
        let next: number;
        if (now < spikeUntil) next = 118 + Math.round(Math.random() * 8);
        else if (now - calmAt < CALM_MS) {
          const p = 1 - (1 - (now - calmAt) / CALM_MS) ** 2; // eases out: drops fastest at the start
          next = Math.round(calmFrom - (calmFrom - calmTo) * p + Math.random() * 2 - 1);
        } else next = prev > 82 ? prev - 2 : walk(prev);
        return [...h.slice(1 - HISTORY), next];
      });
    }, TICK_MS);
    return () => clearInterval(id);
  }, [connected]);

  const bpm = bpmHistory.at(-1) ?? null;
  const bpmNow = useRef(bpm);
  bpmNow.current = bpm;

  const spike = useCallback(() => {
    hr.current = { ...hr.current, spikeUntil: Date.now() + 20_000, calmAt: 0 };
    setHistory((h) => [...h.slice(1), 122]);
    dispatch({ type: 'add', messages: [msg('bloom', S.script.heartRate, { chips: ['breatheWithMe'] })] });
    dispatch({ type: 'patch', patch: { view: 'chat' } });
  }, []);

  const calmDown = useCallback(() => {
    const from = bpmNow.current;
    if (from) hr.current = { spikeUntil: 0, calmFrom: from, calmTo: Math.min(68, from - 4), calmAt: Date.now() };
  }, []);

  if (!ready) return null;
  return (
    <StoreContext.Provider value={{ state, dispatch, overlay, setOverlay, bpm, bpmHistory, spike, calmDown }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore outside StoreProvider');
  return ctx;
}
