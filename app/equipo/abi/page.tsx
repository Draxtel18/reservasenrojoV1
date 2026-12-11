import type { Metadata } from 'next';
import { AbiEasterEgg } from '@/components/abi-easter-egg';

export const metadata: Metadata = {
  title: 'abisita | Reservas en rojo',
  description: 'Un secreto escondido dentro de Reservas en rojo.',
  robots: { index: false, follow: false },
};

export default function AbiPage() {
  return <AbiEasterEgg />;
}
