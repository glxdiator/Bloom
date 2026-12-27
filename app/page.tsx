import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Lotus } from '@/components/Lotus';
import { S } from '@/lib/strings';

const L = S.landing;
const cta = 'inline-flex min-h-12 items-center justify-center rounded-btn px-6 text-label font-semibold transition-colors';

function Section({ title, children, tint = false }: { title: string; children: ReactNode; tint?: boolean }) {
  return (
    <section className={tint ? 'bg-surface' : ''}>
      <div className="mx-auto max-w-5xl px-5 py-16 md:py-20">
        <h2 className="text-display font-semibold">{title}</h2>
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

const Card = ({ children }: { children: ReactNode }) => (
  <div className="rounded-card border border-line bg-surface p-6">{children}</div>
);

export default function Landing() {
  return (
    <main>
      <header className="mx-auto max-w-5xl px-5 pt-16 pb-20 md:pt-24">
        <Lotus className="h-16 w-auto" />
        <h1 className="mt-8 max-w-2xl text-[40px] leading-[48px] font-semibold md:text-[56px] md:leading-[64px]">{L.title}</h1>
        <p className="mt-5 max-w-2xl text-slate">{L.intro}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/app" className={`${cta} bg-lotus text-white hover:bg-deep-water`}>{L.cta}</Link>
          <Link href="/app?demo=1" className={`${cta} border border-line bg-surface text-deep-water hover:bg-pond`}>{L.demo}</Link>
        </div>
      </header>

      <Section title={L.problemTitle} tint>
        <div className="grid gap-6 md:grid-cols-2">
          {L.stats.map((s) => (
            <div key={s.figure}>
              <p className="h-6 text-label font-semibold text-slate">{s.lead}</p>
              <p className="mt-1 font-heading text-[64px] leading-none font-semibold text-lotus">{s.figure}</p>
              <p className="mt-3">{s.text}</p>
              <p className="mt-1 text-caption text-slate">{s.source}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title={L.howTitle}>
        <div className="grid items-center gap-10 md:grid-cols-[1fr_1.4fr]">
          <ol className="space-y-5">
            {L.steps.map((s, i) => (
              <li key={s} className="flex gap-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-pond font-heading font-semibold text-deep-water">{i + 1}</span>
                <span className="pt-1">{s}</span>
              </li>
            ))}
          </ol>
          <Image src="/bloom-handover-5-screens.png" alt={L.screensAlt} width={2190} height={844} className="h-auto w-full rounded-card border border-line" />
        </div>
      </Section>

      <Section title={L.privacyTitle} tint>
        <div className="grid gap-4 md:grid-cols-3">
          {L.privacyCards.map((c, i) => (
            <div key={c.title} className={`rounded-card p-6 ${i === 1 ? 'border border-line bg-surface' : 'bg-pond'}`}>
              <h3 className="text-title font-medium">{c.title}</h3>
              <ul className="mt-3 space-y-2 text-label">{c.items.map((it) => <li key={it}>{it}</li>)}</ul>
            </div>
          ))}
        </div>
        <p className="mt-6 text-slate">{L.principles}</p>
      </Section>

      <Section title={L.adoptionTitle}>
        <div className="grid gap-4 md:grid-cols-2">
          {L.adoption.map((a) => (
            <Card key={a.title}>
              <h3 className="text-title font-medium">{a.title}</h3>
              <p className="mt-2 text-slate">{a.body}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section title={L.prosTitle} tint>
        <ul className="max-w-3xl space-y-4">
          {L.pros.map((p) => (
            <li key={p} className="flex gap-3">
              <span aria-hidden="true" className="mt-2.5 size-2 shrink-0 rounded-full bg-sage" />
              {p}
            </li>
          ))}
        </ul>
      </Section>

      <footer className="border-t border-line">
        <div className="mx-auto max-w-5xl px-5 py-14">
          <p className="font-heading text-title text-deep-water">{L.closing}</p>
          <p className="mt-6 font-semibold">{L.disclaimer}</p>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            {L.helplines.map((h) => (
              <li key={h.number}>
                <a href={`tel:${h.number.replace(/\s/g, '')}`} className="inline-flex min-h-11 items-center gap-2 text-label">
                  <span className="font-semibold text-lotus">{h.number}</span>
                  <span className="text-slate">{h.label}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-caption text-slate">{L.aiServiceNote}</p>
          <p className="mt-1 text-caption text-slate">{L.aiNote}</p>
        </div>
      </footer>
    </main>
  );
}
