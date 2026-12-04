// Real written report supplied by the editorial team (docx export).
// Only the export artifacts were fixed: broken line joins and escaped periods.
export type ArticlePhoto = { src: string; alt: string; caption: string };
export type ArticleSection = { heading: string; paragraphs: string[]; photo?: ArticlePhoto };

export const reportajeEscrito: {
  title: string;
  deck: string;
  dateline: string;
  lead: string[];
  leadPhoto: ArticlePhoto;
  sections: ArticleSection[];
} = {
  title: 'Crisis en los bancos de sangre: Piura',
  deck: 'La escasez de donantes voluntarios, la dependencia de la reposición familiar y la falta de presupuesto mantienen en alerta a los bancos de sangre de la región. En medio de esta problemática, un mercado ilegal aprovecha la desesperación de quienes necesitan conseguir sangre para salvar la vida de sus familiares.',
  dateline: 'PIURA',
  lead: [
    'Conseguir una unidad de sangre puede convertirse en una carrera contra el tiempo. En los hospitales de Piura, donde cada día llegan pacientes que necesitan transfusiones para someterse a intervenciones quirúrgicas o enfrentar situaciones de emergencia, la disponibilidad de este recurso vital depende, en gran medida, de la solidaridad de familiares y allegados. Lo que debería ser una práctica voluntaria y permanente se ha convertido en una obligación para quienes tienen a un paciente hospitalizado.',
    'La problemática no es exclusiva de la región. En el Perú, la donación voluntaria de sangre continúa siendo una práctica poco extendida. De acuerdo con las cifras presentadas durante esta investigación, de cada mil personas aptas para donar, apenas cuatro o cinco lo hacen de manera voluntaria. Esta reducida participación evidencia una preocupante falta de cultura de donación y deja a los establecimientos de salud expuestos a situaciones de desabastecimiento.',
  ],
  leadPhoto: {
    src: 'donante-voluntaria',
    alt: 'Una donante voluntaria sonríe en el sillón de donación, con la vía conectada al brazo y el formulario de donación en la mano.',
    caption: 'Jornada de donación voluntaria.',
  },
  sections: [
    {
      heading: 'Un sistema sostenido por la reposición familiar',
      paragraphs: [
        'Para Lutzgarda Muro, directora ejecutiva de Servicios de Salud, el problema no radica únicamente en la cantidad de unidades disponibles, sino en la manera en que estas son obtenidas. La funcionaria explica que los bancos de sangre dependen considerablemente de la reposición: cuando un paciente utiliza una unidad, sus familiares deben conseguir otra para devolverla al establecimiento. Sin embargo, el escenario ideal sería contar con una ciudadanía comprometida con la donación voluntaria, capaz de mantener reservas disponibles para cualquier persona que las necesite.',
        'Esta dinámica también ha sido reconocida por la Dirección Regional de Salud. Su director, Joe Olivares, señala que algunos establecimientos solicitan donaciones a los familiares de pacientes que serán sometidos a intervenciones quirúrgicas, incluso cuando estas no necesariamente requieren una transfusión. De esta manera, buscan garantizar la disponibilidad de paquetes globulares y evitar que sus reservas disminuyan.',
        'En la región Piura existen 24 bancos de sangre, de los cuales cuatro pertenecen a la categoría Tipo II: los hospitales de Sullana, Talara, Cayetano Heredia y Santa Rosa. Estos establecimientos cumplen funciones de captación de donantes, procesamiento, tamizaje y conservación de las unidades sanguíneas, además de abastecer a los bancos Tipo I cuando lo necesitan. Según la información recogida para este reportaje, en conjunto logran recolectar más de 34 mil unidades al año.',
        'A primera vista, las cifras podrían transmitir cierta tranquilidad. Durante 2024, Piura alcanzó aproximadamente un 82 % de reposición, según Teresmila Aguilar, coordinadora regional de bancos de sangre. Sin embargo, este porcentaje no representa necesariamente un crecimiento de la donación voluntaria. Por el contrario, evidencia cuánto depende el sistema de las personas que acuden a donar porque un familiar o conocido necesita sangre.',
        'Esta dependencia tiene consecuencias directas sobre la disponibilidad de unidades. Los hospitales no siempre reciben la cantidad suficiente para cubrir sus necesidades diarias. Joe Olivares explica que un establecimiento puede recibir entre 30 y 40 unidades de sangre en una jornada, mientras que su demanda puede alcanzar entre 50 y 60. La diferencia obliga a recurrir nuevamente a los familiares de los pacientes para evitar que las reservas se agoten.',
      ],
      photo: {
        src: 'jornada-prueba',
        alt: 'Personal de salud toma la muestra para la prueba de hemoglobina en el dedo de una persona, durante una jornada de donación.',
        caption: 'Prueba de hemoglobina previa a la donación.',
      },
    },
    {
      heading: 'Los «vampiros»: el negocio detrás de la urgencia',
      paragraphs: [
        'El problema adquiere una dimensión todavía más preocupante cuando la urgencia por conseguir sangre supera las posibilidades de las familias. En los alrededores de los hospitales aparece entonces una figura conocida popularmente como los «vampiros»: intermediarios que ofrecen conseguir donantes a cambio de dinero, aprovechándose de la desesperación de quienes necesitan una unidad sanguínea.',
        'Durante esta investigación se obtuvo el registro de una oferta de 250 soles por conseguir sangre a las afueras del Hospital Santa Rosa. En menos de dos minutos de conversación, quedó expuesta una práctica que convierte una necesidad médica en una oportunidad de negocio. Mientras una familia intenta encontrar una solución para su paciente, otras personas lucran con la escasez y la urgencia.',
        'Pero detrás de esta actividad no solo existe un problema económico, sino también un riesgo para la salud pública. José Luis Cruz García, abogado penalista, explica que no existe una tipificación específica que sancione directamente la venta de sangre en los términos planteados durante la investigación. No obstante, señala que determinadas conductas podrían generar responsabilidad penal si ponen en peligro la vida o la integridad física de las personas.',
        'A ello se suma el peligro al que se exponen quienes venden su sangre de manera recurrente, sin respetar los periodos de recuperación necesarios. Teresmila Aguilar advierte que estas prácticas no garantizan la seguridad ni la calidad de la sangre y pueden perjudicar la salud del propio donante. Según explica, el organismo necesita un tiempo de recuperación que puede variar: aproximadamente tres meses para los hombres y cuatro para las mujeres.',
        'Así, la comercialización informal de sangre no representa una solución real al desabastecimiento. Por el contrario, constituye una consecuencia de las deficiencias del sistema y expone tanto a los pacientes como a quienes ofrecen su sangre a cambio de dinero.',
      ],
    },
    {
      heading: 'Operar sin presupuesto propio',
      paragraphs: [
        'Sin embargo, la escasez de donantes no es el único obstáculo. Detrás del funcionamiento de los bancos de sangre existe otra dificultad menos visible: la falta de presupuesto propio para garantizar sus operaciones.',
        'Karol Carlos Coronado, responsable del banco de sangre del establecimiento I-4 de Castilla, señala que estos servicios no cuentan con una asignación presupuestal específica. Para cubrir sus necesidades, deben recurrir a recursos provenientes de otros programas que sí tienen un presupuesto establecido. Esta situación dificulta la adquisición de reactivos, cuyos costos son elevados debido a que se utilizan metodologías especializadas para garantizar que la sangre se encuentre en condiciones adecuadas.',
        'La falta de recursos también limita la posibilidad de desarrollar campañas permanentes de sensibilización y captación de donantes. Sin presupuesto suficiente para difundir información, organizar jornadas o acercarse a nuevos sectores de la población, los bancos de sangre encuentran mayores dificultades para promover una cultura de donación voluntaria.',
      ],
      photo: {
        src: 'campana-donante',
        alt: 'Foto la mano de un donante que aprieta una pelota roja sobre el sillón de donación, con la vía de extracción conectada al brazo.',
        caption: 'La mano del donante durante la extracción.',
      },
    },
    {
      heading: 'De la urgencia a la prevención',
      paragraphs: [
        'De esta manera, se configura un círculo difícil de romper: hay pocos donantes voluntarios, los hospitales dependen de la reposición familiar, las reservas no siempre alcanzan para cubrir la demanda y algunas familias terminan recurriendo a intermediarios ilegales para conseguir sangre. A esto se añade la falta de recursos económicos que limita las estrategias necesarias para cambiar esta realidad.',
        'La crisis de los bancos de sangre en Piura no puede entenderse únicamente como un problema de abastecimiento. Es también una cuestión de responsabilidad institucional, educación ciudadana y compromiso colectivo. Mientras la donación continúe siendo vista como una obligación que aparece únicamente cuando un familiar ingresa a un hospital, las reservas seguirán dependiendo de la urgencia y no de la prevención.',
        'La verdadera solución no se encuentra únicamente en adquirir reactivos, fortalecer los procedimientos médicos o establecer sanciones legales. También exige comprender que donar sangre no debería ser un favor condicionado por la enfermedad de alguien cercano, sino un acto voluntario de solidaridad que permita salvar vidas incluso antes de que alguien tenga que pedir ayuda.',
        'Porque una unidad de sangre puede marcar la diferencia entre la vida y la muerte. Y en Piura, donde cientos de pacientes dependen de su disponibilidad, extender el brazo no debería ser una decisión motivada por la desesperación, sino una expresión permanente de empatía y responsabilidad social.',
      ],
    },
  ],
};

const words = [reportajeEscrito.deck, ...reportajeEscrito.lead, ...reportajeEscrito.sections.flatMap(section => [section.heading, ...section.paragraphs])].join(' ').split(/\s+/).length;

// Estimate only the published text, at a 200 words per minute reading pace.
export const readingMinutes = Math.max(1, Math.ceil(words / 200));
