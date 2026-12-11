import type { Metadata } from 'next';
import { AliciaEasterEgg } from '@/components/alicia-easter-egg';

export const metadata: Metadata = {
  title: 'Alicia | Reservas en rojo',
  description: 'Un secreto escondido dentro de Reservas en rojo.',
  robots: { index: false, follow: false },
};

export default function AliciaPage() {
  return <AliciaEasterEgg />;
}
