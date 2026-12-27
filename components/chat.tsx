'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { getReply } from '@/lib/engine';
import { maxLevel, ruleLevel } from '@/lib/risk';
import { msg, useStore } from '@/lib/store';
import { S } from '@/lib/strings';
import type { ChipId, Message } from '@/lib/types';
import { HelpRows } from './help';
import { Button, Caption, Chip } from './ui';

export function ChatView() {
  const { state, dispatch, setOverlay } = useStore();
  const { messages, ageGroup, handover } = state;
  const [typing, setTyping] = useState(false);

  async function send(text: string) {
    const user = msg('user', text);
    const all = [...messages, user];
    const highNow = ruleLevel(text) === 'high';
    const level = maxLevel(state.level, ruleLevel(text));
    const mediumTurns = state.mediumTurns + (level === 'low' ? 0 : 1);
    dispatch({ type: 'add', messages: [user] });
    dispatch({ type: 'raise', level });
    dispatch({ type: 'patch', patch: { mediumTurns } });
    setTyping(true);

    const r = await getReply({
      history: all
        .filter((m) => m.text && (m.from === 'user' || m.from === 'bloom'))
        .map((m) => ({ role: m.from === 'user' ? 'user' : 'assistant', content: m.text! })),
      ageGroup,
      level,
      mediumTurns,
      userTurns: all.filter((m) => m.from === 'user').length,
      urgentShown: state.shown.urgent,
      highNow,
      demoMode: state.demoMode,
    });

    const final = maxLevel(level, r.level);
    const chips: ChipId[] = r.chips ?? r.suggest.filter((s) => s !== 'handover');
    const out = [msg('bloom', r.reply, chips.length ? { chips } : {})];
    const shown = { ...state.shown };
    // The full card the first time the chat turns red, and again under every new high-risk message.
    if (final === 'high' && (!shown.urgent || highNow)) {
      out.push(msg('bloom', undefined, { card: 'urgent' }));
      shown.urgent = true;
    } else if (final === 'medium' && !shown.checkin && (mediumTurns >= 2 || r.suggest.includes('handover'))) {
      out.push(msg('bloom', undefined, { card: 'checkin' }));
      shown.checkin = true;
    }
    setTyping(false);
    dispatch({ type: 'raise', level: final });
    dispatch({ type: 'add', messages: out });
    dispatch({ type: 'patch', patch: { shown } });
  }

  const chip = (c: ChipId) => {
    if (c === 'talk') return dispatch({ type: 'add', messages: [msg('bloom', S.script.talk)] });
    setOverlay(c === 'grounding' ? 'grounding' : 'breathing');
  };

  const render = (m: Message) => {
    if (m.card === 'checkin') return <CheckIn m={m} />;
    if (m.card === 'urgent') return <Urgent />;
    return (
      <>
        <Bubble from={m.from} text={m.text!} />
        {m.chips && (
          <div className="mt-3 flex flex-wrap gap-2 animate-in">
            {m.chips.map((c) => <Chip key={c} onClick={() => chip(c)}>{S.chat.chips[c]}</Chip>)}
          </div>
        )}
      </>
    );
  };

  return (
    <>
      {ageGroup === 'teen' && <Banner>{S.chat.teenBanner}</Banner>}
      {state.demoMode && <p className="mx-4 mt-3 rounded-btn border border-line bg-surface px-4 py-2 text-caption text-slate">{S.chat.demoNotice}</p>}
      {handover?.joined && (
        <button
          type="button"
          onClick={() => dispatch({ type: 'patch', patch: { view: 'humanChat' } })}
          className="mx-4 mt-3 flex min-h-12 items-center justify-between rounded-btn border border-line bg-surface px-4 text-label font-semibold text-deep-water"
        >
          {S.chat.pinned[handover.with]}
          <span aria-hidden="true">→</span>
        </button>
      )}
      <Log messages={messages} render={render} typing={typing ? S.brand : null} />
      {state.level === 'high' && (
        <section aria-label={S.help.barLabel} className="border-t border-ember-tint bg-ember-tint/50 px-4 pt-2 pb-2 animate-in">
          <p className="mb-1.5 text-caption font-semibold text-ink">{S.help.barLabel}</p>
          <HelpRows compact />
        </section>
      )}
      <Composer onSend={send} busy={typing} />
    </>
  );
}

