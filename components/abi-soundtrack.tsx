'use client';

import { useEffect, useRef, useState } from 'react';
import { loadYouTubeApi, type VideoPlayer } from '@/lib/youtube-player';
import styles from './abi-soundtrack.module.css';

/*
 * Audio-only soundtrack: the YouTube player carries the audio, but its surface
 * stays hidden behind the card. The label blocks embedding on the studio track,
 * so this is the live performance that still allows it, with a link to the original.
 * Playback is attempted on entry; if the browser blocks sound, the button asks
 * for the one tap that unlocks it.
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
  const [tucked, setTucked] = useState(false);
  const player = useRef<VideoPlayer | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => { setOrigin(window.location.origin); }, []);

  // Keep the card from covering the footer; playback continues while tucked away.
  useEffect(() => {
    const footer = document.querySelector('footer.footer');
    if (!footer || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) setTucked(entry.isIntersecting);
    }, { rootMargin: '0px 0px -20% 0px' });
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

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
          if (event.data === 2) setPlaying(false);
          if (event.data === 0) { try { player.current?.playVideo(); } catch { /* Loop is best effort. */ } }
        },
        onError() { if (active) setPlaying(false); },
        onAutoplayBlocked() { if (active) setPlaying(false); },
      } });
    }).catch(() => { /* The button stays as the manual path. */ });
    return () => {
      active = false;
      player.current?.destroy();
      player.current = null;
    };
  }, [origin, closed, attempt]);

  function toggle() {
    if (!playing && player.current) { player.current.playVideo(); return; }
    if (playing && player.current) { player.current.pauseVideo(); return; }
    if (!player.current) setAttempt(value => value + 1);
  }

  if (closed || !origin) return null;

  return <div className={`${styles.soundtrack}${tucked ? ` ${styles.tucked}` : ''}`} data-player data-tucked={tucked}>
    <div className={styles.head}>
      <p><span>Soundtrack</span>{TRACK.title} · {TRACK.artist}</p>
      <button type="button" aria-label="Quitar el soundtrack" onClick={() => setClosed(true)}>×</button>
    </div>
    <div className={styles.stage}>
      <iframe key={attempt} ref={frame} className={styles.frame} src={embedSrc(origin)}
        title={`${TRACK.title} de ${TRACK.artist}`} referrerPolicy="strict-origin-when-cross-origin"
        allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
    </div>
    <div className={styles.row}>
      <button type="button" className={styles.toggle} onClick={toggle}
        aria-label={playing ? `Pausar ${TRACK.title}` : `Reproducir ${TRACK.title}`}>
        <span aria-hidden="true">{playing ? '❚❚' : '▶'}</span>{playing ? 'Sonando' : 'Tocar Mi Deseo'}
      </button>
      <a className={styles.link} href={TRACK.official} target="_blank" rel="noreferrer">
        Original <span aria-hidden="true">↗</span>
      </a>
    </div>
  </div>;
}
