import type { ArticleGroup } from './product-mindset';

export const buildGroups: ArticleGroup[] = [
  {
    title: 'Elegir qué construir',
    articles: [
      {
        slug: 'construir/hipotesis-de-valor',
        ref: 'define-value',
        title: 'La hipótesis de valor',
        description:
          'Cómo conectar una mejora con un cambio que alguien pueda observar y explicar.',
        intro:
          '«Agreguemos un botón para descargar el presupuesto». Antes de decidir dónde ubicarlo, vale la pena imaginar qué pasa cinco minutos después del clic. ¿Quién abre el archivo y qué puede hacer ahora que antes le costaba?',
        sections: [
          {
            heading: 'Del pedido al resultado',
            paragraphs: [
              'Imaginá que quien organiza un viaje desde Foz do Iguaçu recibe una tarifa por persona. Para consultar al resto del grupo, hace la cuenta, copia el importe al chat y aclara la moneda. Alguien pregunta si el traslado está incluido. La conversación vuelve al principio.',
              'Una hipótesis de valor vincula una intervención con una conducta esperada y explica por qué podrían estar relacionadas. «Si el resumen conserva el total, la moneda y lo que incluye, el grupo podrá comparar opciones sin pedirle a quien organiza que reconstruya la conversación».',
            ],
          },
          {
            heading: 'Qué evidencia alcanza',
            paragraphs: [
              'Ver que alguien copia los importes respalda la existencia de trabajo manual. Falta averiguar si ese esfuerzo le pesa y si el resumen lo evita. Contar descargas deja esa duda abierta. Escuchar cómo otra persona interpreta el documento permite detectar qué información se perdió.',
            ],
          },
          {
            heading: 'Una razón para revisar la idea',
            paragraphs: [
              'Si la persona recibe el archivo y de todos modos manda una captura, conviene mirar qué recortó. Tal vez solo necesitaba reenviar dos líneas legibles desde el teléfono. El resultado buscado sigue vigente y la forma de entregarlo acaba de cambiar.',
            ],
          },
        ],
        related: ['construir/problema-y-solucion', 'construir/alcance-del-mvp'],
      },
      {
        slug: 'construir/problema-y-solucion',
        ref: 'problem-solution-fit',
        title: 'Encaje entre problema y solución',
        description:
          'Cómo comparar respuestas distintas a la misma dificultad y descubrir qué tendría que ser cierto para que funcionen.',
        intro:
          'Una persona llega al edificio correcto pero no encuentra la entrada del taller. Alguien propone incorporar un mapa interactivo. Antes de elegir tecnología, conviene ubicar el instante preciso en que dejó de servir la información disponible.',
        sections: [
          {
            heading: 'Un mapa de alternativas',
            paragraphs: [
              'El resultado deseado es que alguien que llega por primera vez pueda entrar sin esperar una respuesta. Si el recorrido hasta el edificio funciona, la oportunidad está en reconocer la puerta. Esa distinción deja lugar a soluciones muy diferentes.',
              'Una foto permite comparar la fachada con lo que se ve desde la vereda. Una referencia escrita puede servir aunque haya poca conexión. Una señal en la puerta ayuda a quien llega sin teléfono. La alternativa actual, escribirle a alguien, sigue siendo útil cuando cambia la entrada a último momento.',
            ],
          },
          {
            heading: 'El supuesto frágil de cada opción',
            paragraphs: [
              'La foto supone que la fachada se reconoce desde distintas direcciones. La referencia depende de que el punto indicado sea visible. La señal necesita que alguien pueda colocarla y retirarla. Cada opción traslada una parte del trabajo a un lugar distinto.',
            ],
          },
          {
            heading: 'Una comparación en contexto',
            paragraphs: [
              'Ver a alguien acercarse desde la esquina opuesta puede revelar que un árbol tapa la puerta de la foto. En ese caso, combinar una indicación de la esquina con una señal visible merece otra prueba. El encaje depende de las condiciones reales de llegada.',
            ],
          },
        ],
        related: ['construir/hipotesis-de-valor', 'construir/priorizar-por-valor'],
      },
      {
        slug: 'construir/alcance-del-mvp',
        ref: 'mvp-scope',
        title: 'El alcance de un MVP',
        description:
          'Qué tiene que resolver una primera versión, dónde puede intervenir una persona y qué conviene dejar afuera.',
        intro:
          'Una lista de espera que permite anotarse pero nunca avisa cuando se libera un lugar puede parecer terminada en pantalla. Para quien espera, la parte importante todavía no ocurrió.',
        sections: [
          {
            heading: 'El recorrido mínimo completo',
            paragraphs: [
              'Un producto mínimo viable permite que alguien obtenga un resultado real y que el equipo aprenda si vale la pena sostenerlo. En este ejemplo, la persona se anota, entiende que todavía no tiene lugar, recibe una confirmación si le toca y puede renunciar si cambió de planes.',
              'Con poco volumen, alguien podría enviar el aviso a mano. Para hacerlo bien necesita una fuente confiable que indique quién recibió el lugar y si ya fue avisado. La tarea manual también forma parte del alcance.',
            ],
          },
          {
            heading: 'Qué se puede recortar',
            paragraphs: [
              'Un historial con gráficos y mensajes personalizados por actividad puede esperar. Conservar el orden de llegada, evitar confirmaciones duplicadas y permitir que cada persona consulte su estado son condiciones de confianza desde el primer uso.',
            ],
          },
          {
            heading: 'Una frontera verificable',
            paragraphs: [
              'Si se libera un solo lugar y hay dos personas esperando, la primera queda confirmada y la segunda sigue en espera. Si se repite el aviso, la disponibilidad se mantiene igual. Esas dos escenas permiten evaluar el alcance con mucha más precisión que una lista de pantallas.',
            ],
          },
        ],
        related: ['construir/requisitos-y-sistemas', 'construir/iteraciones'],
      },
    ],
  },
  {
    title: 'Diseñar y entregar',
    articles: [
      {
        slug: 'construir/requisitos-y-sistemas',
        ref: 'product-blueprints',
        title: 'Requisitos y mapas de sistemas',
        description:
          'Cómo escribir un PRD breve que explique estados, permisos y límites a quienes programan y a los agentes de IA.',
        intro:
          'En un diseño aparece un botón que dice «Cancelar». ¿Cancela la inscripción de quien lo toca o el encuentro completo? Dos pantallas idénticas pueden esconder reglas de negocio muy distintas.',
        sections: [
          {
            heading: 'Qué tiene que decir el documento',
            paragraphs: [
              'Un documento de requisitos de producto, o PRD, reúne las decisiones que hacen falta para construir y evaluar un cambio. Una versión breve puede abrir con quién tiene el problema, qué resultado espera y qué queda fuera. Para una baja individual, el encuentro y las inscripciones ajenas siguen vigentes.',
            ],
          },
          {
            heading: 'Dónde cambia el estado',
            paragraphs: [
              'El mapa del sistema muestra el recorrido. La pantalla envía la solicitud. El servidor verifica la identidad y el permiso. La base registra la baja y, si corresponde, reasigna el lugar. La pantalla muestra el estado confirmado. El aviso comunica un cambio que ya ocurrió.',
              'Si falla el aviso, volver a enviarlo debería dejar intacta la asignación. Esta distinción entre cambiar un estado y comunicarlo evita que un reintento produzca una segunda baja.',
            ],
          },
          {
            heading: 'Contexto para implementar',
            paragraphs: [
              'Una tarea para una persona o un agente de IA puede incluir la regla, un caso válido, un intento sin permiso y qué verificar si la conexión se corta. Una duda abierta, como hasta cuándo se admite una baja, queda señalada como decisión pendiente. Así se evita convertir una suposición del código en política del producto.',
            ],
          },
        ],
        related: ['construir/alcance-del-mvp', 'construir/iteraciones'],
      },
      {
        slug: 'construir/iteraciones',
        ref: 'learn-fast',
        title: 'Construir, verificar e iterar',
        description:
          'Cómo dividir una entrega en cambios útiles y decidir si una versión está lista para usarse.',
        intro:
          'El equipo terminó el formulario para cambiar la fecha de una reserva. Falta actualizar la disponibilidad. Si alguien usa el formulario hoy, dos personas podrían contar con el mismo lugar. ¿Qué parte del cambio se puede entregar con confianza?',
        sections: [
          {
            heading: 'Una porción que se pueda usar',
            paragraphs: [
              'Una primera versión podría aceptar cambios solo entre fechas con lugares disponibles y para reservas individuales. Aunque cubra menos casos, completa el recorrido desde la elección hasta la confirmación. Para reservas grupales se conserva el canal de atención habitual.',
            ],
          },
          {
            heading: 'Cuándo se puede dar por terminado',
            paragraphs: [
              'El criterio de aceptación describe el comportamiento particular. Si el último lugar se ocupa mientras la persona elige, conserva su reserva original y recibe una explicación. La definición de terminado reúne controles comunes a cualquier entrega, como revisar el cambio, probarlo en el teléfono y saber cómo desactivarlo.',
              'Con un agente de programación, ese caso límite puede acompañar la tarea desde el inicio. Una revisión útil pide ver qué prueba demuestra que la reserva anterior sigue vigente si el cambio falla.',
            ],
          },
          {
            heading: 'Qué cambia en la vuelta siguiente',
            paragraphs: [
              'Si después del cambio la gente pregunta qué fecha quedó confirmada, puede faltar claridad en el comprobante. Actualizar ese texto y agregar un caso de prueba al documento de requisitos evita que el próximo rediseño vuelva a introducir la duda.',
            ],
          },
        ],
        related: ['construir/requisitos-y-sistemas', 'construir/mejoras-reutilizables'],
      },
      {
        slug: 'construir/mejoras-reutilizables',
        ref: 'compounding',
        title: 'Mejoras que se acumulan',
        description:
          'Cuándo convertir una solución puntual en una herramienta, una regla o un conocimiento que otros puedan reutilizar.',
        intro:
          'Una fecha aparece bien en la agenda y mal en el correo de confirmación. Corregir el correo resuelve el incidente de hoy. ¿Qué tendría que quedar después del arreglo para que la próxima pantalla también muestre bien la fecha?',
        sections: [
          {
            heading: 'El segundo uso revela la parte común',
            paragraphs: [
              'Al comparar ambos lugares quizá aparezca una decisión repetida. La fecha del encuentro se muestra en la zona horaria de la sede, incluso si alguien abre el correo desde otro lugar. Esa regla puede vivir en una función compartida y en una prueba que cubra un cambio de día.',
              'La agenda necesita una versión breve y el correo puede incluir el nombre completo del día. Compartir el cálculo y dejar libre la presentación conserva la parte estable sin obligar a que todas las vistas sean iguales.',
            ],
          },
          {
            heading: 'El costo de generalizar antes de tiempo',
            paragraphs: [
              'Una herramienta que intenta cubrir de antemano cualquier calendario puede necesitar tantas opciones que nadie se anime a cambiarla. Si dos usos se parecen por casualidad y tienen reglas distintas, separarlos evita que una corrección afecte al otro.',
            ],
          },
          {
            heading: 'Cómo reconocer el beneficio',
            paragraphs: [
              'Cuando llega el siguiente pedido, una buena señal es que otra persona pueda resolverlo con la regla documentada y detectar un error con la prueba existente. Si necesita preguntarle todo al autor original, todavía falta compartir parte del conocimiento.',
            ],
          },
        ],
        related: ['construir/iteraciones', 'construir/priorizar-por-valor'],
      },
      {
        slug: 'construir/producto-en-web3',
        ref: 'web3-product-mindset',
        title: 'Decisiones de producto en Web3',
        description:
          'Cómo evaluar si compartir un registro entre organizaciones justifica agregar una red o una billetera.',
        intro:
          'Imaginá que distintas comunidades quieren reconocer aportes de código entre sí. Una propuesta es emitir una credencial en una red pública. Antes de elegir la red, hay una pregunta pendiente. ¿Qué tendría que poder comprobar otra comunidad?',
        sections: [
          {
            heading: 'Quién responde por cada afirmación',
            paragraphs: [
              'Un registro puede indicar que una organización emitió un reconocimiento. La calidad del aporte sigue dependiendo de los criterios de revisión y de la confianza en quien lo evaluó. Si dos comunidades discrepan sobre qué cuenta como colaboración, compartir infraestructura deja esa diferencia intacta.',
            ],
          },
          {
            heading: 'Comparar dos recorridos',
            paragraphs: [
              'Un enlace a la revisión original puede alcanzar si todas las partes tienen acceso y confían en que seguirá disponible. Una credencial portable merece explorarse cuando varias herramientas necesitan reconocer el mismo aporte y ninguna debería depender de que la aplicación original siga funcionando.',
              'La comparación incluye cómo corregir una emisión equivocada, qué queda visible públicamente y qué alternativas tiene alguien que pierde acceso a su billetera. Una credencial portable también puede existir fuera de una cadena de bloques.',
            ],
            source: {
              url: 'https://www.w3.org/TR/vc-data-model-2.0/',
              label: 'W3C · Verifiable Credentials Data Model 2.0',
            },
          },
          {
            heading: 'Una señal de utilidad',
            paragraphs: [
              'El momento revelador llega cuando otra herramienta interpreta el reconocimiento y la persona puede usarlo sin repetir el trámite. Contar billeteras conectadas o credenciales emitidas deja sin observar esa segunda mitad del recorrido.',
            ],
          },
        ],
        related: ['construir/requisitos-y-sistemas', 'construir/modelo-de-negocio'],
      },
    ],
  },
  {
    title: 'Decidir prioridades',
    articles: [
      {
        slug: 'construir/comunicar-prioridades',
        ref: 'prioritize-smart',
        title: 'Cómo explicar una prioridad',
        description:
          'Qué historia permite entender por qué una mejora merece atención ahora y cuál tendrá que esperar.',
        intro:
          'El equipo tiene tiempo para resolver una sola cosa. Puede agregar filtros a la agenda o aclarar si una inscripción quedó confirmada. Decir que la segunda tarea tiene prioridad alta comunica el orden, pero deja afuera la razón.',
        sections: [
          {
            heading: 'La escena que explica el costo',
            paragraphs: [
              'Imaginá que una persona en lista de espera lee «Inscripción recibida» y empieza a organizar el viaje. Si interpreta ese mensaje como un lugar asegurado, el costo de la confusión aparece lejos de la pantalla. Mostrar el estado exacto puede evitarle un traslado innecesario.',
              'Una escena ayuda a entender el mecanismo. Para estimar su frecuencia hace falta otra evidencia, como revisar consultas sobre el estado de inscripción y observar cómo se interpreta el mensaje. Presentar el ejemplo como una posibilidad mantiene clara esa diferencia.',
            ],
          },
          {
            heading: 'El costo de postergar la otra opción',
            paragraphs: [
              'Sin filtros, encontrar una actividad específica puede requerir más tiempo. Reconocer esa pérdida permite discutir si la confusión sobre los lugares justifica la demora. También le da a quien propuso los filtros una forma de aportar evidencia nueva.',
            ],
          },
          {
            heading: 'Qué haría cambiar el orden',
            paragraphs: [
              'Si las personas distinguen bien los estados y el problema aparece al buscar una actividad, la prioridad se revisa. Una explicación convincente incluye esa condición. Así cualquiera puede cuestionar la decisión con datos relevantes.',
            ],
          },
        ],
        related: ['construir/priorizar-por-valor', 'construir/hoja-de-ruta'],
      },
      {
        slug: 'construir/priorizar-por-valor',
        ref: 'prioritization',
        title: 'Priorizar por valor y esfuerzo',
        description:
          'Cómo comparar impacto, costo, incertidumbre y dependencias cuando dos mejoras compiten por el mismo tiempo.',
        intro:
          'Una plantilla bilingüe se puede preparar en una tarde. Integrar las tarifas con un sistema de reservas podría llevar varias semanas. Si ambas opciones buscan reducir errores al responder, ¿cómo decidir cuál conviene explorar primero?',
        sections: [
          {
            heading: 'Comparar con la misma unidad',
            paragraphs: [
              'Una forma de estimar el beneficio es mirar cuánto tiempo de corrección se evitaría en una semana. En un ejemplo hipotético, diez correcciones de seis minutos consumen una hora. Si una plantilla evitara la mitad, recuperaría treinta minutos por semana antes de contar su mantenimiento.',
              'Ese cálculo deja afuera el costo de enviar un precio equivocado. Un error poco frecuente que obliga a renegociar una reserva merece una evaluación aparte. Sumar todo en un único puntaje puede ocultar esa diferencia.',
            ],
          },
          {
            heading: 'La incertidumbre también pesa',
            paragraphs: [
              'Si la mayoría de los errores ocurre al copiar cifras, traducir mejor el texto tendrá poco efecto. Revisar una muestra de correcciones permite distinguir errores de idioma, de transcripción y de origen. Esa investigación breve puede cambiar la prioridad de ambas opciones.',
            ],
          },
          {
            heading: 'El trabajo que habilita otro trabajo',
            paragraphs: [
              'La integración depende de una fuente de tarifas confiable. Si cada turno actualiza su propia planilla, acordar cuál manda puede ser la primera inversión útil. Ese acuerdo mejora el proceso manual y reduce el riesgo de automatizarlo después.',
            ],
          },
        ],
        related: ['construir/comunicar-prioridades', 'construir/modelo-de-negocio'],
      },
      {
        slug: 'construir/modelo-de-negocio',
        ref: 'business-model-thinking',
        title: 'El modelo de negocio',
        description:
          'Quién obtiene el beneficio, quién paga y qué trabajo hace falta para sostener el producto en el tiempo.',
        intro:
          'Una herramienta que organiza turnos puede ahorrar tiempo a quien atiende el mostrador y reducir la espera de quien llega. Ninguno de los dos necesariamente decide si se renueva el servicio. Ahí empieza la pregunta por el modelo de negocio.',
        sections: [
          {
            heading: 'Quién recibe valor y quién lo financia',
            paragraphs: [
              'Para el personal, importa cuántas interrupciones evita la herramienta. Para quien administra, puede importar cuántos turnos quedan vacíos y cuánto cuesta coordinar los cambios. Una demostración que convence al equipo de atención todavía deja abierta la pregunta que define la renovación.',
            ],
          },
          {
            heading: 'La unidad de cobro cambia los incentivos',
            paragraphs: [
              'Cobrar por sede permite anticipar el gasto de cada mes. Cobrar por reserva acompaña la actividad, pero puede hacer que alguien evite cargar turnos pequeños. Si la información queda repartida entre la herramienta y una libreta, el propio precio debilita el valor del calendario compartido.',
            ],
          },
          {
            heading: 'El costo que sigue después del alta',
            paragraphs: [
              'Cada nueva sede puede requerir importar datos, capacitar a alguien y atender consultas. Separar ese esfuerzo inicial del soporte recurrente permite entender si incorporar otra sede libera recursos o exige más horas de las disponibles. En un proyecto gratuito, esa misma cuenta se puede hacer con tiempo de colaboración.',
            ],
          },
        ],
        related: ['construir/hipotesis-de-valor', 'construir/iniciativas-estrategicas'],
      },
    ],
  },
  {
    title: 'Planificar el trabajo',
    articles: [
      {
        slug: 'construir/hoja-de-ruta',
        ref: 'product-roadmap',
        title: 'Hoja de ruta de producto',
        searchAliases: ['roadmap'],
        description:
          'Cómo ordenar resultados, hipótesis y fechas sin convertir cada idea en una promesa de entrega.',
        intro:
          '«Publicar un tutorial, agregar un buscador y grabar un video» enumera tres tareas. Si el equipo solo llega a terminar una, la lista da pocas pistas para elegir. Una hoja de ruta útil conserva la razón por la que esas tareas aparecieron juntas.',
        sections: [
          {
            heading: 'Una dirección que se pueda observar',
            paragraphs: [
              'Pensemos en una biblioteca de programación. El objetivo es que alguien que llega por primera vez pueda ejecutar un ejemplo sin ayuda. Una señal de avance sería que más personas lleguen desde la página inicial hasta ver el resultado esperado en su entorno. Las visitas al tutorial cuentan apenas una parte del recorrido.',
            ],
          },
          {
            heading: 'Ahora, después y más adelante',
            paragraphs: [
              'Ahora se puede publicar un ejemplo mínimo con la salida esperada. Después, si la gente logra ejecutarlo pero se traba al adaptarlo, conviene documentar variantes. Un buscador queda como posibilidad para más adelante, cuando haya ejemplos suficientes y evidencia de que cuesta encontrarlos.',
              'La secuencia explica qué aprendizaje habilita cada paso. Si el primer ejemplo falla por una dependencia incompatible, arreglarla toma prioridad sobre grabar el video.',
            ],
          },
          {
            heading: 'Qué significa una fecha',
            paragraphs: [
              'Una fecha puede marcar una entrega acordada, una estimación o el día de revisar evidencia. Escribir «El viernes revisamos dónde se detuvieron las primeras instalaciones» permite coordinar el trabajo sin dar por decidido qué se va a construir después.',
            ],
          },
        ],
        related: ['construir/iniciativas-estrategicas', 'construir/iteraciones'],
      },
      {
        slug: 'construir/iniciativas-estrategicas',
        ref: 'strategic-roadmap',
        title: 'Iniciativas estratégicas',
        description:
          'Cómo coordinar varias líneas de trabajo que dependen unas de otras y comparten un resultado.',
        intro:
          'Abrir una comunidad técnica a personas que hablan portugués puede parecer una tarea de traducción. Imaginá que la página de bienvenida ya está traducida. ¿Qué pasa cuando alguien hace su primera pregunta y nadie sabe quién puede responderle?',
        sections: [
          {
            heading: 'Un resultado compartido',
            paragraphs: [
              'Una iniciativa estratégica agrupa decisiones y cambios que buscan un mismo resultado durante cierto tiempo. Acá podría ser que una persona pueda descubrir una propuesta, entender cómo participar y recibir una primera respuesta en portugués. La traducción es una de las piezas.',
            ],
          },
          {
            heading: 'Las dependencias deciden el orden',
            paragraphs: [
              'Traducir la invitación depende de tener información actualizada. Responder consultas requiere acordar quién puede atenderlas y qué hacer cuando falta alguien. Ampliar la difusión antes de contar con esa capacidad puede aumentar la espera justo para el grupo al que se quiere incluir.',
              'Una primera experiencia acotada permite observar todo el recorrido en un idioma. Cada parte tiene una persona responsable y el equipo revisa en conjunto dónde se pierde la continuidad.',
            ],
          },
          {
            heading: 'Cuándo deja de ser una iniciativa',
            paragraphs: [
              'Si el recorrido funciona de forma sostenida, actualizar textos y organizar turnos pasan a ser tareas habituales. Si las consultas quedan sin respuesta, sumar páginas traducidas difícilmente cambie el resultado. La revisión permite decidir qué sostener, qué corregir y qué expansión puede esperar.',
            ],
          },
        ],
        related: ['construir/hoja-de-ruta', 'construir/comunicar-prioridades'],
      },
    ],
  },
];
