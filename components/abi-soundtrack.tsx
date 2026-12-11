'use client';

import { useState } from 'react';
import styles from './abi-soundtrack.module.css';

/*
 * Audio-only player for the original studio track. The YouTube uploads block
 * embedding, and a video surface is not wanted here, so this uses Spotify's
 * embed: it plays a 30 second preview unless the visitor is signed in.
 */
const TRACK = {
  title: 'Mi Deseo',
  artist: 'Paco Amoroso',
  embed: 'https://open.spotify.com/embed/track/3nWoohHkz34xvQqCAiRftV?utm_source=generator&theme=0',
  page: 'https://open.spotify.com/track/3nWoohHkz34xvQqCAiRftV',
};

export function AbiSoundtrack() {
  const [closed, setClosed] = useState(false);

  if (closed) return null;

  return <div className={styles.soundtrack} data-player>
    <div className={styles.head}>
      <p><span>Soundtrack</span>{TRACK.title} · {TRACK.artist}</p>
      <button type="button" aria-label="Quitar el soundtrack" onClick={() => setClosed(true)}>×</button>
    </div>
    <iframe className={styles.frame} src={TRACK.embed} title={`${TRACK.title} de ${TRACK.artist}`}
      loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" />
    <a className={styles.link} href={TRACK.page} target="_blank" rel="noreferrer">
      Abrir en Spotify <span aria-hidden="true">↗</span>
    </a>
  </div>;
}
