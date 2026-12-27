'use client';

import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { S } from '@/lib/strings';

const VARIANTS = {
  primary: 'bg-lotus text-white hover:bg-deep-water active:bg-deep-water',
  secondary: 'border border-line bg-surface text-deep-water hover:bg-pond',
  urgent: 'bg-ember text-white hover:brightness-95',
  text: 'text-lotus hover:underline underline-offset-4',
  danger: 'border border-line bg-surface text-ember hover:bg-ember-tint',
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof VARIANTS;
  small?: boolean;
  href?: string;
};

export function Button({ variant = 'primary', small, href, className = '', ...rest }: ButtonProps) {
  const cls = `inline-flex items-center justify-center rounded-btn text-label font-semibold transition-colors disabled:pointer-events-none disabled:opacity-40 ${
    small ? 'min-h-11 shrink-0 px-4' : 'min-h-12 w-full px-5'
  } ${VARIANTS[variant]} ${className}`;
  if (href) return <a href={href} className={cls} aria-label={rest['aria-label']}>{rest.children}</a>;
  return <button type="button" className={cls} {...rest} />;
}

export function Chip({ className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`min-h-11 rounded-full border border-line bg-surface px-4 text-label text-deep-water transition-colors hover:bg-pond ${className}`}
      {...rest}
    />
  );
}

export function Card({ className = '', children }: { className?: string; children: ReactNode }) {
  return <div className={`rounded-card border border-line bg-surface p-5 ${className}`}>{children}</div>;
}

export function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <span className="flex size-11 shrink-0 items-center justify-center">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-label={label}
        className="size-5 accent-lotus"
      />
    </span>
  );
}

/** Native <dialog>: focus trap, Escape and focus return come from the platform. */
export function Sheet({
  open,
  onClose,
  label,
  full = false,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  full?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className={`w-full max-w-[430px] p-0 text-ink animate-fade ${
        full ? 'm-auto h-dvh max-h-none bg-mist' : 'mx-auto mt-auto mb-0 max-h-[90dvh] overflow-y-auto rounded-t-card bg-surface'
      }`}
    >
      {open && <div className={full ? 'flex h-full flex-col' : 'p-5'}>{children}</div>}
    </dialog>
  );
}

/** A screen body that scrolls, with optional pinned footer actions and a back link. */
export function Page({ children, footer, onBack }: { children: ReactNode; footer?: ReactNode; onBack?: () => void }) {
  return (
    <>
      <div className="flex-1 overflow-y-auto px-5 pt-4 pb-6 animate-fade">
        {onBack && (
          <button type="button" onClick={onBack} className="-ml-2 mb-2 min-h-11 px-2 text-label text-lotus">
            ← {S.back}
          </button>
        )}
        {children}
      </div>
      {footer && <div className="space-y-3 px-5 pt-3 pb-5">{footer}</div>}
    </>
  );
}

export function Caption({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`text-caption text-slate ${className}`}>{children}</p>;
}
