// Real interviews supplied by the editorial team, published as a numbered collection.
// The audio ships twice: Opus for browsers that take it, MP3 mono as the universal fallback.

export type PodcastSource = { src: string; type: string };

export type PodcastEpisodeData = {
  id: string;
  number: number;
  episodeTitle: string;
  duration: string;
  // Device-local storage key, so each episode keeps its own position.
  progressKey: string;
  download: string;
  sources: readonly PodcastSource[];
};

export const podcastEpisodes: readonly PodcastEpisodeData[] = [
  {
    id: 'waldi-requena',
    number: 1,
    episodeTitle: 'Conversamos con el sociólogo Waldi Requena',
    duration: '3:49',
    progressKey: 'podcast-waldi-requena',
    download: '/audio/entrevista-waldi-requena.mp3',
    sources: [
      { src: '/audio/entrevista-waldi-requena.webm', type: 'audio/webm; codecs=opus' },
      { src: '/audio/entrevista-waldi-requena.mp3', type: 'audio/mpeg' },
    ],
  },
  {
    id: 'alberto-mozo',
    number: 2,
    episodeTitle: 'Conversamos con anciano de los Testigos de Jehová, Alberto Mozo',
    duration: '6:28',
    progressKey: 'podcast-alberto-mozo',
    download: '/audio/entrevista-alberto-mozo.mp3',
    sources: [
      { src: '/audio/entrevista-alberto-mozo.webm', type: 'audio/webm; codecs=opus' },
      { src: '/audio/entrevista-alberto-mozo.mp3', type: 'audio/mpeg' },
    ],
  },
  {
    id: 'abogado-penal',
    number: 3,
    episodeTitle: 'Conversamos con abogado especialista en derecho penal y salud pública',
    duration: '3:19',
    progressKey: 'podcast-abogado-penal',
    download: '/audio/entrevista-abogado-penal.mp3',
    sources: [
      { src: '/audio/entrevista-abogado-penal.webm', type: 'audio/webm; codecs=opus' },
      { src: '/audio/entrevista-abogado-penal.mp3', type: 'audio/mpeg' },
    ],
  },
];
