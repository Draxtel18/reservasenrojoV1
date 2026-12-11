'use client';

import { useEffect, useRef, useState } from 'react';
import { loadYouTubeApi, type VideoPlayer } from '@/lib/youtube-player';
import styles from './abi-soundtrack.module.css';

/*
 * The label blocks embedding on the studio track, so this player uses the live
 * performance that still allows it and links out to the official audio.
 * It attempts playback on entry; browsers that block sound autoplay leave the
 * overlay button as the one-tap path, which counts as the user gesture.
 */
const TRACK = {
  videoId: 'kAsrbCLGPGk',
  title: 'Mi Deseo (en vivo)',
  artist: 'Ca7riel & Paco Amoroso',
  official: 'https://www.youtube.com/watch?v=FlO-W844Lc4',
};

function embedSrc(origin: string) {
  return `https://www.youtube-nocookie.com/embed/${TRACK.videoId}?` + new URLSearchParams({
    autoplay: '1', loop: '1', playlist: TRACK.videoId, rel: '0',
    playsinline: '1', hl: 'es', enablejsapi: '1', origin,
  });
}

export function AbiSoundtrack() {
  const [origin, setOrigin] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [closed, setClosed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const player = useRef<VideoPlayer | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => { setOrigin(window.location.origin); }, []);

  useEffect(() => {
    if (!origin || closed) return;
    let active = true;
    loadYouTubeApi().then(api => {
      if (!active || !frame.current) return;
      player.current = new api.Player(frame.current, { events: {
        onReady(event) {
          if (!active) return;
          try { event.target.playVideo(); } catch { /* Autoplay may still be refused. */ }
        },
        onStateChange(event) {
          if (!active) return;
          if (event.data === 1 || event.data === 3) setPlaying(true);
          if (event.data === 0) { try { player.current?.playVideo(); } catch { /* Loop is best effort. */ } }
        },
        onError() { if (active) setPlaying(false); },
        onAutoplayBlocked() { if (active) setPlaying(false); },
      } });
    }).catch(() => { /* The overlay stays as the manual path. */ });
    return () => {
      active = false;
      player.current?.destroy();
      player.current = null;
    };
  }, [origin, closed, attempt]);

  function start() {
    if (player.current) { player.current.playVideo(); return; }
    // No API: re-embed inside the click, which makes the navigation user initiated.
    setAttempt(value => value + 1);
  }

  if (closed || !origin) return null;

  return <div className={styles.soundtrack} data-player>
    <div className={styles.head}>
      <p><span>Soundtrack</span>{TRACK.title} · {TRACK.artist}</p>
      <button type="button" aria-label="Quitar el soundtrack" onClick={() => setClosed(true)}>×</button>
    </div>
    <div className={styles.stage}>
      <iframe key={attempt} ref={frame} className={styles.frame} src={embedSrc(origin)}
        title={`${TRACK.title} de ${TRACK.artist}`} referrerPolicy="strict-origin-when-cross-origin"
        allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
      {!playing && <button type="button" className={styles.start} onClick={start}
        aria-label={`Reproducir ${TRACK.title}`}>
        <span aria-hidden="true">▶</span> Tocar Mi Deseo
      </button>}
    </div>
    <a className={styles.link} href={TRACK.official} target="_blank" rel="noreferrer">
      Versión original <span aria-hidden="true">↗</span>
    </a>
  </div>;
}
