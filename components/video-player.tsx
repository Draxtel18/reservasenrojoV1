'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { documentary } from '@/content/editorial';
import { documentaryAccessibility } from '@/content/documentary-accessibility';
import { loadYouTubeApi, type CaptionTrack, type VideoPlayer } from '@/lib/youtube-player';
import { readProgress, writeProgress } from '@/lib/playback-progress';
import styles from './video-player.module.css';

function clock(value: number) {
  const seconds = Math.max(0, Math.floor(Number.isFinite(value) ? value : 0));
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}

export function Documentary() {
  const progressKey = `video-${documentary.id}`;
  const shell = useRef<HTMLDivElement>(null);
  const iframe = useRef<HTMLIFrameElement>(null);
  const player = useRef<VideoPlayer | null>(null);
  const initialized = useRef(false);
  const restoreTarget = useRef(0);
  const lastSaved = useRef(-1);
  const finished = useRef(false);
  const [origin, setOrigin] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(80);
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [status, setStatus] = useState('Preparando reproductor…');
  const [savedPosition, setSavedPosition] = useState(0);
  const [captionTracks, setCaptionTracks] = useState<string[]>([]);
  const [captionsOn, setCaptionsOn] = useState(false);

  useEffect(() => { setSavedPosition(readProgress(progressKey)); }, [progressKey]);

  function restore(instance: VideoPlayer) {
    const length = instance.getDuration();
    if (initialized.current || !Number.isFinite(length) || length <= 0) return;
    const saved = readProgress(progressKey);
    const next = saved > 0 && saved < length - 2 ? saved : 0;
    initialized.current = true;
    restoreTarget.current = next;
    lastSaved.current = Math.floor(next);
    setSavedPosition(next);
    if (next > 0) instance.seekTo(next, true);
  }

  function save(time: number, length: number) {
    if (!initialized.current || !Number.isFinite(time) || !Number.isFinite(length) || time < 0 || length <= 0) return;
    // A provider seek is asynchronous. Keep the saved point until it takes effect.
    if (restoreTarget.current > 0 && time < restoreTarget.current - 2) return;
    restoreTarget.current = 0;
    const next = time >= length - 1 ? 0 : Math.floor(time);
    if (lastSaved.current !== next) { writeProgress(progressKey, next); lastSaved.current = next; }
  }

  function sync(persist = false) {
    const instance = player.current;
    if (!instance || typeof instance.getCurrentTime !== 'function') return;
    restore(instance);
    const time = Math.max(0, instance.getCurrentTime() || 0);
    const length = Math.max(0, instance.getDuration() || 0);
    setPosition(restoreTarget.current > time + 2 ? restoreTarget.current : time);
    setDuration(length);
    setVolume(instance.getVolume());
    setMuted(instance.isMuted());
    if (persist) save(time, length);
  }

  function readCaptionTracks() {
    const instance = player.current;
    try {
      const list = instance?.getOption?.('captions', 'tracklist');
      if (!Array.isArray(list)) { setCaptionTracks([]); return; }
      setCaptionTracks(list.map(track => String((track as CaptionTrack)?.languageCode ?? '')).filter(Boolean));
    } catch { setCaptionTracks([]); }
  }

  function readCaptionState() {
    const instance = player.current;
    try {
      const current = instance?.getOption?.('captions', 'track');
      const languageCode = typeof (current as CaptionTrack | null | undefined)?.languageCode === 'string'
        ? String((current as CaptionTrack).languageCode) : '';
      if (!languageCode) return;
      setCaptionTracks(previous => (previous.length > 0 ? previous : [languageCode]));
      setCaptionsOn(true);
    } catch { /* The captions module may not be ready yet. */ }
  }

  useEffect(() => {
    if (!origin) return;
    initialized.current = false;
    finished.current = false;
    setCaptionsOn(false); setCaptionTracks([]);
    let active = true;
    let failed = false;
    const fail = () => {
      if (!active) return;
      failed = true;
      setReady(false); setPlaying(false);
      setStatus('No se pudo cargar el video. Puedes abrir el reportaje en YouTube.');
    };
    loadYouTubeApi().then(api => {
      if (!active || !iframe.current) return;
      const instance = new api.Player(iframe.current, { events: {
        onReady(event) {
          if (!active || failed) return;
          player.current = event.target;
          setReady(true); sync();
          readCaptionTracks();
          readCaptionState();
          // YouTube settles the captions module slightly after the player is ready.
          window.setTimeout(readCaptionState, 600);
          setStatus('Listo para reproducir.');
          // Do not start late playback if the visitor has already scrolled away.
          const bounds = iframe.current?.getBoundingClientRect();
          const visible = bounds ? Math.max(0, Math.min(bounds.bottom, innerHeight) - Math.max(bounds.top, 0)) : 0;
          if (bounds && visible > bounds.height / 2 && document.visibilityState === 'visible') event.target.playVideo();
        },
        onStateChange(event) {
          if (!active || failed) return;
          setPlaying(event.data === 1 || event.data === 3);
          setStatus(event.data === 1 ? 'Reproduciendo' : event.data === 3 ? 'Cargando…' : event.data === 0 ? 'Finalizado' : 'En pausa');
          if (event.data === 0) {
            finished.current = true; lastSaved.current = 0; restoreTarget.current = 0;
            writeProgress(progressKey, 0); setSavedPosition(0);
          } else if (event.data === 1) finished.current = false;
          if (event.data === 1) readCaptionState();
          sync(event.data === 1 || event.data === 2);
        },
        onError: fail,
        onAutoplayBlocked() { if (active && !failed) { setPlaying(false); setStatus('Selecciona Reproducir para iniciar el video.'); } },
      } });
      player.current = instance;
    }).catch(fail);
    return () => {
      active = false;
      const instance = player.current;
      if (instance && !finished.current) {
        try { save(instance.getCurrentTime(), instance.getDuration()); } catch { /* Provider may already be unavailable. */ }
      }
      player.current = null;
      instance?.destroy();
      initialized.current = false;
    };
  }, [origin]);

  useEffect(() => {
    if (!ready || !playing) return;
    const timer = window.setInterval(() => sync(true), 250);
    return () => window.clearInterval(timer);
  }, [ready, playing]);

  useEffect(() => {
    const update = () => setFullscreen(document.fullscreenElement === shell.current);
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);

  function togglePlayback() {
    if (!ready) return;
    if (playing) player.current?.pauseVideo(); else player.current?.playVideo();
  }
  function seek(value: number) {
    const next = Math.max(0, Math.min(duration, value));
    restoreTarget.current = 0; finished.current = false;
    player.current?.seekTo(next, true); setPosition(next); save(next, duration);
  }
  function restart() {
    restoreTarget.current = 0; lastSaved.current = 0; finished.current = false;
    writeProgress(progressKey, 0); setSavedPosition(0); setPosition(0);
    if (ready) player.current?.seekTo(0, true);
  }
  function changeVolume(value: number) {
    player.current?.setVolume(value);
    if (value === 0) player.current?.mute(); else player.current?.unMute();
    setVolume(value); setMuted(value === 0);
  }
  function toggleMute() {
    if (muted) {
      player.current?.unMute();
      if (volume === 0) changeVolume(80);
    } else player.current?.mute();
    setMuted(!muted);
  }
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === shell.current) await document.exitFullscreen();
      else await shell.current?.requestFullscreen();
    } catch { setStatus('Pantalla completa no disponible en este navegador.'); }
  }

  function toggleCaptions() {
    const instance = player.current;
    if (!instance) return;
    const [first] = captionTracks;
    if (!captionsOn) {
      if (!first) { setStatus('Este video no expone pistas de subtítulos.'); return; }
      try { instance.setOption?.('captions', 'track', { languageCode: first }); setCaptionsOn(true); }
      catch { setStatus('No se pudieron activar los subtítulos.'); }
      return;
    }
    try { instance.unloadModule?.('captions'); setCaptionsOn(false); }
    catch { setStatus('No se pudieron desactivar los subtítulos.'); }
  }

  const source = origin ? `https://www.youtube-nocookie.com/embed/${documentary.id}?${new URLSearchParams({ autoplay: '0', rel: '0', controls: '0', enablejsapi: '1', playsinline: '1', origin, hl: 'es' })}` : '';
  return <div ref={shell} className={styles.player} role="region" aria-label="Reproductor del reportaje">
    <div className={`cinema ${styles.frame}`}>
      {origin ? <iframe ref={iframe} src={source} title="Reportaje audiovisual: Reservas en rojo" allow="autoplay; accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /> : <>
        <Image src="/media/banco.webp" alt="Ingreso al banco de sangre y área de donantes" fill sizes="100vw" className="cinema-poster" />
        <button className="play-documentary" onClick={() => setOrigin(location.origin)}><span className="play-symbol" aria-hidden="true">▶</span><span>Reproducir reportaje</span></button>
      </>}
    </div>
    {!origin && savedPosition > 0 && savedPosition < 86400 && <div className={styles.resume} role="note">
      <p>Punto guardado: {clock(savedPosition)}</p><span>Se retomará al reproducir. Guardado solo en este dispositivo.</span>
      <button onClick={restart}>Empezar desde cero</button>
    </div>}
    {origin && <div className={styles.controls}>
      <input className={styles.seek} type="range" aria-label="Posición del video" aria-valuetext={`${clock(position)} de ${clock(duration)}`} min="0" max={duration || 1} step="1" value={Math.min(position, duration || 1)} disabled={!ready || !duration} onChange={event => seek(Number(event.target.value))} />
      <div className={styles.controlRow}>
        <button disabled={!ready} onClick={togglePlayback} aria-label={playing ? 'Pausar video' : 'Reproducir video'} title={playing ? 'Pausar' : 'Reproducir'}><span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span></button>
        <span className={styles.clock}>{clock(position)} / {duration ? clock(duration) : '--:--'}</span>
        <span className={styles.brand}>Reservas en rojo</span>
        <button disabled={!ready} onClick={toggleMute} aria-label={muted ? 'Activar sonido' : 'Silenciar'} title={muted ? 'Activar sonido' : 'Silenciar'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" /><path d={muted ? 'm17 9 5 6m0-6-5 6' : 'M17 8q5 4 0 8'} fill="none" stroke="currentColor" strokeWidth="2" /></svg></button>
        <input className={styles.volume} type="range" aria-label="Volumen" min="0" max="100" step="1" value={muted ? 0 : volume} disabled={!ready} onChange={event => changeVolume(Number(event.target.value))} />
        <button className={styles.captions} disabled={!ready} onClick={toggleCaptions} aria-pressed={captionsOn} aria-label={captionsOn ? 'Desactivar subtítulos' : 'Activar subtítulos'} title={captionsOn ? 'Desactivar subtítulos' : 'Activar subtítulos'}><span aria-hidden="true">CC</span></button>
        <button disabled={!ready && !fullscreen} onClick={toggleFullscreen} aria-label={fullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'} title="Pantalla completa"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5" fill="none" stroke="currentColor" strokeWidth="2" /></svg></button>
      </div>
      <button className={styles.restart} disabled={!ready} onClick={restart}>Reiniciar video desde el comienzo</button>
      <div className={styles.playerInfo}><p role="status">{status}</p><a href={`https://www.youtube.com/watch?v=${documentary.id}`} target="_blank" rel="noreferrer">Abrir en YouTube<span className="sr-only"> (otra pestaña)</span></a></div>
    </div>}
    {/*<section className={styles.accessibility} aria-labelledby="documentary-accessibility-title">
      <h3 id="documentary-accessibility-title">Capítulos y transcripción</h3>
      {!documentaryAccessibility.reviewed ? <p>Pendientes de incorporar y revisar con el material original. No se publican textos ni marcas de tiempo sin validar.</p> : <>
        <nav aria-label="Capítulos del reportaje">{documentaryAccessibility.chapters.map((chapter, index, chapters) => <button key={chapter.start} disabled={!ready} onClick={() => seek(chapter.start)} aria-current={position >= chapter.start && position < (chapters[index + 1]?.start ?? Infinity) ? 'true' : undefined}>{clock(chapter.start)} · {chapter.title}</button>)}</nav>
        <ol>{documentaryAccessibility.transcript.map(cue => <li key={cue.start}><button disabled={!ready} onClick={() => seek(cue.start)}>{clock(cue.start)} · {cue.text}</button></li>)}</ol>
      </>}
    </section>*/}
  </div>;
}
