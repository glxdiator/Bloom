import type { Metadata } from 'next';
import BloomApp from '@/components/BloomApp';

export const metadata: Metadata = { title: 'Bloom · Talk' };

export default function AppPage() {
  return <BloomApp />;
}
