import type { ReactNode, SVGProps } from 'react';
import type { MoodValue, Tab } from '@/lib/types';

function Icon({ children, className = 'size-6', ...rest }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...rest}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export const TAB_ICONS: Record<Tab, ReactNode> = {
  home: (
    <Icon>
      <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" />
    </Icon>
  ),
  chat: (
    <Icon>
      <path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-8l-4.5 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />
    </Icon>
  ),
  exercises: (
    <Icon>
      <path d="M3 8h10.5A2.5 2.5 0 1 0 11 5.5M3 12h15.5a2.5 2.5 0 1 1-2.5 2.5M3 16h7" />
    </Icon>
  ),
  mood: (
    <Icon>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8.5 14a4 4 0 0 0 7 0M9.5 10h.01M14.5 10h.01" strokeWidth={2.2} />
    </Icon>
  ),
  me: (
    <Icon>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </Icon>
  ),
};

const MOUTH: Record<MoodValue, number> = { 1: -3, 2: -1.5, 3: 0, 4: 2, 5: 3.5 };

// Static class names per mood value (index 0 = rough), so Tailwind can see them.
export const MOOD_CLASS = {
  text: ['text-mood-1', 'text-mood-2', 'text-mood-3', 'text-mood-4', 'text-mood-5'],
  fill: ['fill-mood-1', 'fill-mood-2', 'fill-mood-3', 'fill-mood-4', 'fill-mood-5'],
  tint: ['bg-mood-1-tint', 'bg-mood-2-tint', 'bg-mood-3-tint', 'bg-mood-4-tint', 'bg-mood-5-tint'],
  border: ['border-mood-1', 'border-mood-2', 'border-mood-3', 'border-mood-4', 'border-mood-5'],
};

/** A face from rough (1) to great (5): only the mouth changes. */
export function MoodFace({ value, ...rest }: { value: MoodValue } & SVGProps<SVGSVGElement>) {
  const c = MOUTH[value];
  const y = c < 0 ? 15.5 : 14.5;
  return (
    <Icon {...rest}>
      <circle cx="12" cy="12" r="8.5" />
      <path d={`M8.5 ${y} Q12 ${y + c} 15.5 ${y}`} />
      <path d="M9.5 10h.01M14.5 10h.01" strokeWidth={2.4} />
    </Icon>
  );
}

export function HeartIcon({ filled, className = 'size-6' }: { filled: boolean; className?: string }) {
  return (
    <Icon className={className}>
      <path d="M12 19s-7-4.4-7-9.5A3.8 3.8 0 0 1 12 7.3a3.8 3.8 0 0 1 7 2.2C19 14.6 12 19 12 19z" fill={filled ? 'currentColor' : 'none'} />
    </Icon>
  );
}

export function ChevronIcon({ className = 'size-5' }: { className?: string }) {
  return (
    <Icon className={className}>
      <path d="m9 6 6 6-6 6" />
    </Icon>
  );
}