/** The scrolling, screen-reader-announced message list. Used by the Bloom chat and the human chat. */
export function Log({ messages, render, typing }: { messages: Message[]; render: (m: Message) => ReactNode; typing: string | null }) {
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' });
  }, [messages.length, typing]);
  return (
    <div role="log" aria-live="polite" aria-label={S.chat.log} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
      {messages.map((m) => <div key={m.id}>{render(m)}</div>)}
      {typing && <TypingDots who={typing} />}
      <div ref={end} />
    </div>
  );
}

export function Bubble({ from, text, name }: { from: Message['from']; text: string; name?: string }) {
  const mine = from === 'user';
  return (
    <div className={`flex animate-in ${mine ? 'justify-end' : ''}`}>
      <p
        className={`max-w-[82%] whitespace-pre-wrap rounded-card px-4 py-3 text-chat ${
          mine ? 'rounded-br-corner bg-lotus text-white' : 'rounded-tl-corner bg-pond text-ink'
        }`}
      >
        {name ? <span className="block text-caption font-semibold text-deep-water">{name}</span> : <span className="sr-only">{mine ? S.chat.you : S.brand}: </span>}
        {text}
      </p>
    </div>
  );
}

function TypingDots({ who }: { who: string }) {
  return (
    <div className="flex animate-in">
      <div className="flex gap-1.5 rounded-card rounded-tl-corner bg-pond px-4 py-4">
        <span className="sr-only">{S.chat.typing(who)}</span>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            aria-hidden="true"
            className="typing-dot size-2 rounded-full bg-slate"
            style={{ animation: `dot 1.2s ease-in-out ${i * 0.15}s infinite` }}
          />
        ))}
      </div>
    </div>
  );
}

export function Composer({ onSend, busy }: { onSend: (text: string) => void; busy: boolean }) {
  const [text, setText] = useState('');
  const submit = () => {
    const t = text.trim();
    if (!t || busy) return;
    onSend(t);
    setText('');
  };
  return (
    <form onSubmit={(e) => (e.preventDefault(), submit())} className="flex items-end gap-2 border-t border-line px-4 pt-3 pb-3">
      <textarea
        rows={1}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
        placeholder={S.chat.placeholder}
        aria-label={S.chat.placeholder}
        className="field-sizing-content max-h-32 min-h-12 flex-1 resize-none rounded-[24px] border border-line bg-surface px-5 py-3 text-chat placeholder:text-slate"
      />
      <button
        type="submit"
        disabled={!text.trim() || busy}
        aria-label={S.chat.send}
        className="flex size-12 shrink-0 items-center justify-center rounded-full bg-lotus text-white transition-opacity disabled:opacity-40"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </button>
    </form>
  );
}

export function Banner({ children }: { children: ReactNode }) {
  return (
    <p className="mx-4 mt-3 flex items-center gap-2 rounded-btn bg-pond px-4 py-2 text-caption text-deep-water">
      <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
      </svg>
      {children}
    </p>
  );
}

function CheckIn({ m }: { m: Message }) {
  const { dispatch } = useStore();
  const answer = () => dispatch({ type: 'answer', id: m.id });
  return (
    <section aria-label={S.chat.checkin.title} className="animate-in rounded-card border border-pollen/30 bg-pollen-tint p-5">
      <h2 className="flex items-start gap-2 text-title font-medium">
        <span aria-hidden="true" className="mt-3 size-2 shrink-0 rounded-full bg-pollen" />
        {S.chat.checkin.title}
      </h2>
      <p className="mt-2 text-label text-ink">{S.chat.checkin.body}</p>
      {!m.answered && (
        <div className="mt-4 space-y-3">
          <Button onClick={() => (answer(), dispatch({ type: 'patch', patch: { view: 'howToStart' } }))}>{S.chat.checkin.yes}</Button>
          <Button variant="secondary" onClick={() => (answer(), dispatch({ type: 'add', messages: [msg('bloom', S.script.notNow)] }))}>
            {S.chat.checkin.no}
          </Button>
        </div>
      )}
    </section>
  );
}

function Urgent() {
  return (
    <section aria-label={S.help.title} className="animate-in">
      <div className="rounded-card border-2 border-ember-tint bg-surface p-5">
        <h2 className="text-title font-medium">{S.help.title}</h2>
        <HelpRows />
      </div>
      <Caption className="mt-3">{S.help.stillHere}</Caption>
    </section>
  );
}
