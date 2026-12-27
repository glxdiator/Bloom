import type { Metadata, Viewport } from 'next';
import { Atkinson_Hyperlegible_Next, Literata } from 'next/font/google';
import './globals.css';

const literata = Literata({ subsets: ['latin'], weight: ['500', '600'], variable: '--font-literata' });
// Next has no fallback metrics for this font; skip the adjusted fallback (and its build warning).
const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-atkinson',
  adjustFontFallback: false,
  fallback: ['system-ui', 'sans-serif'],
});

export const metadata: Metadata = {
  title: 'Bloom',
  description: 'A quiet place to talk. AI is the doorway. Humans are the help.',
  icons: { icon: '/bloom-mark.svg' },
};

export const viewport: Viewport = { themeColor: '#F6F8FA', interactiveWidget: 'resizes-content' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${literata.variable} ${atkinson.variable}`}>
      <body>{children}</body>
    </html>
  );
}
