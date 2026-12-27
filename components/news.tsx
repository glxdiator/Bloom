'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { S } from '@/lib/strings';
import { HeartIcon } from './icons';
import { StoryArt } from './illustrations';
import { Button, Caption, Sheet } from './ui';

type Story = (typeof S.news.stories)[number];

const SHOWN = 3;

/** Three stories a day, rotating through the set, so Home feels fresh without anything to fetch. */
function todaysStories() {
  const all = S.news.stories;
  const day = Math.floor(Date.now() / 86_400_000);
  return Array.from({ length: SHOWN }, (_, i) => all[(day * SHOWN + i) % all.length]);
}

function Smile({ id }: { id: string }) {
  const { state, dispatch } = useStore();
  const on = state.smiles.includes(id);
  const toggle = () =>
    dispatch({ type: 'patch', patch: { smiles: on ? state.smiles.filter((s) => s !== id) : [...state.smiles, id] } });
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={S.news.smile}
      onClick={toggle}
      className={`flex size-11 items-center justify-center rounded-full transition-colors ${on ? 'text-pollen' : 'text-slate hover:text-deep-water'}`}
    >
      <HeartIcon filled={on} />
    </button>
  );
}

export function NewsSection() {
  const [open, setOpen] = useState<Story | null>(null);

  return (
    <section aria-labelledby="news-title" className="mt-8">
      <div className="flex items-baseline justify-between">
        <h2 id="news-title" className="text-title font-medium">{S.news.title}</h2>
        <Caption>{S.news.tag}</Caption>
      </div>
      <div className="mt-3 space-y-4">
        {todaysStories().map((s) => (
          <article key={s.id} className="overflow-hidden rounded-card border border-line bg-surface">
            <StoryArt id={s.id} alt={s.alt} />
            <div className="px-5 pt-4 pb-3">
              <h3 className="text-[19px] leading-[26px] font-medium">{s.title}</h3>
              <p className="mt-1 text-label text-slate">{s.teaser}</p>
              <div className="mt-2 flex items-center justify-between">
                <Button small variant="text" className="-ml-4" onClick={() => setOpen(s)}>{S.news.readMore}</Button>
                <Smile id={s.id} />
              </div>
            </div>
          </article>
        ))}
      </div>
      <Caption className="mt-3">{S.news.note}</Caption>

      <Sheet open={!!open} onClose={() => setOpen(null)} label={open?.title ?? ''}>
        {open && (
          <>
            <StoryArt id={open.id} alt={open.alt} className="-mx-5 -mt-5 w-[calc(100%+2.5rem)] max-w-none" />
            <h2 className="mt-5 text-title font-medium">{open.title}</h2>
            <div className="mt-3 space-y-3 text-body text-ink">
              {open.body.map((p) => <p key={p}>{p}</p>)}
            </div>
            <div className="mt-5 flex items-center gap-3">
              <Button variant="secondary" onClick={() => setOpen(null)}>{S.close}</Button>
              <Smile id={open.id} />
            </div>
          </>
        )}
      </Sheet>
    </section>
  );
}
