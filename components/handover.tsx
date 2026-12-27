'use client';

import { useEffect, useState } from 'react';
import { noteLinesFrom } from '@/lib/risk';
import { msg, newHandover, useStore } from '@/lib/store';
import { S } from '@/lib/strings';
import type { NoteLine } from '@/lib/types';
import { Bubble, Composer, Log } from './chat';
import { Lotus } from './Lotus';
import { DeleteAll } from './me';
import { MoodBars } from './mood';
import { Button, Caption, Card, Checkbox, Page } from './ui';

const Tick = () => (
  <svg viewBox="0 0 20 20" className="mt-0.5 size-5 shrink-0 text-sage" aria-hidden="true">
    <circle cx="10" cy="10" r="10" fill="currentColor" />
    <path d="M6 10.5l2.5 2.5L14 7.5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Lock = () => (
  <svg viewBox="0 0 24 24" className="mt-0.5 size-4 shrink-0 text-slate" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);

export function HowToStart() {
  const { state, dispatch } = useStore();
  const userTexts = state.messages.flatMap((m) => (m.from === 'user' && m.text ? [m.text] : []));

  const start = (mode: 'note' | 'fresh') =>
    dispatch({
      type: 'patch',
      patch:
        mode === 'note'
          ? {
              view: 'checkNote',
              handover: newHandover({
                mode,
                lines: noteLinesFrom(userTexts).map((k, i) => ({ id: String(i), text: S.note[k], checked: true })),
              }),
            }
          : { view: 'joining', handover: newHandover({ mode, sentAt: Date.now() }) },
    });

  const option = 'block w-full rounded-card bg-surface p-5 text-left transition-colors hover:bg-pond';
  return (
    <Page
      onBack={() => dispatch({ type: 'patch', patch: { view: 'chat' } })}
      footer={<Caption className="flex items-center gap-2"><span aria-hidden="true" className="size-1.5 rounded-full bg-sage" />{S.handover.howFooter}</Caption>}
    >
      <h1 className="text-display font-semibold">{S.handover.howTitle}</h1>
      <p className="mt-3 text-slate">{S.handover.howBody}</p>
      <div className="mt-6 space-y-4">
        <button type="button" onClick={() => start('note')} className={`${option} border-2 border-lotus`}>
          <span className="inline-block rounded-full bg-pond px-3 py-1 text-caption text-deep-water">{S.handover.noteTag}</span>
          <span className="mt-2 block font-heading text-title font-medium text-deep-water">{S.handover.noteTitle}</span>
          <span className="mt-1 block text-label text-ink">{S.handover.noteBody}</span>
        </button>
        <button type="button" onClick={() => start('fresh')} className={`${option} border border-line`}>
          <span className="block font-heading text-title font-medium text-deep-water">{S.handover.freshTitle}</span>
          <span className="mt-1 block text-label text-ink">{S.handover.freshBody}</span>
        </button>
      </div>
    </Page>
  );
}

