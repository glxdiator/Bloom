'use client';

import { useState, type ReactNode } from 'react';
import { newHandover, useStore, type Patch } from '@/lib/store';
import { S } from '@/lib/strings';
import { Button, Caption, Sheet } from './ui';

type Row = 'connect' | 'adult' | 'sos' | 'child' | 'type';
type Action = { title: string; caption: string; label: string; pill: string; href?: string; onClick?: () => void; variant: 'primary' | 'urgent' | 'secondary' };

/**
 * The urgent-help options for the current age group. The full rows are used by the chat card and the
 * "Get help now" sheet; `compact` is the one-line bar pinned above the message box while the risk is high.
 */
export function HelpRows({ after, compact = false }: { after?: () => void; compact?: boolean }) {
  const { state, dispatch } = useStore();
  const { ageGroup, consentGiven, sosContact, handover } = state;
  const [confirmSos, setConfirmSos] = useState(false);

  const rows: Row[] =
    ageGroup === 'adult' ? ['connect', 'adult', ...(sosContact ? (['sos'] as const) : [])]
    : ageGroup === 'teen' && consentGiven ? ['child', 'connect', 'type']
    : ageGroup ? ['child'] // under 14, or a teen before consent: helplines only
    : ['child', 'adult'];

  const go = (patch: Patch) => {
    dispatch({ type: 'patch', patch });
    after?.();
  };

  const actions: Record<Row, Action | null> = {
    connect: {
      ...S.help.connect,
      variant: 'primary',
      onClick: () => go({ view: handover?.with === 'maria' ? 'joining' : 'howToStart' }),
    },
    adult: { ...S.help.adultLine, variant: 'urgent', href: 'tel:116123' },
    sos: sosContact && {
      title: S.help.sos.title(sosContact.name),
      caption: S.help.sos.caption,
      label: S.help.sos.action,
      pill: S.help.sos.title(sosContact.name),
      variant: 'secondary',
      onClick: () => setConfirmSos(true),
    },
    child: { ...S.help.childLine, variant: 'urgent', href: 'tel:116111' },
    type: {
      ...S.help.type,
      variant: 'secondary',
      onClick: () => go({ view: 'humanChat', handover: newHandover({ with: 'counsellor', joined: true, sentAt: Date.now() }) }),
    },
  };
  const list = rows.map((r) => [r, actions[r]] as const).filter((x): x is [Row, Action] => !!x[1]);

  const sosSheet = sosContact && (
    <Sheet open={confirmSos} onClose={() => setConfirmSos(false)} label={S.help.sos.confirm(sosContact.name)}>
      <h2 className="text-title font-medium">{S.help.sos.confirm(sosContact.name)}</h2>
      <div className="mt-5 space-y-3">
        <Button variant="urgent" href={`tel:${sosContact.phone.replace(/[^\d+]/g, '')}`}>{S.help.sos.title(sosContact.name)}</Button>
        <Button variant="secondary" onClick={() => setConfirmSos(false)}>{S.help.sos.cancel}</Button>
      </div>
    </Sheet>
  );

  if (compact)
    return (
      // Scrolls sideways on narrow phones; the faded edge shows there is more.
      <div className="-mr-4 flex gap-2 overflow-x-auto pr-8 [mask-image:linear-gradient(to_right,black_85%,transparent)] [scrollbar-width:none]">
        {list.map(([r, a]) => (
          <Pill key={r} a={a} />
        ))}
        <Pill a={{ ...S.help.dangerPill, caption: '', variant: 'urgent', href: 'tel:112' }} />
        {sosSheet}
      </div>
    );

  return (
    <div>
      {list.map(([r, a]) => (
        <Line key={r} title={a.title} caption={a.caption}>
          <Button small variant={a.variant} href={a.href} onClick={a.onClick} aria-label={a.href ? a.title : undefined}>
            {a.label}
          </Button>
        </Line>
      ))}
      <a href="tel:112" className="flex min-h-11 items-center text-label font-semibold text-ember">{S.help.danger}</a>
      {sosSheet}
    </div>
  );
}

function Pill({ a }: { a: Action }) {
  const cls = `flex min-h-11 shrink-0 items-center rounded-full px-4 text-caption font-semibold whitespace-nowrap ${
    a.variant === 'urgent' ? 'bg-ember text-white' : a.variant === 'primary' ? 'bg-lotus text-white' : 'border border-line bg-surface text-deep-water'
  }`;
  return a.href ? (
    <a href={a.href} className={cls}>{a.pill}</a>
  ) : (
    <button type="button" onClick={a.onClick} className={cls}>{a.pill}</button>
  );
}

function Line({ title, caption, children }: { title: string; caption: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 border-b border-line py-3">
      <div className="flex-1">
        <p className="text-label font-semibold text-ink">{title}</p>
        <Caption>{caption}</Caption>
      </div>
      {children}
    </div>
  );
}
