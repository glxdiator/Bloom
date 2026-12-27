'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { clearAll, useStore } from '@/lib/store';
import { S } from '@/lib/strings';
import { Button, Caption, Card, Page, Sheet } from './ui';

/** "Delete everything" (or "Start over"): confirm, clear both storage areas, back to welcome. */
export function DeleteAll({ label = S.del.action, body = S.del.body }: { label?: string; body?: string }) {
  const { state, dispatch } = useStore();
  const [open, setOpen] = useState(false);
  const confirm = () => {
    clearAll();
    dispatch({ type: 'reset', demoMode: state.demoMode });
  };

  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>{label}</Button>
      <Sheet open={open} onClose={() => setOpen(false)} label={`${label}?`}>
        <h2 className="text-title font-medium">{`${label}?`}</h2>
        <p className="mt-2 text-slate">{body}</p>
        <div className="mt-5 space-y-3">
          <Button variant="urgent" onClick={confirm}>{label}</Button>
          <Button variant="secondary" onClick={() => setOpen(false)}>{S.del.cancel}</Button>
        </div>
      </Sheet>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="mt-4">
      <h2 className="text-title font-medium">{title}</h2>
      {children}
    </Card>
  );
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="mt-3 flex min-h-11 cursor-pointer items-center justify-between gap-3 text-label">
      {label}
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="relative h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full bg-line transition-colors before:absolute before:top-0.5 before:left-0.5 before:size-6 before:rounded-full before:bg-white before:shadow-sm before:transition-transform checked:bg-lotus checked:before:translate-x-5"
      />
    </label>
  );
}

function SosForm() {
  const { dispatch } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const save = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim() && phone.trim()) dispatch({ type: 'patch', patch: { sosContact: { name: name.trim(), phone: phone.trim() } } });
  };
  const field = 'mt-1 min-h-11 w-full rounded-btn border border-line px-3';
  return (
    <form onSubmit={save} className="mt-3 space-y-3">
      <label className="block text-label font-semibold">
        {S.me.sosName}
        <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" className={`${field} font-normal`} />
      </label>
      <label className="block text-label font-semibold">
        {S.me.sosPhone}
        <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" autoComplete="off" className={`${field} font-normal`} />
      </label>
      <Button type="submit" variant="secondary" disabled={!name.trim() || !phone.trim()}>{S.me.sosSave}</Button>
    </form>
  );
}

export function MeTab() {
  const { state, dispatch, bpm, spike } = useStore();
  const { ageGroup, sosContact, wearable, demoMode } = state;

  return (
    <Page>
      <h1 className="text-display font-semibold">{S.me.title}</h1>

      <Section title={S.me.age}>
        <p className="mt-2 text-slate">{ageGroup && S.welcome.ages[ageGroup]}</p>
        <div className="mt-3">
          <DeleteAll label={S.me.startOver} body={S.me.startOverBody} />
        </div>
      </Section>

      {ageGroup === 'adult' && (
        <Section title={S.me.sos}>
          <Caption className="mt-1">{S.me.sosBody}</Caption>
          {sosContact ? (
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-label">{sosContact.name} · {sosContact.phone}</p>
              <Button small variant="secondary" onClick={() => dispatch({ type: 'patch', patch: { sosContact: null } })}>{S.me.sosRemove}</Button>
            </div>
          ) : (
            <SosForm />
          )}
        </Section>
      )}

      <Section title={S.me.wearable}>
        <Caption className="mt-1">{S.me.wearableBody}</Caption>
        <Switch checked={wearable.connected} onChange={(connected) => dispatch({ type: 'patch', patch: { wearable: { connected } } })} label={S.me.wearableSwitch} />
        {wearable.connected && bpm && (
          <>
            <p className="mt-2 text-title font-semibold text-deep-water" aria-label={S.heartRate(bpm)}>
              {bpm} <span className="text-label font-normal text-slate">{S.bpm}</span>
            </p>
            <Button variant="secondary" className="mt-3" onClick={spike}>{S.me.simulate}</Button>
          </>
        )}
      </Section>

      <Section title={S.me.privacy}>
        {S.me.privacyGroups.map((g) => (
          <div key={g.title} className="mt-3">
            <p className="text-label font-semibold">{g.title}</p>
            <Caption>{g.body}</Caption>
          </div>
        ))}
      </Section>

      <Section title={S.me.demoSwitch}>
        <Caption className="mt-1">{S.me.demoNote}</Caption>
        <Switch checked={demoMode} onChange={(v) => dispatch({ type: 'patch', patch: { demoMode: v } })} label={S.me.demoSwitchLabel} />
      </Section>

      <div className="mt-6">
        <DeleteAll />
      </div>
    </Page>
  );
}
