'use client';

import { useState, type FormEvent } from 'react';
import { startChat, useStore } from '@/lib/store';
import { S } from '@/lib/strings';
import type { AgeGroup } from '@/lib/types';
import { HelpRows } from './help';
import { Lotus } from './Lotus';
import { Button, Caption, Card, Page } from './ui';

const AGES: AgeGroup[] = ['adult', 'teen', 'under14'];

export function Welcome() {
  const { state, dispatch } = useStore();
  const [age, setAge] = useState<AgeGroup | null>(null);

  const start = () =>
    dispatch({
      type: 'patch',
      patch: age === 'adult' ? { ageGroup: age, ...startChat(state.demoMode) } : { ageGroup: age, view: age === 'teen' ? 'consent' : 'blocked' },
    });

  return (
    <Page
      footer={
        <>
          <Caption className="flex items-start gap-2">
            <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-sage" />
            {S.welcome.privacy}
          </Caption>
          <Button disabled={!age} onClick={start}>{S.welcome.start}</Button>
        </>
      }
    >
      <Lotus className="mt-6 h-12 w-auto" />
      <h1 className="mt-6 text-display font-semibold">{S.welcome.title}</h1>
      <p className="mt-3 text-slate">{S.welcome.intro}</p>
      <fieldset className="mt-8 space-y-3">
        <legend className="mb-3 text-label font-semibold">{S.welcome.question}</legend>
        {AGES.map((a) => (
          <label
            key={a}
            className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-btn border bg-surface px-4 text-label ${
              age === a ? 'border-lotus ring-1 ring-lotus' : 'border-line'
            }`}
          >
            <input type="radio" name="age" checked={age === a} onChange={() => setAge(a)} className="size-5 accent-lotus" />
            {S.welcome.ages[a]}
          </label>
        ))}
      </fieldset>
    </Page>
  );
}

export function Blocked() {
  const { dispatch } = useStore();
  return (
    <Page>
      <Lotus className="mt-6 h-12 w-auto" />
      <h1 className="mt-6 text-title font-medium">{S.blocked.title}</h1>
      <p className="mt-3 text-slate">{S.blocked.body}</p>
      <Card className="mt-6">
        <HelpRows />
      </Card>
      <Button variant="text" small className="mt-4 -ml-4" onClick={() => dispatch({ type: 'patch', patch: { ageGroup: null, view: 'welcome' } })}>
        {S.blocked.change}
      </Button>
    </Page>
  );
}

export function Consent() {
  const { state, dispatch } = useStore();
  // The parent's email lives only in this component: never stored, never sent.
  const [email, setEmail] = useState('');
  const [error, setError] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError(true);
    setEmail('');
    setSent(true);
  };

  return (
    <Page onBack={() => dispatch({ type: 'patch', patch: { ageGroup: null, view: 'welcome' } })}>
      <h1 className="text-title font-medium">{S.consent.title}</h1>
      <p className="mt-3 text-slate">{S.consent.body}</p>
      {!sent ? (
        <form onSubmit={submit} noValidate className="mt-6 space-y-3">
          <label htmlFor="parent-email" className="block text-label font-semibold">{S.consent.emailLabel}</label>
          <input
            id="parent-email"
            type="email"
            autoComplete="off"
            value={email}
            onChange={(e) => (setEmail(e.target.value), setError(false))}
            aria-invalid={error}
            aria-describedby={error ? 'email-error' : undefined}
            className="min-h-12 w-full rounded-btn border border-line bg-surface px-4"
          />
          {error && <p id="email-error" className="text-caption text-ember">{S.consent.emailError}</p>}
          <Button type="submit">{S.consent.send}</Button>
        </form>
      ) : (
        <Card className="mt-6 animate-in" >
          <h2 className="text-title font-medium" aria-live="polite">{S.consent.sent}</h2>
          <p className="mt-2 text-slate">{S.consent.sentBody}</p>
          <p className="mt-5 text-caption font-semibold uppercase tracking-wide text-slate">{S.consent.demoTag}</p>
          <Button className="mt-2" variant="secondary" onClick={() => dispatch({ type: 'patch', patch: { consentGiven: true, ...startChat(state.demoMode) } })}>
            {S.consent.approve}
          </Button>
        </Card>
      )}
    </Page>
  );
}
