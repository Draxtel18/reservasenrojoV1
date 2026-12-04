import { AudioPlayer } from './audio-player';
import { podcastEpisodes } from '@/content/podcast';

// Real interview episodes. No transcript block: none was supplied, and the old
// synthetic one was retired with the demo content.
export function PodcastEpisodes() {
  return <ol className="episode-list">
    {podcastEpisodes.map(episode => <li className="podcast-episode" key={episode.id}>
      <p className="episode-meta">Episodio {episode.number} · {episode.duration}</p>
      <h3>{episode.episodeTitle}</h3>
      <p>Escucha la entrevista completa. Puedes pausar, retroceder o ajustar la velocidad.</p>
      <AudioPlayer sources={episode.sources} progressKey={episode.progressKey} label={episode.episodeTitle} />
      <a className="text-link" href={episode.download} download>Descargar el audio ↓</a>
    </li>)}
  </ol>;
}
