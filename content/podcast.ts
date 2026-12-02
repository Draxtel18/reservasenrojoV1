// Real interview supplied by the editorial team.
// The audio ships twice: Opus for browsers that take it, MP3 mono as the universal fallback.
export const podcastEpisode = {
  episodeTitle: 'Conversamos con el sociólogo Waldi Requena',
  duration: '3:49',
  progressKey: 'podcast-waldi-requena',
  download: '/audio/entrevista-waldi-requena.mp3',
  sources: [
    { src: '/audio/entrevista-waldi-requena.webm', type: 'audio/webm; codecs=opus' },
    { src: '/audio/entrevista-waldi-requena.mp3', type: 'audio/mpeg' },
  ] as const,
};
