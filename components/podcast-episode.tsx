import { AudioPlayer } from './audio-player';
import { podcastEpisode } from '@/content/podcast';

// Real interview episode. No transcript block: none was supplied, and the old
// synthetic one was retired with the demo content.
export function PodcastEpisode() {
  return <div className="podcast-episode">
    <h3>{podcastEpisode.episodeTitle}</h3>
    <p>Escucha la entrevista completa. Puedes pausar, retroceder o ajustar la velocidad.</p>
    <AudioPlayer sources={podcastEpisode.sources} progressKey={podcastEpisode.progressKey} label={podcastEpisode.episodeTitle} />
    <a className="text-link" href={podcastEpisode.download} download>Descargar el audio ↓</a>
  </div>;
}