export function CheckNote() {
  const { state, dispatch } = useStore();
  const h = state.handover!;
  const set = (patch: Partial<typeof h>) => dispatch({ type: 'handover', patch });
  const setLine = (id: string, p: Partial<NoteLine>) => set({ lines: h.lines.map((l) => (l.id === id ? { ...l, ...p } : l)) });
  const showMood = state.ageGroup === 'adult' && state.mood.length > 0;
  const named = h.includeName && h.firstName.trim();

  return (
    <Page
      footer={
        <>
          <Button
            disabled={!h.lines.some((l) => l.checked)}
            onClick={() => {
              set({ sentAt: Date.now() });
              dispatch({ type: 'patch', patch: { view: 'joining' } });
            }}
          >
            {S.handover.send}
          </Button>
          <Button variant="secondary" onClick={() => dispatch({ type: 'patch', patch: { view: 'howToStart' } })}>{S.handover.goBack}</Button>
        </>
      }
    >
      <h1 className="text-display font-semibold">{S.handover.checkTitle}</h1>
      <p className="mt-3 text-label text-slate">{S.handover.checkBody}</p>
      <Card className="mt-5 px-3 py-2">
        {h.lines.map((l) => (
          <div key={l.id} className="flex items-start">
            <Checkbox checked={l.checked} onChange={(checked) => setLine(l.id, { checked })} label={l.text} />
            <EditableText value={l.text} onSave={(text) => setLine(l.id, { text })} />
          </div>
        ))}
        <div className="my-2 border-t border-line" />
        {showMood && (
          <div className="flex items-start">
            <Checkbox checked={h.includeMood} onChange={(includeMood) => set({ includeMood })} label={S.handover.mood} />
            <div className="flex-1 py-3">
              <p className="text-label text-ink">{S.handover.mood}</p>
              <MoodBars mood={state.mood} small />
            </div>
          </div>
        )}
        <div className="flex items-start">
          <Checkbox checked={h.includeName} onChange={(includeName) => set({ includeName })} label={S.handover.name} />
          <div className="flex-1 py-3">
            <p className="text-label text-ink">{S.handover.name}</p>
            {h.includeName && (
              <input
                value={h.firstName}
                onChange={(e) => set({ firstName: e.target.value })}
                placeholder={S.handover.namePlaceholder}
                aria-label={S.handover.name}
                autoComplete="given-name"
                className="mt-2 min-h-11 w-full rounded-btn border border-line px-3"
              />
            )}
          </div>
        </div>
      </Card>
      <Caption className="mt-4 flex items-start gap-2"><Lock />{named ? S.handover.named : S.handover.anonymous}</Caption>
    </Page>
  );
}

function EditableText({ value, onSave }: { value: string; onSave: (v: string) => void }) {
  const [editing, setEditing] = useState(false);
  if (editing)
    return (
      <input
        autoFocus
        defaultValue={value}
        aria-label={S.handover.editLine}
        onBlur={(e) => (e.target.value.trim() && onSave(e.target.value.trim()), setEditing(false))}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        className="my-1.5 min-h-11 flex-1 rounded-btn border border-lotus px-3 text-label"
      />
    );
  return (
    <button type="button" onClick={() => setEditing(true)} className="min-h-11 flex-1 py-3 text-left text-label text-ink">
      <span className="sr-only">{S.handover.editLine}: </span>
      {value}
    </button>
  );
}

export function Joining() {
  const { state, dispatch, setOverlay } = useStore();
  const h = state.handover!;

  // Demo: Maria "joins" after 8 s; the screen never navigates by itself.
  useEffect(() => {
    if (h.joined) return;
    const id = setTimeout(() => dispatch({ type: 'handover', patch: { joined: true } }), 8000);
    return () => clearTimeout(id);
  }, [h.joined, dispatch]);

  return (
    <Page
      onBack={() => dispatch({ type: 'patch', patch: { view: 'chat' } })}
      footer={
        <>
          <div aria-live="polite">
            {h.joined && (
              <Button className="animate-in" onClick={() => dispatch({ type: 'patch', patch: { view: 'humanChat' } })}>{S.handover.joined}</Button>
            )}
          </div>
          <Button variant={h.joined ? 'secondary' : 'primary'} onClick={() => setOverlay('breathing')}>{S.handover.breathe}</Button>
          <Button variant="secondary" onClick={() => dispatch({ type: 'patch', patch: { view: 'receipt' } })}>{S.handover.seeShared}</Button>
        </>
      }
    >
      <div className="text-center">
        <Lotus opening className="mx-auto mt-2 h-24 w-auto" />
        <h1 className="mt-6 text-display font-semibold">{S.handover.joiningTitle}</h1>
        <p className="mt-2 text-slate">{h.mode === 'fresh' ? S.handover.joiningFresh : S.handover.joiningNote}</p>
      </div>
      <Card className="mt-6">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="flex size-12 items-center justify-center rounded-full bg-pond font-heading font-semibold text-deep-water">
            {S.handover.initials}
          </span>
          <div>
            <p className="text-label font-semibold">{S.handover.proName}</p>
            <Caption>{S.handover.proRole}</Caption>
          </div>
        </div>
        <ul className="mt-4 space-y-2">
          {S.handover.proChecks.map((c) => <li key={c} className="flex gap-2 text-label"><Tick />{c}</li>)}
        </ul>
      </Card>
    </Page>
  );
}

