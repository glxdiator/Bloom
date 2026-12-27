'use client';

import { useState, type ComponentType } from 'react';
import { StoreProvider, useStore } from '@/lib/store';
import { S } from '@/lib/strings';
import type { Tab, View } from '@/lib/types';
import { ChatView } from './chat';
import { ExerciseView, ExercisesTab } from './exercises';
import { HomeTab } from './home';
import { TAB_ICONS } from './icons';
import { CheckNote, HowToStart, HumanChat, Joining, Receipt } from './handover';
import { HelpRows } from './help';
import { Lotus } from './Lotus';
import { MeTab } from './me';
import { MoodTab } from './mood';
import { Blocked, Consent, Welcome } from './onboarding';
import { Button, Sheet } from './ui';

const VIEWS: Record<View, ComponentType> = {
  welcome: Welcome,
  blocked: Blocked,
  consent: Consent,
  home: HomeTab,
  chat: ChatView,
  exercises: ExercisesTab,
  mood: MoodTab,
  me: MeTab,
  howToStart: HowToStart,
  checkNote: CheckNote,
  joining: Joining,
  humanChat: HumanChat,
  receipt: Receipt,
};

const TABS: Tab[] = ['home', 'chat', 'exercises', 'mood', 'me'];

export default function BloomApp() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}

function Shell() {
  const { state, overlay, setOverlay } = useStore();
  const Current = VIEWS[state.view];
  const isTab = (TABS as View[]).includes(state.view);

  return (
    <div className="mx-auto flex h-dvh max-w-[430px] flex-col bg-mist sm:border-x sm:border-line">
      <Header />
      <main key={state.view} className="flex min-h-0 flex-1 flex-col">
        <Current />
      </main>
      {isTab && <TabBar />}
      <Sheet full open={!!overlay} onClose={() => setOverlay(null)} label={overlay ? S.exercises.list[overlay].title : ''}>
        {overlay && <ExerciseView which={overlay} onClose={() => setOverlay(null)} />}
      </Sheet>
    </div>
  );
}

function Header() {
  const { bpm } = useStore();
  const [open, setOpen] = useState(false);
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line px-4">
      <Lotus className="h-6 w-auto" />
      <span className="font-heading text-title font-semibold text-deep-water">{S.brand}</span>
      {bpm && (
        <span className="ml-auto text-caption text-slate" aria-label={S.heartRate(bpm)}>
          {bpm} {S.bpm}
        </span>
      )}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`${bpm ? '' : 'ml-auto'} flex min-h-11 items-center gap-2 rounded-full bg-ember-tint px-4 text-caption font-semibold text-ink`}
      >
        <span aria-hidden="true" className="size-2 rounded-full bg-ember" />
        {S.getHelp}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} label={S.getHelp}>
        <h2 className="text-title font-medium">{S.help.title}</h2>
        <HelpRows after={() => setOpen(false)} />
        <Button variant="secondary" className="mt-4" onClick={() => setOpen(false)}>{S.close}</Button>
      </Sheet>
    </header>
  );
}

function TabBar() {
  const { state, dispatch } = useStore();
  return (
    <nav aria-label={S.tabs.label} className="grid shrink-0 grid-cols-5 border-t border-line bg-surface px-1 pt-1.5 pb-2">
      {TABS.map((t) => {
        const active = state.view === t;
        // Mood stays in place for under-18s so the bar looks the same for everyone; the tab explains why it's empty.
        const dim = t === 'mood' && state.ageGroup !== 'adult';
        return (
          <button
            key={t}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => dispatch({ type: 'patch', patch: { view: t } })}
            className={`flex min-h-12 flex-col items-center justify-center gap-0.5 text-caption transition-colors ${
              active ? 'font-semibold text-lotus' : 'text-slate hover:text-deep-water'
            } ${dim ? 'opacity-45' : ''}`}
          >
            <span className={`flex h-7 w-14 items-center justify-center rounded-full transition-colors duration-300 ${active ? 'bg-pond' : ''}`}>
              {TAB_ICONS[t]}
            </span>
            {S.tabs[t]}
          </button>
        );
      })}
    </nav>
  );
}
