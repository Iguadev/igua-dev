import { languagePath, pick, type Language } from '@/lib/i18n/routing';
import type { Resource } from './catalog';
import { learnGroups } from './aprender';
import { buildGroups } from './construir';
import { launchGroups } from './lanzar';
import { measureGroups } from './medir';
import { leadGroups } from './liderar';

export type GuideArticle = {
  slug: string;
  ref: string;
  title: string;
  searchAliases?: string[];
  description: string;
  intro: string;
  sections: {
    heading: string;
    paragraphs: string[];
    source?: { label: string; url: string };
  }[];
  related?: string[];
};

export type ArticleGroup = {
  title: string;
  articles: (GuideArticle & { related: string[] })[];
};

export const guidePath = '/recursos/mentalidad-de-producto';
export const articles = [
  {
    slug: '',
    ref: 'home',
    title: 'Mentalidad de producto',
    description:
      'Una guía para entender qué necesita la gente, cómo probar una idea y cuándo conviene cambiar de rumbo.',
    intro:
      'Imaginá que alguien de Foz do Iguaçu te pide el precio de un paseo en Puerto Iguazú. Le mandás la tarifa y te contesta «¿Eso es por los dos?». ¿Qué te dice esa pregunta sobre lo que acabás de construir?',
    sections: [
      {
        heading: 'El resultado que importa',
        paragraphs: [
          'La página de tarifas puede andar perfecto y dejar una duda que impide decidir. Para quien viaja en pareja, el dato útil es cuánto van a pagar en total, en qué moneda y qué incluye el paseo. La unidad con la que se vende el servicio y la unidad con la que se organiza el viaje son distintas.',
          'Pensar en producto es tomar decisiones a partir de ese resultado. El equipo puede cambiar una frase, preparar una respuesta bilingüe o desarrollar una calculadora. Para comparar esas opciones necesita saber dónde se traba la persona y cuánto cuesta sostener cada alternativa.',
        ],
      },
      {
        heading: 'Una decisión puede cambiar con el uso',
        paragraphs: [
          'Si el precio es fijo, una línea con el total puede alcanzar. Si depende de las edades, el horario y el tamaño del grupo, mantener todas las combinaciones a mano puede producir errores. Ahí cambia el valor de automatizar el cálculo. El problema sigue siendo el mismo, pero el contexto modifica la mejor respuesta.',
          'Las cinco miradas que siguen se cruzan todo el tiempo. Una pregunta que aparece al lanzar puede llevarte a investigar de nuevo. Un dato difícil de interpretar puede revelar que el equipo nunca se puso de acuerdo sobre qué quería mejorar.',
        ],
      },
    ],
  },
  {
    slug: 'aprender',
    ref: 'learn',
    title: 'Aprender',
    description:
      'Cómo distinguir un problema real de una suposición y reconocer qué evidencia te haría cambiar de opinión.',
    intro:
      '«Nos preguntan el precio en portugués. Necesitamos traducir la página». La primera frase describe algo que observaste. La segunda ya eligió una solución. Entre las dos hay una pregunta que vale la pena explorar.',
    sections: [
      {
        heading: '¿Qué está tratando de resolver la persona?',
        paragraphs: [
          'Alguien que consulta por un paseo puede estar comparando dos propuestas, armando un presupuesto familiar o buscando algo que pueda reenviar al resto del grupo. La misma pregunta sobre el precio esconde necesidades distintas.',
          'A esa tarea se la suele llamar «trabajo por hacer» o Jobs to Be Done. Una pista para descubrirla es mirar qué alternativa usa hoy. Si copia precios en una nota y manda una captura, esa nota ya resuelve parte del problema. También te muestra con qué va a competir tu idea.',
        ],
      },
      {
        heading: 'Tres dudas que conviene separar',
        paragraphs: [
          'El problema. ¿La dificultad está en el idioma, en la moneda o en entender si el importe es por persona? Ver a alguien calcular el total puede contar más que preguntarle si el texto le parece claro.',
          'El valor. Aunque exista una dificultad, ¿cuánto pesa al decidir? Una cuenta de unos segundos y una reserva abandonada tienen consecuencias distintas. Importan la frecuencia, el costo de equivocarse y lo bien que funciona la alternativa actual.',
          'La solución. Si la duda es el total, una hipótesis concreta sería que mostrar el monto del grupo en la primera respuesta permite explicárselo a otra persona sin pedir ayuda. Ahora hay una conducta que se puede observar y una razón para revisar la idea si no ocurre.',
        ],
      },
      {
        heading: 'Una conversación que deja lugar a la sorpresa',
        paragraphs: [
          '«¿Usarías una calculadora?» invita a imaginar el futuro. «La última vez que comparaste dos paseos, ¿qué hiciste con los precios que te pasaron?» permite reconstruir una decisión. Una buena repregunta retoma las palabras de la persona. Si dice que tuvo que confirmar algo, ¿qué necesitó confirmar y con quién?',
          'Cada fuente deja algo afuera. Los mensajes de consulta muestran a quienes se animaron a preguntar. Una charla con alguien que eligió otra opción puede revelar por qué se fue en silencio. Comparar ambas experiencias ayuda a detectar el sesgo de escuchar solo a quienes se quedaron.',
        ],
      },
      {
        heading: 'Cuándo cambia la decisión',
        paragraphs: [
          'Imaginá que la persona calcula el total sin dificultad y aun así pregunta «¿Eso es por los dos?». Quiere una confirmación por escrito para compartir con su acompañante. Esa observación debilita la hipótesis del cálculo y abre otra sobre la confianza. Un resumen que se pueda reenviar pasa a tener más sentido que una calculadora.',
          'Un caso alcanza para descubrir una explicación posible. Para saber a quién le pasa, hace falta buscar el patrón en situaciones parecidas y prestar especial atención a los casos que lo contradicen.',
        ],
      },
      {
        heading: 'La misma pregunta en un proyecto de código abierto',
        paragraphs: [
          'Pensá en un repositorio que recibe consultas sobre cómo empezar. Quizás falten instrucciones de instalación. También puede pasar que el entorno ya funcione y que nadie sepa qué cambio sería bienvenido. Ambas situaciones producen el mismo mensaje de ayuda.',
          'Mirar el último paso que pudo dar alguien permite distinguirlas. Si llegó a ejecutar las pruebas y se quedó leyendo la lista de tareas, una explicación de cómo elegir el primer aporte puede servirle más que otro tutorial de instalación. La señal de valor sería que logre proponer un cambio que el equipo pueda revisar.',
        ],
      },
    ],
  },
  {
    slug: 'construir',
    ref: 'build',
    title: 'Construir',
    description:
      'Cómo elegir entre un boceto, una solución manual y una primera versión que ya se pueda usar.',
    intro:
      'Una línea de texto puede responder una pregunta de diseño mejor que una semana de programación. También hay preguntas para las que ningún boceto alcanza. La diferencia está en lo que necesitás averiguar.',
    sections: [
      {
        heading: 'Qué demuestra cada versión',
        paragraphs: [
          'Un prototipo representa una parte de la experiencia. Para saber si alguien entiende una tarifa, alcanza con mostrarle cómo se vería una respuesta y escuchar cómo se la explicaría a su acompañante. El cálculo puede estar hecho a mano.',
          'Un producto mínimo viable, o MVP, ya permite resolver una tarea real. Una respuesta preparada manualmente podría cumplir esa función si quien la recibe puede decidir y quien la envía puede sostener el servicio. La cuenta tiene que ser correcta aunque todavía no esté automatizada.',
        ],
      },
      {
        heading: 'La versión más chica que conserva el valor',
        paragraphs: [
          'En una consulta para dos personas, la primera versión podría mostrar el precio individual, el total, la moneda y lo que incluye. Un historial de consultas puede esperar. La moneda es indispensable porque un número aislado admite varias interpretaciones en la Triple Frontera.',
          'El criterio para recortar es qué se pierde cuando sacás una parte. Si al quitarla la persona ya no puede decidir con confianza, esa parte pertenece al núcleo de la solución. Si solo afecta la comodidad del equipo, conviene mirar cuánto tiempo consume hoy.',
        ],
      },
      {
        heading: 'Lo que el código tiene que respetar',
        paragraphs: [
          'Antes de automatizar, ayuda describir un ejemplo que debería funcionar y otro que podría fallar. ¿Qué pasa si el grupo cambia de tamaño después de recibir el resumen? Si queda visible el total anterior, una mejora de velocidad introdujo una fuente de errores.',
          'Ese caso se convierte en un criterio verificable. Cuando cambia la cantidad de personas, el resumen se actualiza o avisa que hay que volver a calcular. Así, diseño, desarrollo y atención pueden evaluar la misma versión con una expectativa compartida.',
        ],
      },
    ],
  },
  {
    slug: 'lanzar',
    ref: 'launch',
    title: 'Lanzar',
    description:
      'Cómo se encuentran una propuesta, un público y un canal en el momento en que alguien necesita decidir.',
    intro:
      'Una página puede estar publicada y ser invisible para quienes más la necesitan. Si la decisión ocurre en una conversación de grupo, ahí también tiene que funcionar la propuesta.',
    sections: [
      {
        heading: 'A quién le sirve primero',
        paragraphs: [
          '«Turistas» abarca a quien recién está pensando en viajar y a quien ya tiene dos propuestas abiertas en el teléfono. La segunda persona tiene una tarea inmediata. Necesita comparar cuánto pagaría su grupo y explicar la diferencia a los demás.',
          'Ese momento da forma al mensaje. «Calculadora multimoneda» describe una herramienta. «Compará el total de tu grupo antes de reservar» permite anticipar para qué sirve. La promesa tiene que coincidir con lo que la primera visita permite hacer.',
        ],
      },
      {
        heading: 'El canal modifica el producto',
        paragraphs: [
          'Un enlace que se abre bien en una computadora puede perder contexto cuando se reenvía por chat. Quien lo recibe quizás nunca vio la conversación original. Un resumen útil conserva la cantidad de personas, la moneda y la vigencia de la tarifa aunque viaje solo.',
          'Por eso la distribución influye en decisiones de diseño tan concretas como el título del enlace, el idioma de la vista previa y la posibilidad de abrirla sin crear una cuenta.',
        ],
      },
      {
        heading: 'Cuánto exponer y cuándo',
        paragraphs: [
          'Con pocas personas que acepten probar un borrador, el equipo puede acompañar cada intento y corregir confusiones. Una difusión amplia exige que el mensaje se entienda por sí solo y que exista una forma de corregir un precio desactualizado.',
          'Si nadie abre el enlace, la primera duda está en el mensaje o en cómo llegó. Si lo abren y vuelven a preguntar el total, la dificultad aparece después. Cada punto de abandono orienta una investigación distinta.',
        ],
      },
    ],
  },
  {
    slug: 'medir',
    ref: 'measure',
    title: 'Medir',
    description:
      'Qué puede decirte una métrica, dónde termina su alcance y cómo interpretar señales contradictorias.',
    intro:
      'Después de cambiar la página de tarifas llegan menos preguntas. Puede que el precio se entienda mejor. También puede que menos gente haya encontrado la página o que pedir ayuda se haya vuelto más difícil.',
    sections: [
      {
        heading: 'La pregunta define la medida',
        paragraphs: [
          'Para saber si el mensaje llega, sirven las aperturas. Para saber si se entiende, una señal más directa es cuántas personas explican el total y la moneda sin ayuda. Para saber si el cambio facilita reservar, hace falta observar qué ocurre después de ver el precio.',
          'Hay otra pregunta igual de útil. ¿Qué podría empeorar mientras mejora el número principal? Una respuesta automática puede salir antes y equivocarse más seguido con la moneda. Seguir ambos datos hace visible ese costo.',
        ],
      },
      {
        heading: 'Por qué importa el denominador',
        paragraphs: [
          'Supongamos que, en una prueba hipotética, dos de cuatro personas explican bien la tarifa original y tres de cuatro entienden la nueva. Pasar del 50 % al 75 % suena importante. En estos grupos, una sola respuesta explica los 25 puntos porcentuales de diferencia.',
          'La comparación también cambia si en un grupo se cuentan solo quienes terminaron y en el otro se incluye a quienes abandonaron. El criterio de entrada, el período y las condiciones de la prueba forman parte del dato.',
        ],
      },
      {
        heading: 'Qué decisión permite tomar',
        paragraphs: [
          'El ejemplo da una razón para mirar de cerca el intento fallido y repetir la comparación. Todavía queda abierta la pregunta de cómo se comportaría un grupo más amplio. Y aunque todos entendieran el total, seguiríamos sin saber si reservaron.',
          'Acordar de antemano qué resultado justificaría ampliar la prueba ayuda a resistir la tentación de elegir, después, el número que más favorezca la idea.',
        ],
      },
    ],
  },
  {
    slug: 'liderar',
    ref: 'lead',
    title: 'Liderar',
    description:
      'Cómo compartir el contexto de una decisión, resolver desacuerdos y cuidar el tiempo de quienes colaboran.',
    intro:
      'Una persona quiere traducir la página y otra quiere automatizar el cálculo. Las dos pueden tener buenos argumentos. ¿Están tratando de resolver la misma dificultad?',
    sections: [
      {
        heading: 'Hacer visible el desacuerdo',
        paragraphs: [
          'Quien atiende consultas quizás vea que la gente duda al leer en otro idioma. Quien mantiene la página puede haber visto errores al calcular precios para grupos. Cada persona observa una parte distinta de la experiencia.',
          'Cuando el equipo comparte primero lo que vio, puede distinguir una diferencia de información de una diferencia de prioridades. La primera se aclara contrastando casos. La segunda exige decidir qué consecuencia es más importante evitar.',
        ],
      },
      {
        heading: 'Quién decide y qué se puede deshacer',
        paragraphs: [
          'Cambiar un borrador para unas pocas personas es fácil de revertir. Publicar una tarifa que otros van a reenviar es más difícil de corregir. Cuanto más lejos viaja una decisión, más importante es acordar quién puede aprobarla y quién puede frenarla si aparece un error.',
          'En una comunidad donde cada persona aporta el tiempo que tiene, también importa quién va a mantener lo que se construya. Dos versiones en distintos idiomas pueden quedar desactualizadas en fechas distintas. El costo de mantenerlas forma parte de la decisión inicial.',
        ],
      },
      {
        heading: 'Una nota para quien se suma mañana',
        paragraphs: [
          'Una decisión breve podría quedar escrita así. «Vamos a probar el total por grupo en una respuesta manual. Todavía dudamos de si el problema es el cálculo o la necesidad de una confirmación. Quien atienda las consultas va a revisar los casos el viernes. Si sigue la misma pregunta, vamos a investigar qué necesita compartir la persona».',
          'Con ese contexto, alguien que se suma más tarde puede cuestionar el criterio, aportar una observación o retomar el trabajo. El equipo conserva las razones de la decisión incluso cuando cambian las personas.',
        ],
      },
    ],
  },
];

