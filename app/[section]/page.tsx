import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SectionContent } from '@/components/section-content';
import { isComingSoon, publishedSections, sections } from '@/content/editorial';

const titles: Record<string, string> = {
  reportaje: 'Reportaje audiovisual', comic: 'Cómic', podcast: 'Podcast',
  participa: 'Experiencia periodística gamificada', cronologia: 'Cronología', lectura: 'Reportaje escrito', equipo: 'Sobre nosotros',
};

export function generateStaticParams() {
  return publishedSections.map(([section]) => ({ section }));
}

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> {
  const { section } = await params;
  // Locked and unknown sections both answer with the not-found title.
  const title = isComingSoon(section) ? undefined : titles[section];
  return { title: `${title || 'Página no encontrada'} | Reservas en rojo` };
}

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!sections.some(([id]) => id === section)) notFound();
  if (isComingSoon(section)) notFound();
  const current = publishedSections.findIndex(([id]) => id === section);
  // Chapter navigation only walks published formats, so it never points at a locked route.
  const next = publishedSections[(current + 1) % publishedSections.length];
  return <main id="contenido" className="detail-page">
    <div className="detail-heading">
      <h1 tabIndex={-1} data-reveal="text">{titles[section]}</h1>
      <p className="detail-deck" data-reveal="text">Un proyecto transmedia sobre el acceso a la sangre en Piura, Perú.</p>
      <nav aria-label="Navegación de la sección"><Link className="return-link" href="/" data-reveal="row">← Volver a la portada</Link></nav>
    </div>
    <SectionContent section={section} />
    {section === 'reportaje' && <section className="section film-gallery light" aria-labelledby="gallery-title">
      <div className="section-intro"><h2 id="gallery-title" data-reveal="text">Registro fotográfico</h2><p data-reveal="text">La campaña de donación de sangre que organizó el equipo de Reservas en rojo, registrada durante la jornada.</p></div>
      <div className="film-photos">{[{
        name: 'campana-voluntario',
        width: 1600,
        height: 2400,
        alt: 'Un participante sostiene el volante del proyecto frente a la carpa de la jornada.',
        caption: 'Un participante sostiene el volante con los datos de la investigación.',
      }, {
        name: 'campana-carpa',
        width: 1920,
        height: 1080,
        alt: 'Público y personal de salud reunidos bajo la carpa de la jornada de donación.',
        caption: 'La jornada de donación del equipo, bajo la carpa instalada para recibir a los donantes.',
      }, {
        name: 'campana-equipo',
        width: 1920,
        height: 1080,
        alt: 'Integrantes del equipo revisan el registro de participantes en una computadora portátil.',
        caption: 'El equipo de Reservas en rojo durante el registro de los participantes.',
      }, {
        name: 'campana-espera',
        width: 1920,
        height: 1280,
        alt: 'Personas en fila esperan su turno bajo la carpa, junto a sillas y mesas de atención.',
        caption: 'Personas en espera para ser atendidas en la jornada.',
      }, {
        name: 'campana-calcomania',
        width: 1920,
        height: 1280,
        alt: 'Dos manos sostienen una calcomanía redonda con el nombre Reservas en rojo.',
        caption: 'Calcomanías con el nombre del proyecto repartidas durante la jornada.',
      }].map(photo => <figure key={photo.name} data-reveal="media"><Image src={`/media/${photo.name}.webp`} alt={photo.alt} width={photo.width} height={photo.height} quality={85} sizes="(max-width: 700px) 100vw, 50vw" /><figcaption data-reveal="row">{photo.caption}</figcaption></figure>)}</div>
    </section>}
    <nav className="chapter-navigation" aria-label="Continuar la investigación">
      <Link href="/">Volver a la portada</Link>
      <Link href={`/${next[0]}`}>Continuar con {next[1].toLocaleLowerCase('es')} <span aria-hidden="true">→</span></Link>
    </nav>
  </main>;
}
