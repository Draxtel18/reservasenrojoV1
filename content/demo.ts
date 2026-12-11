export type TeamMember = {
  name: string;
  role: string;
  bio?: string;
  // Slug of the portrait in public/media/equipo. Members without a supplied
  // photograph fall back to the illustrated avatar in the team section.
  photo?: string;
};

export const demoTeam: TeamMember[] = [
  { name: 'Favio Palacios', photo: 'favio-uesta', role: 'Coordinación de reportaje escrito y editorial. Lideró la investigación periodística y la narrativa escrita, articulando el reportaje central junto a todo el equipo.'},
  { name: 'Alessandro Juarez', photo: 'alessandro-juarez', role: 'Guion y estructura narrativa. Coordinó la estructuración de guiones y el hilo conductor que unifica todas las expansiones del proyecto.'},
  { name: 'Luis Alvarez', photo: 'luis-alvarez', role: 'Dirección de cámara y experiencia física. Estuvo a cargo de la cámara en el reportaje y co-diseñó la activación presencial e interactiva con el público.'},
  { name: 'Katia Ramos', role: 'Diseño de gamificación. Lideró la creación de las dinámicas lúdicas e interactivas integradas en las distintas plataformas del equipo.' },
  { name: 'Alicia Maldonado', photo: 'alicia-maldonado', role: 'Desarrollo web y cronología. Coordinó la arquitectura de la plataforma digital, la línea de tiempo interactiva y la integración multimedia del proyecto.' },
  { name: 'Gabriele Ludeña', photo: 'gabriele-ludena', role: 'Contenido digital y redes sociales. Lideró la estrategia en TikTok y Facebook, traduciendo la investigación colectiva en piezas de concientización.' },
  { name: 'Daniel Mena', role: 'Diseño de información', bio: 'Organiza la cronología y los elementos de lectura.' },
  { name: 'Liliana Peña', photo: 'liliana-pena', role: 'Producción de podcast y contenido sonoro. Coordinó la realización, entrevistas y el formato sonoro que amplifica los testimonios del reportaje.' },
  { name: 'Diego Lachira', photo: 'diego-lachira', role: 'Identidad visual y cómic narrativo. Lideró el diseño gráfico, el logotipo y la narrativa ilustrada que expande visualmente la historia del proyecto.' },
];