export const pillarIndexes = [
  {
    slug: 'aprender',
    heading: 'Artículos de Aprender',
    backLabel: 'Ver todos los artículos de Aprender',
    groups: learnGroups,
  },
  {
    slug: 'construir',
    heading: 'Artículos de Construir',
    backLabel: 'Ver todos los artículos de Construir',
    groups: buildGroups,
  },
  {
    slug: 'lanzar',
    heading: 'Artículos de Lanzar',
    backLabel: 'Ver todos los artículos de Lanzar',
    groups: launchGroups,
  },
  {
    slug: 'medir',
    heading: 'Artículos de Medir',
    backLabel: 'Ver todos los artículos de Medir',
    groups: measureGroups,
  },
  {
    slug: 'liderar',
    heading: 'Artículos de Liderar',
    backLabel: 'Ver todos los artículos de Liderar',
    groups: leadGroups,
  },
];

// Follow the sidebar, with each overview directly before its articles.
export const guidePages: GuideArticle[] = articles.flatMap((overview) => {
  const pillar = pillarIndexes.find(({ slug }) => slug === overview.slug);
  return [overview, ...(pillar?.groups.flatMap((group) => group.articles) ?? [])];
});

export function guideArticle(segments: string[] = []) {
  if (segments.length > 2 || segments.some((part) => !part || part.includes('/'))) return;
  const slug = segments.join('/');
  return guidePages.find((article) => article.slug === slug);
}

