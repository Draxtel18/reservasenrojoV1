'use client';

import Image from 'next/image';
import Link from 'next/link';
import { AbiSoundtrack } from '@/components/abi-soundtrack';
import styles from './abi-easter-egg.module.css';

/*
 * Hidden celebration page for /equipo/abi.
 * The scattered petals and hearts are generated from a fixed seed so the server
 * render and the client hydration produce the same positions.
 */

const PORTRAIT = {
  src: '/media/equipo/alicia-maldonado.webp',
  width: 800,
  height: 1000,
  alt: 'Retrato de Alicia Maldonado',
};

const ROSES = 14;
const HEARTS = 16;
const SNOOPIES = 6;

function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (value: number) => Math.round(value * 100) / 100;

function scatter(random: () => number, minSize: number, maxSize: number, minDuration: number, maxDuration: number) {
  return {
    '--x': `${round(random() * 96)}%`,
    '--size': `${round(minSize + random() * (maxSize - minSize))}px`,
    '--duration': `${round(minDuration + random() * (maxDuration - minDuration))}s`,
    '--delay': `${round(-random() * (maxDuration * 2))}s`,
    '--drift': `${round((random() - 0.5) * 30)}vw`,
    '--rotate': `${round(random() * 360)}deg`,
    '--opacity': `${round(0.44 + random() * 0.4)}`,
  } as unknown as React.CSSProperties;
}

const TONES = ['#ffd7dc', 'var(--pink)', '#ffe9ec', '#f27983'];

const random = seeded(20260114);

const petals = Array.from({ length: ROSES }, () => ({
  tone: TONES[Math.floor(random() * TONES.length)],
  style: scatter(random, 18, 40, 11, 22),
}));

const hearts = Array.from({ length: HEARTS }, () => ({
  tone: TONES[Math.floor(random() * TONES.length)],
  style: scatter(random, 13, 30, 9, 17),
}));

const snoopys = Array.from({ length: SNOOPIES }, () => ({ style: scatter(random, 26, 46, 16, 28) }));

function Rose() {
  return <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    <g fill="currentColor">
      {[0, 72, 144, 216, 288].map(angle => <circle key={`petal-${angle}`} cx="16" cy="9.4" r="5.6"
        transform={`rotate(${angle} 16 16)`} opacity=".9" />)}
      <circle cx="16" cy="16" r="4.8" />
    </g>
  </svg>;
}

function Heart() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path fill="currentColor" d="M12 21.35 3.55 12.9a5.6 5.6 0 0 1 0-7.92 5.55 5.55 0 0 1 7.9 0L12 5.5l.55-.52a5.55 5.55 0 0 1 7.9 0 5.6 5.6 0 0 1 0 7.92Z" />
  </svg>;
}

function Snoopy({ gift }: { gift: 'heart' | 'flowers' }) {
  return <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <ellipse cx="11.2" cy="18.4" rx="3.6" ry="10.2" fill="#161616" transform="rotate(-8 11.2 18.4)" />
    <ellipse cx="36.8" cy="18.4" rx="3.6" ry="10.2" fill="#161616" transform="rotate(8 36.8 18.4)" />
    <circle cx="24" cy="17.5" r="11.6" fill="#fbf7f4" />
    <circle cx="19.6" cy="16.6" r="1.75" fill="#161616" />
    <circle cx="28.4" cy="16.6" r="1.75" fill="#161616" />
    <ellipse cx="24" cy="21.8" rx="2.6" ry="1.9" fill="#161616" />
    {gift === 'heart'
      ? <>
        <path d="M24 43.6c-4.9-3.4-8.3-6.1-8.3-9.5a4.5 4.5 0 0 1 8.3-2.2 4.5 4.5 0 0 1 8.3 2.2c0 3.4-3.4 6.1-8.3 9.5Z"
          fill="#f27983" />
        <circle cx="15.4" cy="33.2" r="3.5" fill="#fbf7f4" />
        <circle cx="32.6" cy="33.2" r="3.5" fill="#fbf7f4" />
      </>
      : <>
        <path d="M24 31.5v11M20.4 32.4 17.8 43M27.6 32.4 30.2 43"
          stroke="#94a482" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <circle cx="18.4" cy="32.2" r="3.3" fill="#ffd7dc" />
        <circle cx="29.8" cy="32.2" r="3.3" fill="#ffd7dc" />
        <circle cx="24" cy="29.6" r="3.6" fill="#f27983" />
        <circle cx="15.6" cy="37.4" r="3.2" fill="#fbf7f4" />
        <circle cx="32.4" cy="37.4" r="3.2" fill="#fbf7f4" />
      </>}
  </svg>;
}

export function AbiEasterEgg({ customSnoopy }: { customSnoopy?: string }) {
  return <main id="contenido" className={styles.page}>
    <div className={styles.garden} data-garden aria-hidden="true">
      {petals.map((petal, index) => <span key={`rose-${index}`} data-rose className={`${styles.particle} ${styles.rose}`}
        style={{ ...petal.style, color: petal.tone }}><Rose /></span>)}
      {hearts.map((heart, index) => <span key={`heart-${index}`} data-heart className={`${styles.particle} ${styles.heart}`}
        style={{ ...heart.style, color: heart.tone }}><Heart /></span>)}
      {snoopys.map((snoopy, index) => <span key={`snoopy-${index}`} data-snoopy
        className={`${styles.particle} ${styles.snoopy}${customSnoopy ? ` ${styles.custom}` : ''}`}
        style={snoopy.style}>{customSnoopy
          ? <img src={customSnoopy} alt="" />
          : <Snoopy gift={index % 2 ? 'flowers' : 'heart'} />}</span>)}
    </div>

    <div className={styles.stage}>
      <p className={styles.kicker}>Un secreto escondido</p>

      <figure className={styles.frame}>
        <span className={styles.glow} aria-hidden="true" />
        <Image className={styles.photo} src={PORTRAIT.src} alt={PORTRAIT.alt}
          width={PORTRAIT.width} height={PORTRAIT.height}
          sizes="(max-width: 700px) 62vw, 306px" quality={85} priority />
      </figure>

      <h1 className={styles.title} tabIndex={-1}>abisita</h1>
      <p className={styles.line}>esta pagina solo esta disponible para mi papita, la mas linda de todo todito el universo</p>
      <AbiSoundtrack />
      <Link className={styles.back} href="/equipo">← Volver al equipo</Link>
    </div>
  </main>;
}
