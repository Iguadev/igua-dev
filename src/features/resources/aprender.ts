import type { ArticleGroup } from './product-mindset';

export const learnGroups: ArticleGroup[] = [
  {
    title: 'Entender el problema',
    articles: [
      {
        slug: 'aprender/fundamentos',
        ref: 'foundations',
        title: 'Fundamentos de producto',
        description:
          'Qué cambia cuando otras personas empiezan a depender de algo que construiste.',
        intro:
          'Imaginá una planilla que calcula el precio de un paseo para grupos de distintos tamaños. La armás para resolver una consulta. A la semana, alguien te pregunta si puede usarla desde su teléfono. ¿En qué momento esa planilla se vuelve un producto?',
        sections: [
          {
            heading: 'Una entrega tiene fecha. El uso continúa.',
            paragraphs: [
              'Como proyecto, la planilla termina cuando las fórmulas funcionan y el archivo llega a destino. Como producto, empieza a plantear otras preguntas. ¿Quién actualiza las tarifas? ¿Cómo reconoce alguien que abrió una copia vieja? ¿Qué hace si la cuenta le da un resultado extraño?',
              'Una forma útil de reconocer el producto es identificar la promesa que se repite. En este caso, cada vez que cambia el grupo, quien responde necesita dar un total en el que pueda confiar. El archivo es una manera de cumplir esa promesa.',
            ],
          },
          {
            heading: 'Quién sostiene la promesa',
            paragraphs: [
              'La persona que consulta recibe claridad. Quien prepara el presupuesto ahorra una cuenta. Quien mantiene la herramienta asume el costo de revisar las tarifas. El beneficio y el esfuerzo caen en lugares distintos.',
              'Un negocio necesita una forma de financiar ese trabajo. En una herramienta comunitaria, el límite puede ser el tiempo que alguien puede dedicarle. Una fórmula más fácil de revisar puede valer más que una nueva pantalla.',
            ],
          },
          {
            heading: 'Qué prueba cada versión',
            paragraphs: [
              'Un boceto permite ver si se entiende el total. Una prueba técnica permite saber si la fórmula cubre todas las combinaciones. Un piloto con consultas reales revela si las tarifas se mantienen al día durante un cambio de turno. Que una de esas pruebas salga bien deja abiertas las otras dos preguntas.',
            ],
          },
        ],
        related: ['aprender/definir-el-problema', 'aprender/vision-de-producto'],
      },
      {
        slug: 'aprender/fuentes-de-aprendizaje',
        ref: 'learning-surface-area',
        title: 'Dónde buscar evidencia',
        description:
          'Cómo combinar observaciones, conversaciones y datos sin contar la misma señal varias veces.',
        intro:
          'Un reporte de soporte, un comentario en un foro y una captura reenviada al equipo parecen tres señales. Si los tres nacieron de la misma consulta, tenés tres perspectivas sobre un solo caso.',
        sections: [
          {
            heading: 'Lo que cada fuente deja afuera',
            paragraphs: [
              'Pensá en una guía para instalar un proyecto de código abierto. Las visitas a la página muestran cuántas veces se abrió. Los pedidos de ayuda muestran dónde se trabaron quienes decidieron escribir. Observar una instalación permite descubrir que alguien dejó la guía para buscar qué significa un comando.',
              'Cada fuente responde una pregunta distinta sobre alcance, dificultad o comportamiento. Ninguna de ellas, por sí sola, permite saber cuánta gente logró ejecutar el proyecto.',
            ],
          },
          {
            heading: 'Cómo leer una contradicción',
            paragraphs: [
              'Supongamos que bajan los pedidos de ayuda justo después de reescribir la guía. Es tentador atribuirlo a una mejora. Pero si en la edición también cambió de lugar el enlace de soporte, ahora cuesta más pedir ayuda. El cambio alteró la forma de observar el problema.',
              'Ver a alguien usar la nueva versión sin indicaciones permite distinguir esas explicaciones. También conviene escuchar a quien abandonó la instalación, una experiencia que rara vez llega al canal de soporte.',
            ],
          },
          {
            heading: 'La memoria de una decisión',
            paragraphs: [
              'Una nota que conserva la fecha, la versión observada y la duda pendiente permite volver sobre el caso. «No encontró el enlace en el teléfono» deja una pista comprobable. «La documentación es confusa» pierde el detalle que hacía posible investigar.',
            ],
          },
        ],
        related: ['aprender/descubrimiento', 'aprender/entrevistas'],
      },
      {
        slug: 'aprender/definir-el-problema',
        ref: 'problem-definition',
        title: 'Cómo definir el problema',
        description:
          'Cómo pasar de un pedido de funcionalidad a una dificultad concreta que admite varias soluciones.',
        intro:
          '«Hace falta un mapa» parece una descripción precisa hasta que preguntás en qué momento se pierde la persona. Encontrar un edificio desde la calle y reconocer la entrada correcta una vez que llegaste son problemas diferentes.',
        sections: [
          {
            heading: 'La última acción que salió bien',
            paragraphs: [
              'En una situación hipotética, alguien que llega por primera vez a un taller abre el enlace de ubicación, sigue el recorrido y llega al edificio. Recién ahí escribe para preguntar por dónde entrar. El dato decisivo es que el mapa ya cumplió su función.',
              'Una descripción más útil sería «Al llegar al edificio por primera vez, cuesta identificar la entrada habilitada y hay que esperar una respuesta para poder pasar». Quedan claros el momento, el obstáculo y la consecuencia.',
            ],
          },
          {
            heading: 'El costo que queda del otro lado',
            paragraphs: [
              'Quien llega pierde tiempo. Quien coordina interrumpe lo que está haciendo para contestar. Si se resuelve la espera enviando todas las consultas a una sola persona, la experiencia de llegada mejora a costa de concentrar las interrupciones.',
            ],
          },
          {
            heading: 'Los límites del diagnóstico',
            paragraphs: [
              'Una foto de la entrada, una referencia escrita o una señal en la puerta son respuestas posibles. Si alguien reconoce la puerta y aun así necesita asistencia para acceder, la explicación inicial queda corta. Ese caso merece una descripción propia porque cambia tanto la solución como la forma de evaluar si funcionó.',
            ],
          },
        ],
        related: ['aprender/trabajos-y-obstaculos', 'aprender/experimentos'],
      },
      {
        slug: 'aprender/descubrimiento',
        ref: 'customer-discovery',
        title: 'Descubrimiento de clientes',
        searchAliases: ['customer discovery'],
        description:
          'Cómo entender una decisión que pasa por varias manos, desde el primer pedido hasta la aprobación.',
        intro:
          'Una herramienta puede encantarle a quien la usa todos los días y quedar guardada en un cajón. A veces la persona que más se beneficia tiene poco margen para decidir cómo se trabaja.',
        sections: [
          {
            heading: 'Seguir el recorrido de una consulta',
            paragraphs: [
              'Imaginá que una posada recibe pedidos de disponibilidad en español y portugués. Recepción responde, otra persona actualiza el calendario y quien administra decide qué servicios contratar. Una misma reserva conecta tres decisiones distintas.',
              'El descubrimiento de clientes consiste en entender cómo encajan esas decisiones antes de invertir en una respuesta. Una entrevista sobre la velocidad de atención deja afuera lo que pasa cuando alguien modifica una fecha y la corrección tarda en llegar a recepción.',
            ],
          },
          {
            heading: 'Qué se aprende en los traspasos',
            paragraphs: [
              'Si cada persona describe bien su parte y el conjunto sigue fallando, vale mirar qué información cambia de manos. Una captura de pantalla conserva lo que estaba libre cuando se tomó. Al reenviarla, se pierde la posibilidad de ver si algo cambió después.',
            ],
          },
          {
            heading: 'Una razón para volver',
            paragraphs: [
              'Una primera conversación puede sugerir respuestas automáticas. Después de observar el traspaso, aparece una duda más urgente. ¿En qué momento se puede confiar en la disponibilidad? Volver con esa pregunta y un ejemplo anonimizado permite corregir la interpretación antes de diseñar una automatización que responda más rápido con información vieja.',
            ],
          },
        ],
        related: ['aprender/encontrar-usuarios', 'aprender/entrevistas'],
      },
    ],
  },
  {
    title: 'Conocer a las personas',
    articles: [
      {
        slug: 'aprender/encontrar-usuarios',
        ref: 'finding-your-user',
        title: 'Cómo encontrar a tus usuarios',
        description:
          'Dónde buscar a quienes vivieron el problema y cómo reconocer las voces que faltan.',
        intro:
          'Si querés entender por qué cuesta hacer un primer aporte a un repositorio, hablar con quienes ya enviaron código deja un hueco. ¿Dónde están quienes llegaron hasta la instalación y se fueron?',
        sections: [
          {
            heading: 'Un criterio que se pueda reconocer',
            paragraphs: [
              '«Principiantes» puede incluir a alguien que recién empieza a programar y a alguien con años de experiencia que nunca colaboró en público. Para investigar el primer aporte, sirve una condición más precisa. ¿Intentó contribuir a un proyecto ajeno durante el último mes? ¿Hasta dónde llegó?',
            ],
          },
          {
            heading: 'Cada lugar selecciona una parte del público',
            paragraphs: [
              'En el repositorio aparecen quienes abrieron una consulta. En un espacio de estudio pueden estar quienes pidieron ayuda a un par antes de animarse a escribir. Una convocatoria en portugués puede alcanzar a personas de la región que no responderían a la misma pregunta en español.',
              'El lugar donde encontraste a alguien también ayuda a interpretar lo que te cuenta. Si todas las personas tenían a quién pedir ayuda, todavía sabés poco de la experiencia de instalar el proyecto a solas.',
            ],
          },
          {
            heading: 'Una invitación que admite el abandono',
            paragraphs: [
              '«¿Intentaste hacer tu primer aporte este mes? Me interesa conocer el recorrido, incluso si lo dejaste a mitad de camino. La charla dura quince minutos y no hace falta mostrar código». Un pedido así aclara qué experiencia interesa, cuánto tiempo lleva y qué puede quedar en privado.',
            ],
          },
        ],
        related: ['aprender/entrevistas', 'aprender/perfiles-de-uso'],
      },
      {
        slug: 'aprender/entrevistas',
        ref: 'customer-interviews',
        title: 'Entrevistas a usuarios',
        description:
          'Cómo reconstruir una decisión reciente sin empujar a la persona hacia tu propia explicación.',
        intro:
          '«¿Te serviría recibir el precio en reales?» es fácil de contestar por cortesía. Una pregunta más fértil es «La última vez que comparaste precios de ambos lados de la frontera, ¿qué tenías abierto en el teléfono?».',
        sections: [
          {
            heading: 'Antes de preguntar',
            paragraphs: [
              'Una entrevista de descubrimiento busca entender cómo alguien resolvió algo. En una prueba de usabilidad, en cambio, observás qué hace frente a una interfaz. Si mostrás tu conversor al comienzo de la charla, es probable que el resto del relato gire alrededor de las monedas.',
              'Explicar para qué es la charla y pedir permiso para tomar notas deja espacio para que la persona decida qué compartir. Puede describir una conversación sin mostrar mensajes privados.',
            ],
          },
          {
            heading: 'Una repregunta por vez',
            paragraphs: [
              'Imaginá esta respuesta. «Mandé las dos opciones al grupo y esperamos». La palabra interesante es «esperamos». ¿Qué faltaba para decidir? Si faltaba una confirmación sobre el traslado, preguntar enseguida por la cotización habría tapado esa pista.',
              '«¿Y después qué pasó?» devuelve la charla a los hechos. «¿Qué otra opción tenían?» permite conocer alternativas que la persona descartó. Una pausa puede dar lugar a un detalle que la siguiente pregunta habría interrumpido.',
            ],
          },
          {
            heading: 'Cómo cerrar sin inventar una conclusión',
            paragraphs: [
              'Al final, podés resumir la secuencia y preguntar qué entendiste mal. En tus notas, «esperaron hasta que se confirmó el traslado» registra el relato. «Dar más visibilidad al traslado aceleraría la reserva» es una hipótesis pendiente de prueba.',
            ],
          },
        ],
        related: ['aprender/trabajos-y-obstaculos', 'aprender/fuentes-de-aprendizaje'],
      },
      {
        slug: 'aprender/trabajos-y-obstaculos',
        ref: 'jtbd-pain-points',
        title: 'Jobs to Be Done y puntos de dolor',
        searchAliases: ['JTBD'],
        description:
          'Qué intenta lograr alguien, qué le cuesta y por qué una alternativa sencilla puede seguir ganando.',
        intro:
          '¿Por qué alguien seguiría mandando capturas de pantalla si ya existe un enlace con toda la información? Una captura se ve en el chat, conserva el precio de ese momento y permite señalar una línea. Quizás haga mejor el trabajo que importa.',
        sections: [
          {
            heading: 'El progreso que alguien busca',
            paragraphs: [
              'Jobs to Be Done propone mirar qué cambio quiere conseguir una persona en una situación concreta. Al organizar una salida entre varias familias, el trabajo puede ser conseguir que todas acuerden una opción antes de que se agoten los lugares.',
              'Hay una dimensión funcional, comparar precios. También puede haber una emocional, quedarse tranquilo con la elección, y otra social, poder justificarla frente al grupo. Un total correcto ayuda con la primera y deja abiertas las demás.',
            ],
          },
          {
            heading: 'El obstáculo y su consecuencia',
            paragraphs: [
              'Un punto de dolor es una dificultad que aparece durante ese recorrido. Copiar importes puede ser tedioso. Perder la fecha de vigencia al copiar puede hacer que el grupo acepte un precio viejo. La gravedad depende de la consecuencia y de cuánto cuesta corregirla.',
            ],
          },
          {
            heading: 'Qué tendría que mejorar para cambiar',
            paragraphs: [
              'Para reemplazar la captura, el enlace tendría que conservar lo que la hacía útil y resolver algo que ella dejaba pendiente. Una vista previa legible con fecha y un aviso cuando cambia el precio competiría por ese trabajo. Pedirle una cuenta a cada integrante del grupo agregaría una fricción nueva.',
            ],
          },
        ],
        related: ['aprender/perfiles-de-uso', 'aprender/propuesta-de-valor'],
      },
      {
        slug: 'aprender/perfiles-de-uso',
        ref: 'personas',
        title: 'Perfiles de uso y arquetipos',
        description:
          'Cómo representar comportamientos que se repiten sin inventar biografías ni encasillar a nadie.',
        intro:
          'La misma persona puede reservar un paseo en un minuto cuando viaja sola y tardar días cuando organiza el viaje de su familia. Su edad, su profesión y su ciudad siguen siendo las mismas. Lo que cambió fue la responsabilidad de decidir.',
        sections: [
          {
            heading: 'Una distinción que cambia el diseño',
            paragraphs: [
              'Un segmento delimita a quiénes estás mirando. Un rol describe qué responsabilidad tiene alguien en la decisión. Un arquetipo resume una conducta que se repite en circunstancias parecidas. Su utilidad aparece cuando permite anticipar una necesidad de diseño.',
              'En un ejemplo hipotético, quien decide en el momento necesita ver qué hay disponible ahora. Quien coordina para otras personas necesita guardar opciones, compartirlas y volver al mismo punto. Acortar el recorrido de compra puede ayudar al primer grupo y complicar al segundo si desaparece el resumen.',
            ],
          },
          {
            heading: 'De dónde sale un perfil confiable',
            paragraphs: [
              'Sirve agrupar episodios por lo que disparó la búsqueda, la alternativa elegida y la señal que permitió decidir. Si el mismo patrón aparece en relatos independientes, se puede documentar junto con los casos que quedan afuera. Un nombre simpático o una foto de archivo no agregan evidencia.',
            ],
          },
          {
            heading: 'Cuándo descartar la categoría',
            paragraphs: [
              'Si quienes viajan a solas también guardan opciones para consultarlas después, tal vez la distinción útil sea decidir ahora o decidir más tarde. Corregir el perfil a tiempo evita construir dos experiencias distintas para personas que necesitaban la misma función.',
            ],
          },
        ],
        related: ['aprender/encontrar-usuarios', 'aprender/propuesta-de-valor'],
      },
    ],
  },
  {
    title: 'Probar una propuesta',
    articles: [
      {
        slug: 'aprender/experimentos',
        ref: 'validation-experiments',
        title: 'Experimentos de validación',
        description:
          'Cómo elegir una prueba que pueda cambiar una decisión y reconocer un resultado inconcluso.',
        intro:
          'Un botón que dice «Avisame cuando haya lugar» puede recibir muchos clics. ¿Alcanza para invertir en un sistema de avisos? El clic muestra interés en ese momento. La pregunta más cara es si la persona todavía podrá aprovechar el lugar cuando reciba el aviso.',
        sections: [
          {
            heading: 'El supuesto que sostiene la inversión',
            paragraphs: [
              'En una lista de espera hay varias dudas. ¿La gente quiere recibir mensajes? ¿Los avisos llegan a tiempo? ¿Alguien puede reorganizar su día con tan poco margen? Si la última respuesta es negativa, automatizar el envío puede tener poco efecto sobre las vacantes.',
            ],
          },
          {
            heading: 'Un ensayo manual con límites claros',
            paragraphs: [
              'Imaginá un piloto en el que se ofrecen únicamente lugares reales, en el orden de la lista y a quienes aceptaron recibir avisos. Registrar cuándo se liberó cada lugar, cuándo llegó el mensaje y si hubo confirmación permite separar la demora del envío de la disponibilidad de la persona.',
              'Una regla acordada de antemano puede orientar la inversión. Si la demora se concentra en preparar los avisos y las respuestas suelen llegar enseguida, vale explorar la automatización. Si los avisos salen rápido y el obstáculo es el viaje, conviene investigar la anticipación necesaria.',
            ],
          },
          {
            heading: 'Cuando el ensayo no responde',
            paragraphs: [
              'Si durante el piloto no se libera ningún lugar, nadie tuvo ocasión de aceptar. Anotar «no hubo oportunidades de observar la conducta» evita convertir la ausencia de datos en un rechazo de la idea.',
            ],
          },
        ],
        related: ['aprender/definir-el-problema', 'aprender/cambiar-de-rumbo'],
      },
      {
        slug: 'aprender/propuesta-de-valor',
        ref: 'unique-value-proposition',
        title: 'Propuesta de valor',
        description:
          'Qué mejora frente a la alternativa actual y por qué alguien asumiría el costo de cambiar.',
        intro:
          '«Traducimos mensajes a tres idiomas» explica una capacidad. A quien responde consultas desde una posada quizás le importe algo más preciso. ¿Puede cambiar el idioma sin correr el riesgo de mandar un precio distinto del que acaba de confirmar?',
        sections: [
          {
            heading: 'Contra qué se compara el valor',
            paragraphs: [
              'La alternativa puede ser una respuesta guardada en el teléfono. Ya está disponible, el equipo la conoce y nadie necesita aprender otra herramienta. Tiene un punto débil cuando una tarifa cambia y quedan copias viejas en varios idiomas.',
              'Una propuesta específica podría ser «Actualizá la tarifa una vez y usá ese mismo importe en cada idioma». La diferencia está en mantener un solo dato compartido. Se puede comprobar cambiando el precio y comparando las respuestas resultantes.',
            ],
          },
          {
            heading: 'El costo de adoptar la solución',
            paragraphs: [
              'Si cada consulta exige abrir otra aplicación, iniciar sesión y copiar la respuesta, la ventaja puede desaparecer. El valor depende de la frecuencia con que cambian las tarifas, del esfuerzo para mantener las copias y del costo de enviar un importe equivocado.',
            ],
          },
          {
            heading: 'Una promesa con límites',
            paragraphs: [
              'Compartir el importe evita diferencias entre versiones. Todavía puede ocurrir que el precio de origen esté vencido. Decir qué error se puede prevenir ayuda a quien evalúa la herramienta a decidir si le resuelve su dificultad principal.',
            ],
          },
        ],
        related: ['aprender/explicar-el-producto', 'aprender/oportunidad-de-mercado'],
      },
      {
        slug: 'aprender/explicar-el-producto',
        ref: 'high-level-concept',
        title: 'Cómo explicar tu producto',
        description:
          'Cuándo usar una analogía, cuándo mostrar un ejemplo y cómo detectar expectativas equivocadas.',
        intro:
          'Al escuchar «un calendario para el equipo», ¿pensás en turnos de trabajo, reuniones o fechas de entrega? Una categoría conocida ahorra explicaciones y, al mismo tiempo, trae expectativas que quizás tu producto nunca vaya a cumplir.',
        sections: [
          {
            heading: 'Un concepto que se pueda repetir',
            paragraphs: [
              'El concepto de un producto le da a otra persona una forma breve de explicarlo cuando vos no estás. «Una agenda compartida donde quienes hacen guardias pueden intercambiar turnos con aprobación» identifica la herramienta, quién la usa y la acción que la distingue.',
              'La propuesta de valor responde otra pregunta. ¿Por qué usarla? Una respuesta posible sería evitar que dos personas crean que la otra quedó a cargo. Ambas frases se complementan.',
            ],
          },
          {
            heading: 'El límite de la analogía',
            paragraphs: [
              'Comparar la herramienta con una cartelera ayuda a imaginar que todos ven el mismo horario. También podría sugerir que alcanza con publicar una nota para quedar libre. Si la aprobación es imprescindible, un ejemplo corto aclara mejor la regla.',
            ],
          },
          {
            heading: 'La prueba de la segunda persona',
            paragraphs: [
              '«Ofrezco mi turno del martes. Alguien lo acepta. Hasta que coordinación confirme el cambio, sigo a cargo». Si quien escuchó el relato se lo cuenta a un compañero y omite el último paso, ya sabés qué expectativa conviene corregir en la explicación y en la pantalla.',
            ],
          },
        ],
        related: ['aprender/propuesta-de-valor', 'aprender/entrevistas'],
      },
    ],
  },
  {
    title: 'Elegir un rumbo',
    articles: [
      {
        slug: 'aprender/oportunidad-de-mercado',
        ref: 'market-opportunity',
        title: 'Oportunidad de mercado',
        description:
          'Cómo estimar a quién podrías llegar y qué condiciones harían viable una primera propuesta.',
        intro:
          'La cantidad de personas que visita una ciudad dice poco sobre el mercado de una herramienta para responder consultas turísticas. Para entender la oportunidad, primero hay que identificar quién asumiría el costo de usarla.',
        sections: [
          {
            heading: 'Elegir la unidad de análisis',
            paragraphs: [
              'Si una posada contrata una herramienta para todo su personal, una posada representa una posible cuenta. Contar huéspedes, mensajes o turnos como compradores inflaría la estimación. Esos datos sí ayudan a entender cuánto uso tendría cada cuenta.',
            ],
          },
          {
            heading: 'Una estimación desde abajo',
            paragraphs: [
              'El mercado potencial incluye a las organizaciones con ese problema. El mercado al que podrías servir se achica al considerar los idiomas, las herramientas que ya usan y la capacidad de dar soporte. El grupo alcanzable hoy depende además de cómo llegarías a quienes deciden.',
              'Una estimación simple multiplica las cuentas que podés contactar en un período por la proporción que aceptaría probar y luego por la proporción de esas pruebas que seguiría en uso. Sin evidencia sobre esas proporciones, conviene mostrar distintos escenarios e identificar qué supuesto mueve más el resultado.',
            ],
          },
          {
            heading: 'El primer grupo al que vale la pena llegar',
            paragraphs: [
              'Las posadas que cambian tarifas con frecuencia y responden en más de un idioma podrían tener una razón concreta para probar. Si mantener las traducciones rara vez cuesta trabajo y la herramienta actual ya lo resuelve, la oportunidad se achica aunque el turismo crezca.',
            ],
          },
        ],
        related: ['aprender/propuesta-de-valor', 'aprender/cambiar-de-rumbo'],
      },
      {
        slug: 'aprender/vision-de-producto',
        ref: 'product-vision',
        title: 'Visión de producto',
        description:
          'Cómo usar una idea de futuro para elegir entre dos mejoras que parecen igual de razonables.',
        intro:
          'Una comunidad de código abierto podría dedicar su próximo fin de semana a mejorar la instalación o a organizar una demostración pública. Las dos propuestas tienen mérito. ¿Qué futuro acercaría cada una?',
        sections: [
          {
            heading: 'Una escena que oriente decisiones',
            paragraphs: [
              'Imaginá esta visión. «Alguien que recién descubre el repositorio puede entender dónde hace falta ayuda y conseguir una primera revisión, aunque sus horarios nunca coincidan con los del equipo». Se puede imaginar a la persona, el cambio y una restricción concreta.',
              'La misión puede ser ampliar la participación en software libre. La visión describe cómo se viviría ese propósito. Un objetivo más cercano podría ser reducir la espera de una primera devolución. El plan reúne las acciones que el equipo cree que van a lograrlo.',
            ],
          },
          {
            heading: 'Qué queda afuera por ahora',
            paragraphs: [
              'Si la dificultad principal es que las decisiones solo se explican en vivo, grabar una demostración y documentar los criterios de revisión puede ayudar más que otra reunión. Si la instalación falla antes de que alguien llegue al código, la prioridad cambia. La visión admite ambas decisiones y obliga a explicar la razón.',
            ],
          },
          {
            heading: 'Cuándo revisarla',
            paragraphs: [
              'La visión merece otra mirada cuando cambia a quién se quiere servir o qué significa progresar para esa persona. Una herramienta nueva, por sí sola, suele cambiar las opciones disponibles para llegar al mismo destino.',
            ],
          },
        ],
        related: ['aprender/fundamentos', 'aprender/cambiar-de-rumbo'],
      },
      {
        slug: 'aprender/cambiar-de-rumbo',
        ref: 'pivot',
        title: 'Cuándo cambiar de rumbo',
        description:
          'Cómo distinguir un ajuste de diseño de un cambio en la idea central del producto.',
        intro:
          'Imaginá que una calculadora de tarifas se usa poco, pero cada vez que alguien recibe el resumen lo reenvía al grupo. ¿Conviene simplificar la calculadora o investigar por qué el resumen viaja tanto?',
        sections: [
          {
            heading: 'Qué tendría que cambiar para hablar de un giro',
            paragraphs: [
              'Reducir la cantidad de campos conserva la apuesta inicial. El equipo sigue creyendo que la principal dificultad es hacer la cuenta. Un cambio de rumbo, o pivot, aparece cuando se revisa un supuesto central sobre el público, la necesidad o la forma de ofrecer valor.',
              'Pasar de ayudar al viajero a calcular un total a ayudar a recepción a emitir presupuestos fáciles de compartir cambia quién usa la herramienta y qué conducta indicaría que sirve. Parte del código puede seguir siendo útil.',
            ],
          },
          {
            heading: 'La explicación rival',
            paragraphs: [
              'Tal vez los grupos solo reenvíen el resumen porque el enlace original falla en el teléfono. Corregir ese error y observar si el reenvío persiste permite distinguir una necesidad estable de un rodeo provocado por el propio producto.',
            ],
          },
          {
            heading: 'Una decisión con fecha de revisión',
            paragraphs: [
              'Antes de reconstruir todo, recepción podría preparar resúmenes manuales durante un período acotado. Si vuelve a elegir ese formato sin recordatorios, hay una razón para profundizar. Si el uso desaparece apenas se arregla el enlace, el equipo puede conservar la solución actual y explicar por qué descartó el giro.',
            ],
          },
        ],
        related: ['aprender/experimentos', 'aprender/vision-de-producto'],
      },
      {
        slug: 'aprender/lecturas',
        ref: 'product-thinkers-resources',
        title: 'Lecturas para profundizar',
        description:
          'Cuatro referencias para investigar conductas, ordenar oportunidades y pensar el valor de una propuesta.',
        intro:
          '¿En qué parte de una decisión de producto te trabaste? Cada una de estas lecturas en inglés ilumina una duda distinta. Tomemos el caso de un presupuesto que alguien recibe, abre y deja sin responder.',
        sections: [
          {
            heading: '¿Cómo preguntar qué pasó?',
            paragraphs: [
              'La guía de entrevistas de GOV.UK ayuda a preparar una conversación, pedir consentimiento y hacer preguntas abiertas. Para este caso, una entrada útil sería averiguar qué pasó desde que la persona abrió el presupuesto hasta que tomó una decisión. Así quedan abiertas explicaciones como un cambio de planes o una consulta pendiente.',
            ],
            source: {
              url: 'https://www.gov.uk/service-manual/user-research/using-in-depth-interviews',
              label: 'GOV.UK · Using in-depth interviews',
            },
          },
          {
            heading: '¿Qué buscaba resolver?',
            paragraphs: [
              'El Christensen Institute explica cómo influyen las circunstancias y las dimensiones funcionales, sociales y emocionales de una elección. Tal vez el presupuesto cumplió su función al permitir que una familia descarte una opción que excedía su presupuesto. El silencio por sí solo no permite saberlo.',
            ],
            source: {
              url: 'https://www.christenseninstitute.org/theory/jobs-to-be-done/',
              label: 'Christensen Institute · Jobs to Be Done',
            },
          },
          {
            heading: '¿Qué alternativas merece explorar el equipo?',
            paragraphs: [
              'Teresa Torres describe cómo conectar un resultado deseado con oportunidades, soluciones posibles y pruebas. Si el resultado buscado es que el grupo pueda comparar opciones, aclarar qué incluye cada precio y facilitar el reenvío son caminos distintos. El árbol permite ver qué supuesto sostiene cada uno.',
            ],
            source: {
              url: 'https://www.producttalk.org/opportunity-solution-trees/',
              label: 'Teresa Torres · Opportunity Solution Trees',
            },
          },
          {
            heading: '¿Qué parte de la propuesta aporta valor?',
            paragraphs: [
              'El lienzo de Strategyzer permite poner lado a lado las tareas, dificultades y beneficios que busca una persona y lo que ofrece el producto. Si la preocupación es que el precio cambie, una fecha de vigencia visible responde a esa inquietud. Queda por comprobar si ver la fecha cambia la decisión.',
            ],
            source: {
              url: 'https://www.strategyzer.com/library/the-value-proposition-canvas',
              label: 'Strategyzer · The Value Proposition Canvas',
            },
          },
        ],
        related: ['aprender/fuentes-de-aprendizaje', 'aprender/entrevistas'],
      },
    ],
  },
];