export function HumanChat() {
  const { state, dispatch } = useStore();
  const h = state.handover!;
  const who = h.with;
  const script = who === 'counsellor' ? S.script.counsellor : h.mode === 'fresh' ? [S.script.mariaFresh, ...S.script.maria.slice(1)] : S.script.maria;
  const next = script[h.thread.filter((m) => m.from === who).length];
  const due = !!next && (h.thread.length === 0 || h.thread.at(-1)!.from === 'user');
  const [typing, setTyping] = useState(false);

  // Scripted professional: answers each user message with the next line, while lines remain.
  useEffect(() => {
    if (!due) return;
    setTyping(true);
    const id = setTimeout(() => {
      setTyping(false);
      dispatch({ type: 'handover', patch: { thread: [...h.thread, msg(who, next)] } });
    }, 1400);
    return () => (clearTimeout(id), setTyping(false));
  }, [due, h.thread, next, who, dispatch]);

  return (
    <>
      <div className="border-b border-line px-4 py-3">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-full bg-pond font-heading text-label font-semibold text-deep-water">
            {who === 'maria' ? S.handover.initials : S.handover.counsellorInitials}
          </span>
          <div className="flex-1">
            <p className="text-label font-semibold">{S.handover.persona[who]}</p>
            <span className="mt-1 inline-block rounded-full bg-sage px-2.5 py-0.5 text-caption font-semibold text-ink">{S.handover.humanPill}</span>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <Button variant="text" small className="-ml-4" onClick={() => dispatch({ type: 'patch', patch: { view: 'chat' } })}>← {S.handover.backToBloom}</Button>
          {who === 'maria' && (
            <Button variant="text" small onClick={() => dispatch({ type: 'patch', patch: { view: 'receipt' } })}>{S.handover.whatShared}</Button>
          )}
        </div>
        <Caption>{S.handover.simulated}</Caption>
      </div>
      <Log
        messages={h.thread}
        typing={typing ? S.handover.names[who] : null}
        render={(m) => <Bubble from={m.from} text={m.text!} name={m.from === 'user' ? undefined : S.handover.names[who]} />}
      />
      <Composer busy={false} onSend={(text) => dispatch({ type: 'handover', patch: { thread: [...h.thread, msg('user', text)] } })} />
    </>
  );
}

export function Receipt() {
  const { state, dispatch } = useStore();
  const h = state.handover!;
  const adult = state.ageGroup === 'adult';
  const name = h.includeName && h.firstName.trim();

  const shared =
    h.mode === 'fresh'
      ? [S.handover.nothing]
      : [
          ...h.lines.filter((l) => l.checked).map((l) => l.text),
          ...(h.includeMood && adult ? [S.handover.mood] : []),
          ...(name ? [S.handover.namedAs(name)] : []),
        ];
  const stays = [S.handover.stays.chat, ...(adult ? [S.handover.stays.mood] : []), ...(name ? [] : [S.handover.stays.name])];

  return (
    <Page
      footer={
        <>
          <Button onClick={() => dispatch({ type: 'patch', patch: { view: h.joined ? 'humanChat' : 'joining' } })}>{S.handover.backToMaria}</Button>
          <DeleteAll />
        </>
      }
    >
      <h1 className="text-display font-semibold">{S.handover.receiptTitle}</h1>
      <p className="mt-3 text-label text-slate">{S.handover.receiptBody}</p>
      <Card className="mt-5">
        <h2 className="font-sans text-label font-semibold text-ink">{S.handover.canSee}</h2>
        <ul className="mt-3 space-y-2">{shared.map((s) => <li key={s} className="flex gap-2 text-label"><Tick />{s}</li>)}</ul>
      </Card>
      <Card className="mt-4 border-0 bg-pond">
        <h2 className="font-sans text-label font-semibold text-ink">{S.handover.staysTitle}</h2>
        <ul className="mt-3 space-y-2">{stays.map((s) => <li key={s} className="flex gap-2 text-label"><Lock />{s}</li>)}</ul>
      </Card>
      <Card className="mt-4">
        <h2 className="font-sans text-label font-semibold text-ink">{S.handover.serversTitle}</h2>
        <p className="mt-2 text-label text-slate">{S.handover.servers}</p>
        {h.sentAt && <Caption className="mt-2">{S.handover.at(new Date(h.sentAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }))}</Caption>}
      </Card>
    </Page>
  );
}
