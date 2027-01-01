import type { ArticleGroup } from './product-mindset';

export const leadGroups: ArticleGroup[] = [
  {
    title: 'Tomar decisiones en equipo',
    articles: [
      {
        slug: 'liderar/principios-de-decision',
        ref: 'principles',
        title: 'Principios para decidir',
        description:
          'Cómo convertir una preferencia del equipo en un criterio que sirva cuando dos alternativas tienen sentido.',
        intro:
          'Imaginá que mantenés una herramienta para importar reservas. Cambiar el nombre de una columna haría más clara la planilla nueva. También podría dejar afuera los archivos que varias personas ya tienen preparados. ¿Qué pesa más esta vez?',
        sections: [
          {
            heading: 'Una frase que cambia la elección',
            paragraphs: [
              '«Queremos que sea fácil de usar» permite defender las dos opciones. Un principio más útil para este caso sería «Cuando cambiamos un formato, cuidamos el trabajo que la gente ya hizo». Ahora el equipo tiene una razón para aceptar ambos nombres durante la transición, aunque mantenerlos implique más pruebas.',
            ],
          },
          {
            heading: 'Hasta dónde llega el criterio',
            paragraphs: [
              '¿Qué pasa si la columna anterior decía «precio» y la nueva dice «precio por persona»? El archivo viejo podría contener el total de todo el grupo. Interpretarlo automáticamente como un valor individual cambiaría el presupuesto.',
              'En ese caso, conservar el trabajo previo puede significar importar las demás columnas y pedir que alguien aclare qué representa el importe antes de continuar.',
            ],
          },
          {
            heading: 'Lo que queda para la próxima vez',
            paragraphs: [
              'Dejá los dos archivos de ejemplo junto a la decisión. Quien proponga otro cambio va a poder distinguir un cambio de nombre de un cambio de significado. El principio orienta la elección y los ejemplos muestran cuándo conviene frenar y preguntar.',
            ],
          },
        ],
        related: ['liderar/decidir-en-equipo', 'liderar/estrategia-de-financiamiento'],
      },
      {
        slug: 'liderar/decidir-en-equipo',
        ref: 'team',
        title: 'Quién decide y quién responde',
        description:
          'Cómo distribuir responsabilidades, dar autoridad para actuar y dejar un relevo claro cuando cambia el equipo.',
        intro:
          'Faltan dos horas para un taller y hay que cambiar de sala. Una persona tiene acceso a la página, otra conoce la capacidad del lugar y una tercera puede avisar a quienes se anotaron. ¿Quién se asegura de que todos lleguen a la puerta correcta?',
        sections: [
          {
            heading: 'La responsabilidad necesita autoridad',
            paragraphs: [
              'Supongamos que quien coordina el encuentro se hace cargo del cambio. Puede elegir entre salas ya habilitadas si se mantienen los lugares y las condiciones de acceso. Si la única alternativa deja gente afuera, necesita consultar con quienes organizan antes de anunciarla. Ese límite le permite actuar sin pedir permiso para cada paso.',
            ],
          },
          {
            heading: 'Qué recibe la siguiente persona',
            paragraphs: [
              'Un relevo útil podría decir «Sala nueva confirmada. Página actualizada. Falta avisar a las personas inscriptas y dejar una señal en la puerta anterior. Cuando termines, avisame si algún mensaje rebotó». Queda claro qué se hizo, qué falta y a quién volver con una dificultad.',
              'Si una herramienta de IA prepara el aviso, quien lo envía sigue a cargo de cotejar sala, horario y destinatarios con la información confirmada.',
            ],
          },
          {
            heading: 'Qué pasa cuando alguien detecta un error',
            paragraphs: [
              'Si alguien ve que el cartel indica otra sala, necesita poder frenar el envío y decirlo enseguida. Después del encuentro, revisen qué dato faltó en el relevo y quién va a incorporarlo al próximo cambio. Así, señalar un problema también mejora la coordinación.',
            ],
          },
        ],
        related: ['liderar/principios-de-decision', 'liderar/comunicar-decisiones'],
      },
      {
        slug: 'liderar/comunicar-decisiones',
        ref: 'product-narrative',
        title: 'Cómo comunicar una decisión',
        description:
          'Qué conviene dejar por escrito para que una novedad conserve su sentido cuando pasa de una reunión a una página pública.',
        intro:
          'En una reunión se acuerda «Podemos probar reservas grupales con una salida». En el chat queda «Ya tenemos reservas grupales». Cuando la frase llega a la página, alguien intenta reservar para su familia y descubre que su fecha quedó afuera. ¿Dónde se perdió la condición?',
        sections: [
          {
            heading: 'Una referencia común',
            paragraphs: [
              'Una nota breve puede guardar la decisión, su alcance y la duda que la originó. En este ejemplo, el equipo quiere averiguar si una sola persona puede completar los datos de su grupo sin ayuda. La prueba abarca únicamente la salida que figura habilitada en el calendario. El resto conserva la reserva individual.',
            ],
          },
          {
            heading: 'Dos versiones que se pueden comprobar',
            paragraphs: [
              'Quien atiende consultas necesita saber cómo reconocer la salida habilitada y qué ofrecer para otra fecha. A quien viaja le alcanza con ver «Podés reservar para todo el grupo en las fechas marcadas» junto al calendario. Las dos versiones deberían dar la misma respuesta si alguien elige una fecha sin marca.',
            ],
          },
          {
            heading: 'El día que termina la prueba',
            paragraphs: [
              'Antes de publicar, acordá quién actualizará la nota, la página y las respuestas guardadas si la prueba se amplía o termina. Anotar dónde se usó la decisión ahorra tener que buscar después cada promesa que quedó dando vueltas.',
            ],
          },
        ],
        related: ['liderar/entender-a-la-audiencia', 'liderar/narrativa-de-producto'],
      },
    ],
  },
  {
    title: 'Contar la historia del producto',
    articles: [
      {
        slug: 'liderar/entender-a-la-audiencia',
        ref: 'audience',
        title: 'Quién necesita saber qué',
        description:
          'Cómo identificar a quienes usan, aprueban o sostienen una propuesta y elegir qué evidencia le sirve a cada parte.',
        intro:
          'Querés probar un sistema de turnos en un espacio compartido. Quienes reservan lo encuentran cómodo. Sin embargo, la prueba sigue pendiente porque nadie sabe quién resolvería dos pedidos para la misma sala. ¿A quién faltó escuchar?',
        sections: [
          {
            heading: 'Quién vive con la decisión',
            paragraphs: [
              'Una parte interesada, también llamada stakeholder, es alguien que puede influir en una decisión o verse afectado por ella. Quien abre el espacio a la mañana quizás nunca use el formulario. Si dos grupos llegan con una confirmación para la misma hora, esa persona recibe el problema.',
            ],
          },
          {
            heading: 'La evidencia que le sirve a cada parte',
            paragraphs: [
              'A quien reserva le ayuda ver dónde consultar el turno confirmado. Quien abre la sala necesita poder verificar cuál es la reserva vigente. Quien autoriza la prueba probablemente quiera saber cuántas consultas extra puede atender el equipo y en qué momento conviene detenerla.',
              'Una demostración con dos pedidos simultáneos permite observar qué ve cada parte. Si la pantalla de recepción muestra información vieja, el equipo acaba de descubrir una dependencia que faltaba en la conversación.',
            ],
          },
          {
            heading: 'Dejá espacio para corregir el mapa',
            paragraphs: [
              '«Si mañana esto falla, ¿a quién van a ir a buscar?» suele revelar a quien absorbe el trabajo imprevisto. Incluir a esa persona a tiempo puede cambiar tanto el mensaje como el diseño de la prueba.',
            ],
          },
        ],
        related: ['liderar/comunicar-decisiones', 'liderar/tipos-de-pitch'],
      },
      {
        slug: 'liderar/narrativa-de-producto',
        ref: 'craft-product-narrative',
        title: 'La narrativa de producto',
        description:
          'Cómo explicar por qué vale la pena cambiar una práctica conocida y qué parte de la propuesta todavía necesita una prueba.',
        intro:
          '«Generamos presupuestos en varios idiomas». Es fácil imaginar la función. Cuesta un poco más imaginar por qué alguien que ya responde consultas en español y portugués cambiaría su forma de trabajar.',
        sections: [
          {
            heading: 'El momento en que la alternativa se queda corta',
            paragraphs: [
              'Pensá en una consulta por un paseo en Puerto Iguazú. Quien responde conoce las tarifas y aclara en el chat qué incluye el traslado. La persona que organiza el viaje reenvía solo la captura del precio. Al resto del grupo le llega un número suelto y la pregunta vuelve a empezar.',
            ],
          },
          {
            heading: 'El cambio que propone el producto',
            paragraphs: [
              'Una narrativa de producto conecta esa dificultad con una explicación y una apuesta. Acá la información se pierde cuando cambia de manos. Si el total, la moneda y el traslado viajan juntos en una ficha que se puede reenviar, el grupo podría comparar opciones sin reconstruir el chat.',
              'Esa explicación orienta una decisión de diseño. Si hay poco espacio en la pantalla, conservar el total junto a la moneda tiene prioridad sobre mostrar una foto más grande.',
            ],
          },
          {
            heading: 'Hasta dónde llega la promesa',
            paragraphs: [
              'Mostrar la ficha permite comprobar qué datos contiene. Para afirmar que evita preguntas repetidas, todavía habría que ver qué entiende alguien que la recibe sin haber participado de la conversación. Esa diferencia marca dónde termina la descripción del producto y empieza la hipótesis.',
            ],
          },
        ],
        related: ['liderar/estructura-de-una-historia', 'liderar/demo-de-producto'],
      },
      {
        slug: 'liderar/estructura-de-una-historia',
        ref: 'storytelling',
        title: 'Cómo ordenar una historia',
        searchAliases: ['storytelling'],
        description:
          'Cómo elegir por dónde empezar un relato y conservar las pistas que explican por qué el equipo cambió de opinión.',
        intro:
          '«El lunes publicamos el formulario. El martes miramos el tablero. El miércoles revisamos el código». Ya conocés el orden de los hechos. ¿Podrías decir qué estaba en juego?',
        sections: [
          {
            heading: 'Empezá donde aparece la duda',
            paragraphs: [
              'Probá otra entrada para el mismo caso hipotético. «Estábamos por buscar una sala más grande. El tablero mostraba el doble de confirmaciones, pero la lista de asistentes casi no había cambiado». Ahora quien escucha entiende por qué importaba revisar el dato antes de reservar otro espacio.',
            ],
          },
          {
            heading: 'Mostrá el momento que cambió la decisión',
            paragraphs: [
              'En ese punto había dos explicaciones razonables. Tal vez la lista tardaba en actualizarse. Tal vez el tablero contaba algo más que inscripciones. Una prueba permitió distinguirlas. Al recargar la pantalla de confirmación subía el contador y seguía habiendo una sola inscripción guardada.',
              'Contar la alternativa descartada ayuda a entender por qué se hizo esa prueba. También deja claro que el equipo tuvo que averiguar la respuesta.',
            ],
          },
          {
            heading: 'Elegí el cierre según la conversación',
            paragraphs: [
              'Para decidir sobre la sala, cerrá con la cantidad de inscripciones verificadas y la capacidad disponible. Para compartir el aprendizaje con otro equipo, terminá con la prueba que detectó el error. La historia cambia de foco y conserva los mismos hechos.',
            ],
          },
        ],
        related: ['liderar/escribir-un-caso', 'liderar/disenar-diapositivas'],
      },
      {
        slug: 'liderar/escribir-un-caso',
        ref: 'long-form-storytelling',
        title: 'Cómo escribir un caso de producto',
        description:
          'Qué conservar de una investigación para contar el recorrido completo y permitir que otra persona revise las conclusiones.',
        intro:
          'Seis meses después de cambiar una guía de instalación, alguien pregunta «¿Por qué sacamos el paso automático?». El historial de cambios dice qué se borró. La explicación quedó repartida entre una conversación, una captura y un intento fallido.',
        sections: [
          {
            heading: 'Una pregunta que sostenga el relato',
            paragraphs: [
              'Un caso extenso puede seguir una sola pregunta. ¿Por qué una instalación más corta terminó generando más consultas? En este ejemplo, el paso automático elegía una carpeta sin mostrarla. La instalación terminaba bien, pero después la persona no sabía dónde abrir el proyecto.',
            ],
          },
          {
            heading: 'Qué mostrar junto a cada afirmación',
            paragraphs: [
              'Una captura sin datos personales permite ver qué decía la pantalla final. Las notas de una prueba pueden mostrar dónde buscó la carpeta alguien que recién empezaba. Para hablar de frecuencia, también necesitás el período observado y la cantidad de instalaciones que dieron origen a las consultas.',
              'Guardá la fecha y la versión de cada fuente. Si cambió la guía entre dos pruebas, esa diferencia forma parte del caso.',
            ],
          },
          {
            heading: 'Dejá una puerta abierta a otra solución',
            paragraphs: [
              'El equipo podría haber recuperado la elección manual para que la carpeta quedara visible. Contar que también consideró mostrar la ubicación al final ayuda a quien retome el problema. Si hoy la herramienta permite abrir la carpeta directamente, quizás valga la pena revisar aquella alternativa.',
            ],
          },
        ],
        related: ['liderar/narrativa-de-producto', 'liderar/pedir-financiamiento'],
      },
    ],
  },
  {
    title: 'Presentar una propuesta',
    articles: [
      {
        slug: 'liderar/demo-de-producto',
        ref: 'product-demo',
        title: 'Cómo preparar una demo de producto',
        description:
          'Cómo elegir una escena que muestre el resultado, aclarar qué está simulado y responder si algo falla en vivo.',
        intro:
          '«Se acaba de liberar un lugar. ¿Quién se entera y qué pasa con el resto de la lista?» Si abrís una demo con esa pregunta, quienes miran ya saben qué buscar cuando empiece a moverse la pantalla.',
        sections: [
          {
            heading: 'Prepará el punto de partida',
            paragraphs: [
              'En un entorno de prueba, mostrá un taller completo y dos inscripciones en espera. Marcá cuál llegó primero. Antes de cancelar una inscripción confirmada, dejá que se vea el estado inicial. Así, quien mira puede anticipar el resultado y comparar su expectativa con lo que ocurra.',
            ],
          },
          {
            heading: 'Mostrá las dos caras del cambio',
            paragraphs: [
              'Al cancelar, abrí la lista actualizada. La primera persona quedó confirmada y la segunda sigue esperando. Pasá a la vista de quien recibió el lugar para mostrar dónde puede verificarlo. Una frase como «Ahora puede organizar el viaje porque ya tiene su lugar» explica por qué importa ese cambio.',
              'Si el correo que mostrás es una maqueta, avisalo antes de abrirlo. La asignación puede funcionar aunque el envío siga en desarrollo.',
            ],
          },
          {
            heading: 'Si la conexión se corta',
            paragraphs: [
              'Podés seguir con una grabación identificada como tal. Contá hasta qué paso llegó la prueba en vivo y qué queda por verificar. La demo muestra cómo se comporta el sistema en esa escena. Para saber si la gente entiende el aviso, hace falta verla interpretarlo.',
            ],
          },
        ],
        related: ['liderar/presentar-en-video', 'liderar/entender-a-la-audiencia'],
      },
      {
        slug: 'liderar/tipos-de-pitch',
        ref: 'pitch-types',
        title: 'Qué tipo de pitch preparar',
        description:
          'Cómo adaptar una propuesta a una conversación corta, un mensaje que se reenvía o una convocatoria con preguntas fijas.',
        intro:
          'Imaginá que buscás un equipo dispuesto a probar una herramienta de traducción para menús. Tenés un minuto para hablar con quien atiende un restaurante. Después te pide algo para enviarle a quien decide. ¿Qué parte de tu explicación se pierde cuando vos ya no estás?',
        sections: [
          {
            heading: 'Una conversación breve',
            paragraphs: [
              'Un pitch es una presentación breve que busca una decisión concreta. En este caso, querés acordar una prueba. Podrías abrir con «Cuando cambia el plato del día, ¿cómo actualizan el menú en portugués?». Si la respuesta muestra una dificultad, enseñá un ejemplo y preguntá si les interesa probar con un plato antes de publicarlo.',
            ],
          },
          {
            heading: 'Un mensaje que pueda viajar solo',
            paragraphs: [
              'Quien reciba el mensaje necesita saber qué tiene que aportar el restaurante, quién revisa la traducción y qué pasa con el resultado. «Ustedes eligen un plato y nos pasan la descripción. Les devolvemos un borrador para revisar. Solo ustedes deciden si lo publican». Agregá cómo coordinar la prueba y cuánto tiempo estimás que lleva.',
            ],
          },
          {
            heading: 'Cuando el formato viene dado',
            paragraphs: [
              'En una convocatoria, respondé primero la pregunta de cada campo. Si te piden evidencia de uso, separá las pruebas realizadas de las invitaciones pendientes. Una propuesta que se entiende bien en persona también necesita poder evaluarse sin una explicación adicional.',
            ],
          },
        ],
        related: ['liderar/disenar-diapositivas', 'liderar/pedir-financiamiento'],
      },
      {
        slug: 'liderar/disenar-diapositivas',
        ref: 'deck-best-practices',
        title: 'Cómo ordenar las diapositivas',
        searchAliases: ['pitch deck'],
        description:
          'Cómo elegir títulos, gráficos y detalles para que se pueda seguir un argumento en una sala o desde un teléfono.',
        intro:
          'Una diapositiva dice «Resultados» y muestra un 75 % enorme. Abajo, en letra chica, se lee «Tres de cuatro personas». Si alguien reenvía una foto donde se corta el pie, ¿qué impresión se lleva quien la recibe?',
        sections: [
          {
            heading: 'Lo primero que se lee',
            paragraphs: [
              'En esta prueba hipotética, el equipo quería saber si se entendía el total de un presupuesto. Un título como «Tres de cuatro personas identificaron el total sin ayuda» reúne el resultado, la tarea y el tamaño del grupo. El dato que limita la interpretación queda a la vista incluso en una captura.',
            ],
          },
          {
            heading: 'La imagen que ayuda a razonar',
            paragraphs: [
              'Si querés explicar por qué dudó la cuarta persona, mostrale al público el fragmento donde aparecen juntos el precio individual y el total. Señalá con una etiqueta qué importe eligió. Si querés comparar varias versiones, una tabla con los aciertos y el tamaño de cada grupo permite revisar la comparación.',
            ],
          },
          {
            heading: 'Del proyector al teléfono',
            paragraphs: [
              'En vivo podés explicar cómo se hizo la prueba. En el archivo que circula después, incluí esa explicación junto al resultado. Abrilo desde un teléfono y comprobá si se entienden los rótulos sin ampliar y si la diferencia entre los importes sigue clara al quitar el color.',
            ],
          },
        ],
        related: ['liderar/presentar-en-video', 'liderar/estructura-de-una-historia'],
      },
      {
        slug: 'liderar/presentar-en-video',
        ref: 'pitch-video',
        title: 'Cómo presentar una idea en video',
        description:
          'Cómo escribir un guion breve, mostrar el cambio en pantalla y hacer que la propuesta se entienda con y sin sonido.',
        intro:
          'Volvé a escuchar una grabación de pantalla sin mirar la imagen. «Entramos acá, tocamos esto y listo». ¿Podrías explicar qué acaba de cambiar? En un video, la persona que mira no puede interrumpirte para preguntar a qué te referís.',
        sections: [
          {
            heading: 'Un guion que se pueda decir en voz alta',
            paragraphs: [
              'Supongamos que querés invitar a probar una agenda de turnos. Una apertura posible sería «Se liberó el turno de las cuatro. Hay alguien esperando un horario más temprano y todavía estamos a tiempo de avisarle». En pocas palabras aparece la situación y se entiende por qué importa actuar ahora.',
            ],
          },
          {
            heading: 'Lo que dice la voz y lo que muestra la pantalla',
            paragraphs: [
              'Mientras se ve la agenda, podés decir «El sistema encuentra a la primera persona que pidió adelantar su turno y prepara un aviso. Antes de enviarlo podemos revisar el horario». Acercá la vista al borrador y dejá tiempo para leerlo. Si el video termina ahí, queda claro que el envío todavía requiere una acción.',
            ],
          },
          {
            heading: 'Dos repasos antes de compartir',
            paragraphs: [
              'Sin sonido, revisá que los subtítulos transmitan el relato y los sonidos importantes sin tapar la acción. Con la pantalla apagada, escuchá si se entiende el resultado y cómo sumarse a la prueba. Una transcripción que incluya los cambios visibles permite consultar la propuesta después sin volver a reproducir el video.',
            ],
            source: {
              url: 'https://www.w3.org/WAI/media/av/',
              label: 'W3C · Making Audio and Video Media Accessible',
            },
          },
        ],
        related: ['liderar/demo-de-producto', 'liderar/tipos-de-pitch'],
      },
    ],
  },
  {
    title: 'Financiar la próxima etapa',
    articles: [
      {
        slug: 'liderar/estrategia-de-financiamiento',
        ref: 'funding-leverage',
        title: 'Cómo elegir una fuente de financiamiento',
        description:
          'Cómo identificar qué recurso falta, comparar compromisos y distinguir el apoyo al proyecto de la demanda por el producto.',
        intro:
          'Un equipo quiere adaptar una herramienta de reservas para que funcione con poca conexión. Puede dedicar tiempo a programar, pero todavía no consiguió probarla en los teléfonos que se usan durante una excursión. ¿Qué cambiaría si mañana recibiera dinero?',
        sections: [
          {
            heading: 'Qué hace falta para avanzar',
            paragraphs: [
              'La primera duda es si una reserva queda registrada una sola vez cuando vuelve la señal. Para investigarla, el equipo podría pedir teléfonos prestados y simular una desconexión con datos de prueba. Para observar una jornada de uso necesitaría además coordinar con quienes trabajan en el lugar y cubrir el traslado.',
            ],
          },
          {
            heading: 'Qué compromete cada alternativa',
            paragraphs: [
              'Usar recursos propios consume tiempo que el equipo podría dedicar a otro trabajo. Una prueba paga con una agencia puede incluir soporte para sus dispositivos. Un fondo para proyectos abiertos podría pedir que se publiquen los resultados. Si una opción incluye un préstamo, también hay que contemplar cuándo y con qué ingresos se devolvería.',
              'Compará qué permite averiguar cada alternativa, cuándo estarían disponibles los recursos y qué obligaciones siguen vigentes si la prueba sale mal.',
            ],
          },
          {
            heading: 'Qué demuestra el apoyo recibido',
            paragraphs: [
              'Que un fondo cubra el traslado muestra interés en la investigación. Para decir que las agencias pagarían por la herramienta hace falta otra evidencia. Una conversación sobre renovar el servicio después del piloto puede mostrar qué parte del resultado valoran y bajo qué condiciones seguirían usándolo.',
            ],
          },
        ],
        related: ['liderar/pedir-financiamiento', 'liderar/principios-de-decision'],
      },
      {
        slug: 'liderar/pedir-financiamiento',
        ref: 'fundraising-narrative',
        title: 'Cómo presentar un pedido de fondos',
        searchAliases: ['fundraising'],
        description:
          'Cómo explicar por qué el apoyo hace falta ahora, en qué se usaría y qué decisión permitiría tomar después.',
        intro:
          '«Buscamos apoyo para crecer». Antes de aceptar esa propuesta, ¿podrías explicar qué va a poder hacer el equipo con los recursos y cómo te vas a enterar de lo que pasó?',
        sections: [
          {
            heading: 'Por qué ahora',
            paragraphs: [
              'Imaginá que una biblioteca de código abierto ya permite importar archivos de reservas en español. Una muestra en portugués reveló que el lector interpreta mal algunos encabezados. El equipo quiere saber si puede incorporar el segundo formato sin romper el primero. Ya tiene un caso que reproduce el problema y necesita tiempo para probar la solución.',
            ],
          },
          {
            heading: 'Un pedido que se pueda evaluar',
            paragraphs: [
              'Un ejemplo de pedido sería «Buscamos financiar veinte horas de trabajo durante el próximo mes. Estimamos doce para adaptar el lector, cinco para probar ambos formatos y tres para documentar los casos que todavía requieren intervención manual». Con la tarifa acordada por hora, quien evalúa puede reconstruir el monto y discutir el alcance.',
              'Si el apoyo disponible es técnico, el pedido puede cambiar. Alguien que conozca el segundo formato podría revisar los ejemplos y detectar ambigüedades antes de programar.',
            ],
          },
          {
            heading: 'Qué se va a poder comprobar',
            paragraphs: [
              'Al terminar el mes, el equipo podría compartir archivos de ejemplo sin datos personales, resultados de las pruebas y limitaciones conocidas. Si al importar se confunden el total y el precio individual, la siguiente decisión será cómo pedir una aclaración antes de habilitar el formato. El pedido deja previsto cómo informar incluso ese resultado.',
            ],
          },
        ],
        related: ['liderar/estrategia-de-financiamiento', 'liderar/decidir-en-equipo'],
      },
    ],
  },
];
