import { existsSync } from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import { AbiEasterEgg } from '@/components/abi-easter-egg';

export const metadata: Metadata = {
  title: 'abisita | Reservas en rojo',
  description: 'Un secreto escondido dentro de Reservas en rojo.',
  robots: { index: false, follow: false },
};

// Drop a personal drawing in public/media/snoopy.svg (or .png) and it replaces
// the hand-drawn dog without touching code. Without the file the drawn one runs.
const CUSTOM_SNOOPY = ['/media/snoopy.svg', '/media/snoopy.png'];

function findCustomSnoopy(): string | undefined {
  return CUSTOM_SNOOPY.find(source => existsSync(path.join(process.cwd(), 'public', source)));
}

export default function AbiPage() {
  return <AbiEasterEgg customSnoopy={findCustomSnoopy()} />;
}
