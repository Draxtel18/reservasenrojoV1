import Image from 'next/image';
import { Documentary } from '@/components/video-player';
import { ComicCover, ComicReader } from '@/components/comic-reader';
import { PodcastEpisodes } from '@/components/podcast-episode';
import { GameEmbed } from '@/components/game-embed';
import { comingSoonLabel, documentary, isComingSoon, sections, timelineNotes } from '@/content/editorial';
import { podcastEpisodes } from '@/content/podcast';
import { readingMinutes, reportajeEscrito } from '@/content/reportaje-escrito';
import { demoTeam } from '@/content/demo';

function Photo({ name, alt }: { name: string; alt: string }) {
  return <Image src={`/media/${name}.webp`} alt={alt} width={1366} height={768} sizes="(max-width: 700px) 100vw, 65vw" className="editorial-photo" />;
}

export function SectionContent({ section }: { section: string }) {
  const content: Record<string, React.ReactNode> = {
    reportaje: (<section id="reportaje" className="documentary section dark" aria-labelledby="documentary-title">
        <div className="section-intro"><h2 id="documentary-title" data-reveal>La historia, de cerca</h2><p data-reveal>{documentary.description} Mira el reportaje completo.</p></div>
        <div data-reveal><Documentary /></div>
        <div className="media-caption"><span>Reservas en rojo. Reportaje audiovisual.</span></div>
        <nav id="formatos" className="format-index" aria-label="Formatos de la investigación">{sections.slice(1).map(([id, label]) => isComingSoon(id)
          ? <span key={id} className="format-soon">{label}<span className="portal-pill">{comingSoonLabel}</span></span>
          : <a key={id} href={`/${id}`}>{label}<span aria-hidden="true">↘</span></a>)}</nav>
      </section>),
    comic: (<section id="comic" className="section comic light" aria-labelledby="comic-title">
        <div className="comic-copy">
          <h2 id="comic-title" data-reveal>Otra forma de mirar</h2>
          <p data-reveal>«Los vampiros» reconstruye la historia de Daniel, un joven de 24 años que paga por una sangre que nunca llega a su padre. Diez páginas ilustradas sobre la red que lucraba con la desesperación de las familias de Piura.</p>
          <ComicReader />
        </div>  
        <ComicCover />
      </section>),
    // The gate stays available: this block renders as soon as the format is published.
    podcast: (<section id="podcast" className="section podcast deep" aria-labelledby="podcast-title">
        <div className="podcast-art" data-reveal><Photo name="procedimiento" alt="Detalle del trabajo del personal durante una extracción" /><span>La investigación<br />también se escucha.</span></div>
        <div className="podcast-copy"><h2 id="podcast-title" data-reveal>Escuchar para entender</h2><p className="status">Entrevistas · {podcastEpisodes.length} episodios</p><PodcastEpisodes /></div>
      </section>),
    participa: (<section id="participa" className="section participation-game light" aria-labelledby="game-title">
        <div className="game-head"><h2 id="game-title" data-reveal>Pulso Piura</h2></div>
        <GameEmbed />
      </section>),
    cronologia: (<section id="cronologia" className="section timeline dark" aria-labelledby="timeline-title">
        <div className="section-intro"><h2 id="timeline-title" data-reveal>Una historia en pasos</h2><p data-reveal>Diecisiete hitos de la historia de la transfusión y la donación de sangre, en el mundo y en el Perú.</p></div>
        <div className="timeline-layout"><ol className="demo-timeline">{timelineNotes.map(item => <li className="demo-timeline-item" key={item.label} data-reveal="row"><h3>{item.title}</h3><p className="timeline-date">{item.label}</p><p>{item.text}</p></li>)}</ol><figure data-reveal="media"><Photo name="donacion" alt="Una bolsa de sangre se encuentra en el equipo de extracción" /><figcaption>Una unidad de sangre en el equipo de extracción.</figcaption></figure></div>
      </section>),
    lectura: (<section id="lectura" className="section written light" aria-labelledby="written-title">
        <div className="article-opening"><h2 id="written-title" data-reveal>{reportajeEscrito.title}</h2><p className="article-lead" data-reveal>{reportajeEscrito.deck}</p></div>
        <div className="article-grid"><aside><p>Reportaje escrito</p><nav className="article-index" aria-label="Índice del reportaje">{reportajeEscrito.sections.map((part, index) => <a href={`#reportaje-${index}`} key={part.heading}>{part.heading}</a>)}</nav></aside><article>{reportajeEscrito.lead.map((paragraph, index) => index === 0
          ? <p key={paragraph}><strong>{reportajeEscrito.dateline}.</strong> {paragraph}</p>
          : <p key={paragraph}>{paragraph}</p>)}<figure data-reveal="media"><Image src={`/media/${reportajeEscrito.leadPhoto.src}.webp`} alt={reportajeEscrito.leadPhoto.alt} width={1600} height={986} sizes="(max-width: 700px) 100vw, 62ch" className="editorial-photo" /><figcaption>{reportajeEscrito.leadPhoto.caption}</figcaption></figure>{reportajeEscrito.sections.map((part, index) => <div key={part.heading} id={`reportaje-${index}`} className="article-part"><h3>{part.heading}</h3>{part.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}{part.photo && <figure data-reveal="media"><Image src={`/media/${part.photo.src}.webp`} alt={part.photo.alt} width={1600} height={899} sizes="(max-width: 700px) 100vw, 62ch" className="editorial-photo" /><figcaption>{part.photo.caption}</figcaption></figure>}</div>)}<a className="text-link" href="/reportaje">Ver el reportaje original</a></article></div>
      </section>),
    equipo: (<section id="equipo" className="section team light" aria-labelledby="team-title">
        <div className="section-intro"><h2 id="team-title" data-reveal>Sobre nosotros</h2><p data-reveal>El equipo detrás de este proyecto.</p></div>
        <div className="team-grid">{demoTeam.map((person, index) => <div className="profile" key={person.name} aria-label={`${person.name}`} data-reveal="row">{person.photo
          ? <Image src={`/media/equipo/${person.photo}.webp`} alt={`Retrato de ${person.name}`} width={800} height={1000} sizes="(max-width: 1000px) 44vw, 30vw" className="portrait-photo" />
          : <span className="portrait-fallback"><svg className="portrait-demo" viewBox="0 0 240 300" role="img" aria-label={`Avatar ilustrado de ${person.name}`}><rect width="240" height="300" fill={index % 3 === 0 ? '#730202' : index % 3 === 1 ? '#bf0b1a' : '#0d0d0d'} /><g transform="translate(36 45) scale(.7)"><circle cx="120" cy="116" r="38" fill="#f2f2f2" /><path d="M43 300v-70q0-74 77-74t77 74v70" fill="#f2f2f2" /><path d={`M78 108q8-${48 + index * 2} 75-20l12 26-87-6`} fill={index % 2 ? '#0d0d0d' : '#730202'} /></g></svg></span>}<h3 className="profile-name">{person.name}</h3><p>{person.role}</p><p className="profile-bio">{person.bio}</p></div>)}</div>
      </section>),
  };
  return content[section] ?? null;
}