export function articlePath(slug: string) {
  return slug ? `${guidePath}/${slug}` : guidePath;
}

// Keep the sidebar searchable without sending article bodies to the browser.
export function guideNavigation(t: (source: string) => string) {
  return pillarIndexes.map(({ slug, heading, groups }) => ({
    slug,
    title: t(articles.find((article) => article.slug === slug)!.title),
    label: t(heading),
    links: groups.flatMap((group) =>
      group.articles.map((article) => ({
        slug: article.slug,
        title: t(article.title),
        keywords: [
          ...(article.searchAliases ?? []),
          t(article.description),
          ...article.sections.map(({ heading }) => t(heading)),
        ].join(' '),
      })),
    ),
  }));
}

export function productGuide(language: Language): Resource {
  const { title, description } = articles[0];
  return {
    id: 'mentalidad-de-producto',
    title,
    description,
    provider: 'IGUA.DEV',
    url: languagePath(language, guidePath),
    category: 'product',
    format: 'Guía de IGUA.DEV',
    language: pick(language, { es: 'Español', pt: 'Portugués', en: 'Inglés' }),
    tags: [
      'product mindset',
      'producto',
      'produto',
      'discovery',
      'MVP',
      'PRD',
      'roadmap',
      'go-to-market',
      'distribución',
      'growth',
      'Web3',
      'entrevistas',
      'métricas',
      'metrics',
      'OKR',
      'cohortes',
      'coortes',
      'cohorts',
      'pricing',
      'liderazgo',
      'liderança',
      'leadership',
      'storytelling',
      'pitch',
      'financiamiento',
      'financiamento',
      'fundraising',
      ...articles.slice(1).map(({ title }) => title),
    ],
  };
}
