import type { ArticleGroup } from './product-mindset';

export const launchGroups: ArticleGroup[] = [
  {
    title: 'Definir la propuesta',
    articles: [
      {
        slug: 'lanzar/del-primer-contacto-al-uso',
        ref: 'growth-distribution',
        title: 'Del primer contacto al uso',
        description:
          'Cómo seguir el recorrido de una propuesta cuando quien la descubre, quien decide y quien la usa son personas distintas.',
        intro:
          'Imaginá que publicás una herramienta para armar presupuestos de excursiones. Quien atiende a la mañana la descubre, prepara un ejemplo y lo deja abierto en la computadora. A la tarde llega una consulta y el equipo vuelve a la planilla de siempre. ¿Dónde se cortó el recorrido?',
        sections: [
          {
            heading: 'La distribución también ocurre entre turnos',
            paragraphs: [
              'Una estrategia de salida al mercado, o go-to-market, reúne decisiones sobre a quién llegar, qué ofrecerle y cómo facilitar que empiece a usarlo. La distribución abarca también lo que pasa una vez que la propuesta llega al negocio. En este caso, alguien tiene que poder retomar el trabajo de otra persona.',
            ],
          },
          {
            heading: 'Seguí un presupuesto',
            paragraphs: [
              'El primer contacto se puede reconstruir mirando cómo llegó el enlace. Para entender el uso, seguí el presupuesto. ¿Quién eligió la tarifa? ¿Qué recibió el turno siguiente? ¿Qué dato tuvo que volver a buscar antes de contestar?',
              'Puede que el ejemplo muestre el total pero omita hasta cuándo vale. La planilla conserva esa fecha y por eso sigue siendo la referencia para responder.',
            ],
          },
          {
            heading: 'La próxima consulta',
            paragraphs: [
              'Probar un resumen con fecha y tarifa permite observar si el otro turno puede enviar un presupuesto real sin rehacer la cuenta. Cuando llegue otra consulta parecida, fijate qué herramienta abren por iniciativa propia. Esa segunda elección dice algo que la primera demostración dejó pendiente.',
            ],
          },
        ],
        related: ['lanzar/estrategia-de-mercado', 'lanzar/senales-del-lanzamiento'],
      },
      {
        slug: 'lanzar/estrategia-de-mercado',
        ref: 'go-to-market-strategy',
        title: 'Estrategia de salida al mercado',
        searchAliases: ['go-to-market', 'GTM'],
        description:
          'Cómo elegir un primer público, hacerle una oferta concreta y decidir qué oportunidades dejar para después.',
        intro:
          'Una misma agenda de turnos podría servirle a una peluquería que trabaja por chat y a un centro con varias sucursales. Si esta semana solo podés acompañar una prueba, ¿con cuál empezarías?',
        sections: [
          {
            heading: 'Una decisión que achica el mercado inicial',
            paragraphs: [
              'Supongamos que querés averiguar si un negocio logra volver a ocupar un turno cancelado a último momento. Buscá una situación reconocible. Hoy alguien recibe la baja, revisa conversaciones viejas y escribe a quienes querían venir antes. El costo de esa búsqueda se siente mientras el turno sigue vacío.',
              'En una sucursal que ya comparte lista de espera con otras sedes, la primera duda podría ser quién tiene permiso para mover un turno. Esa prueba respondería otra pregunta.',
            ],
          },
          {
            heading: 'Una oferta que se pueda aceptar',
            paragraphs: [
              '«Probemos con la próxima cancelación. Conservás tu agenda y te ayudamos a avisar a quienes pidieron adelantar su turno». El negocio sabe cuándo empezar, qué esfuerzo implica y qué puede seguir haciendo como antes. El equipo se compromete a estar disponible en ese momento.',
            ],
          },
          {
            heading: 'El costo de elegir',
            paragraphs: [
              'Con ese enfoque quedan para después la coordinación entre sedes y la venta a una organización grande. Si el negocio solo logra cubrir el turno cuando el equipo hace todas las llamadas, ya sabés qué parte de la oferta habría que revisar antes de ampliarla.',
            ],
          },
        ],
        related: ['lanzar/mensajes-por-publico', 'lanzar/canales-de-distribucion'],
      },
      {
        slug: 'lanzar/mensajes-por-publico',
        ref: 'persona-messaging',
        title: 'Posicionamiento y mensajes',
        description:
          'Cómo contar lo que cambia para cada persona sin hacer promesas incompatibles sobre el mismo producto.',
        intro:
          '«¿Me sirve para saber qué llevo mañana?» y «¿Cómo me entero si cambia el horario?» pueden ser preguntas sobre el mismo recordatorio de un taller. Una apunta a prepararse. La otra, a evitar un viaje en vano.',
        sections: [
          {
            heading: 'Con qué te comparan',
            paragraphs: [
              'El posicionamiento ubica la propuesta frente a la alternativa que la gente ya conoce. Si hoy hay que buscar el anuncio original entre mensajes, una ficha que siempre muestra la última información tiene una ventaja concreta. La comparación cambia si el grupo ya usa un calendario que se actualiza solo.',
            ],
          },
          {
            heading: 'Dos mensajes para la misma ficha',
            paragraphs: [
              'Para quien va al taller, «Antes de salir, abrí el enlace para ver el horario y qué llevar». Para quien lo organiza, «Corregí el horario una vez y el mismo enlace va a mostrar el cambio». Cada frase pone en primer plano una tarea y ambas se pueden demostrar con una sola edición.',
            ],
          },
          {
            heading: 'Lo que alguien entendió de más',
            paragraphs: [
              'Pedile a alguien que te cuente qué pasaría si el horario cambiara mientras está viajando. Si espera recibir una alerta automática, el mensaje dejó una duda importante. «Podés consultar los cambios en el enlace» aclara el alcance. Si enterarse a tiempo es indispensable, la conversación acaba de señalar un límite del producto.',
            ],
          },
        ],
        related: ['lanzar/estrategia-de-mercado', 'lanzar/experimentos-de-crecimiento'],
      },
    ],
  },
  {
    title: 'Llegar a las primeras personas',
    articles: [
      {
        slug: 'lanzar/canales-de-distribucion',
        ref: 'channel-strategy',
        title: 'Cómo elegir canales de distribución',
        description:
          'Dónde buscar a las personas que ya tienen una pregunta y cómo comparar el trabajo que exige cada canal.',
        intro:
          'Alguien busca cómo importar una planilla y encuentra un tutorial. Otra persona ve una demostración de la misma herramienta en una charla. ¿A cuál de las dos le ofrecerías abrir un archivo de ejemplo en ese momento?',
        sections: [
          {
            heading: 'Qué estaba haciendo antes de llegar',
            paragraphs: [
              'Un canal es el camino por el que alguien encuentra la propuesta. En una búsqueda concreta, la persona puede estar frente al error que quiere resolver. Un ejemplo descargable con el mismo formato le permite probar una corrección. En la charla quizás esté lejos de su computadora. Un enlace fácil de guardar le sirve cuando vuelve al trabajo.',
            ],
          },
          {
            heading: 'Un resultado en común',
            paragraphs: [
              'Si querés comparar ambos canales, elegí un resultado que tenga sentido en los dos. Por ejemplo, que la persona consiga importar su propia planilla durante la semana siguiente. Para cada grupo, anotá cuántas personas tuvieron acceso al ejemplo, cuántas lograron importar y de cuántas no tenés noticias.',
              'Quienes buscan una respuesta ya llegan con cierta urgencia. Si avanzan más, parte de la diferencia puede venir de esa necesidad previa. Conviene tenerla en cuenta antes de atribuirle todo el mérito al tutorial.',
            ],
          },
          {
            heading: 'El trabajo que queda',
            paragraphs: [
              'La charla exige preparar y repetir la demostración. El tutorial requiere actualizar el archivo cada vez que cambia el formato. El canal que podés sostener depende también de quién va a hacer ese trabajo.',
            ],
          },
        ],
        related: ['lanzar/ventas-y-distribucion', 'lanzar/experimentos-de-crecimiento'],
      },
      {
        slug: 'lanzar/ventas-y-distribucion',
        ref: 'sales-distribution',
        title: 'Modelos de venta y distribución',
        description:
          'Cómo decidir entre autoservicio, venta asistida y distribución a través de terceros según lo que haga falta para empezar.',
        intro:
          'Pensá en un sistema para organizar reservas. Una guía independiente podría probarlo con su próxima salida. Una agencia quizás necesite que varias personas compartan disponibilidad y que alguien apruebe el gasto. El botón «Empezar» abre conversaciones muy distintas.',
        sections: [
          {
            heading: 'Cuánto puede hacer una persona por su cuenta',
            paragraphs: [
              'El autoservicio funciona si la guía puede cargar una salida, ver cómo queda y recibir una reserva sin esperar ayuda. En una venta asistida, el equipo puede acompañar a la agencia a importar su calendario y ensayar qué pasa cuando dos personas intentan reservar el último lugar.',
            ],
          },
          {
            heading: 'Cuando hay un intermediario',
            paragraphs: [
              'Otra posibilidad es ofrecer el sistema a través de quien ya implementa herramientas para agencias. El acceso a clientes viene con decisiones nuevas. ¿Quién configura la cuenta? ¿A quién llama la agencia si desaparece una reserva? ¿Cómo llega ese problema a quienes pueden resolverlo?',
            ],
          },
          {
            heading: 'Quién paga y por qué',
            paragraphs: [
              'Cualquiera de estos recorridos podría incluir un abono mensual o un cargo por reserva. Para saber si el modelo se sostiene, compará lo que deja una cuenta durante el tiempo que permanece activa con el costo de conseguirla, ponerla en marcha y atenderla.',
              'Si cada alta requiere horas de ayuda para cargar la primera salida, mirá en qué se van. Una plantilla podría resolver las dudas de formato. Acordar permisos entre sucursales probablemente requiera una conversación.',
            ],
          },
        ],
        related: ['lanzar/del-primer-contacto-al-uso', 'lanzar/equipo-fundador'],
      },
      {
        slug: 'lanzar/equipo-fundador',
        ref: 'founder-led-growth',
        title: 'El equipo fundador y los primeros usuarios',
        description:
          'Qué puede aprender quien creó el producto al acompañar una prueba y cómo compartir ese conocimiento con el resto del equipo.',
        intro:
          'Durante una demostración, la persona que creó la herramienta dice «Acá podés probar sin mandar nada». Recién entonces quien está frente a la pantalla se anima a tocar «Generar». ¿Qué va a pasar cuando esa explicación falte?',
        sections: [
          {
            heading: 'El valor de estar en la conversación',
            paragraphs: [
              'Al principio, el equipo fundador puede invitar a alguien a probar el producto, escuchar una objeción y ajustar la propuesta en poco tiempo. A esta forma de impulsar el crecimiento se la conoce como founder-led growth. Su ventaja está en la distancia corta entre una conversación y una decisión.',
            ],
          },
          {
            heading: 'Anotá también la ayuda que diste',
            paragraphs: [
              'Si solo queda escrito «generó el presupuesto», se pierde el detalle más útil. Una nota más fiel diría que la persona frenó delante del botón, preguntó si el cliente recibiría algo y siguió después de la aclaración. La duda era sobre las consecuencias de probar.',
            ],
          },
          {
            heading: 'Qué puede quedar en el producto',
            paragraphs: [
              'Si el botón efectivamente crea un borrador privado, llamarlo «Crear borrador» y mostrar por separado la acción de enviar permite probar otra vez. Esta vez puede acompañar alguien del equipo que no conoce la historia y esperar a que la persona explique qué cree que va a pasar.',
              'Volver a usarlo a solas aporta otra pista. Queda por ver si el interés inicial venía de la utilidad de la herramienta, de la confianza en quien la presentó o de una combinación de ambas.',
            ],
          },
        ],
        related: ['lanzar/mensajes-por-publico', 'lanzar/senales-del-lanzamiento'],
      },
    ],
  },
  {
    title: 'Probar el lanzamiento',
    articles: [
      {
        slug: 'lanzar/plan-de-lanzamiento',
        ref: 'launch-planning',
        title: 'Plan de lanzamiento',
        description:
          'Cómo organizar una primera prueba, repartir responsabilidades y decidir cuándo ampliar el acceso o hacer una pausa.',
        intro:
          'Supongamos que tu equipo quiere habilitar cambios de fecha para una excursión. Faltan minutos para mandar la invitación y alguien pregunta «Si se corta la conexión al confirmar, ¿cómo sabemos para qué día quedó la reserva?». Esa pregunta puede cambiar el lanzamiento.',
        sections: [
          {
            heading: 'Antes de invitar',
            paragraphs: [
              'El objetivo de la prueba es que una persona pueda cambiar la fecha y verificar que conserva su lugar. El equipo empieza con reservas individuales de una sola salida y acuerda un horario en el que puede atender consultas. Las reservas grupales quedan afuera porque un cambio parcial exige reglas distintas.',
              'Antes de abrir el acceso, ensayá el corte de conexión con una reserva de prueba. Al volver, tanto la persona como quien atiende deberían poder consultar la misma fecha confirmada. Si eso falla, hay una razón concreta para postergar la invitación.',
            ],
          },
          {
            heading: 'Quién puede frenar la prueba',
            paragraphs: [
              'Quien atiende compara las consultas con las reservas registradas. Si aparecen dos fechas diferentes para la misma reserva, puede pedir una pausa inmediata. Quien habilitó la función detiene los cambios nuevos. El equipo revisa los que ya se hicieron y confirma la fecha con cada persona afectada.',
            ],
          },
          {
            heading: 'Después del primer uso',
            paragraphs: [
              'Al cerrar la prueba, revisá también los cambios que salieron bien. Si todos necesitaron una llamada para saber si habían terminado, conviene mejorar la confirmación antes de invitar a más gente.',
            ],
          },
        ],
        related: ['lanzar/equipo-fundador', 'lanzar/senales-del-lanzamiento'],
      },
      {
        slug: 'lanzar/experimentos-de-crecimiento',
        ref: 'growth-experiments',
        title: 'Experimentos de crecimiento',
        description:
          'Cómo probar un cambio en una invitación y distinguir un clic curioso de un primer resultado útil.',
        intro:
          '«Conocé nuestro editor» y «Armá un cartel con esta plantilla» llevan al mismo editor. El segundo mensaje promete un punto de partida. ¿Cómo averiguás si esa promesa ayuda a alguien a terminar su primer cartel?',
        sections: [
          {
            heading: 'Una explicación que se pueda poner a prueba',
            paragraphs: [
              'La hipótesis es que ver una tarea concreta en la invitación ayuda a imaginar qué hacer al entrar. Para probar el mensaje, ambas versiones deberían abrir la misma plantilla editable. Si una abre una página en blanco, cualquier diferencia también podría deberse a la pantalla de destino.',
            ],
          },
          {
            heading: 'Cómo hacer una comparación justa',
            paragraphs: [
              'Entre quienes aceptaron recibir la invitación, asigná una de las versiones al azar a cada persona. Usá el mismo canal y el mismo horario. Antes de enviar, definí qué vas a contar. Una posibilidad es la proporción de personas invitadas que cambian el texto y exportan el cartel dentro de las siguientes 24 horas.',
              'Contar solo a quienes entraron dejaría afuera una parte del efecto que querés entender. El mensaje también influye en quién decide abrir el enlace.',
            ],
          },
          {
            heading: 'Cuando suben los clics',
            paragraphs: [
              'Si crecen las aperturas pero la proporción de carteles exportados sigue igual, mirá dónde se interrumpe la edición. Con pocas invitaciones, un solo intento puede mover mucho el resultado. Observar ese intento puede orientar la próxima prueba sin declarar una versión ganadora.',
            ],
          },
        ],
        related: ['lanzar/aceleradores-de-crecimiento', 'lanzar/senales-del-lanzamiento'],
      },
      {
        slug: 'lanzar/senales-del-lanzamiento',
        ref: 'signals-opportunity',
        title: 'Cómo leer las primeras señales',
        description:
          'Qué te dicen una consulta, una primera acción y un uso repetido, y cómo identificar la pregunta que sigue abierta.',
        intro:
          'Un equipo publica una guía para preparar un entorno de desarrollo. Alguien guarda el enlace, otra persona pregunta si sirve en Linux y una tercera consigue ejecutar el proyecto. ¿Qué aprendió el equipo de cada una?',
        sections: [
          {
            heading: 'Qué ocurrió en cada caso',
            paragraphs: [
              'Guardar el enlace muestra que el tema captó atención. La pregunta sobre Linux agrega una condición concreta de uso. Ejecutar el proyecto demuestra que, al menos en ese entorno, alguien llegó a un primer resultado. En producto se suele llamar activación a ese momento de valor inicial.',
              'Son observaciones de personas distintas. Si las ordenás como pasos de un único recorrido, podrías terminar contando una historia que nadie vivió.',
            ],
          },
          {
            heading: '¿Tiene sentido esperar que vuelva?',
            paragraphs: [
              'Una guía de instalación podría funcionar tan bien que la persona no necesite abrirla de nuevo. Varias visitas seguidas también podrían indicar que algo falla. Si el objetivo era facilitar contribuciones, una señal posterior más útil sería que esa persona consiga probar su primer cambio en el proyecto.',
            ],
          },
          {
            heading: 'La próxima pregunta depende de la señal',
            paragraphs: [
              'Para quien preguntó por Linux, averiguá qué distribución usa y dónde se detuvo. A quien logró ejecutar el proyecto, preguntale qué quiso hacer después. Si todavía no sabe dónde aportar, la próxima mejora puede estar en la lista de tareas disponibles.',
            ],
          },
        ],
        related: ['lanzar/plan-de-lanzamiento', 'lanzar/del-primer-contacto-al-uso'],
      },
    ],
  },
  {
    title: 'Ampliar el alcance',
    articles: [
      {
        slug: 'lanzar/aceleradores-de-crecimiento',
        ref: 'growth-accelerators',
        title: 'Qué acelera el crecimiento',
        description:
          'Cómo evaluar recomendaciones, integraciones y colaboraciones a partir de la dificultad que resuelven para alguien nuevo.',
        intro:
          'Una persona arma un itinerario de tres días en Puerto Iguazú y lo comparte con su grupo. Alguien pregunta «¿Puedo usar el mismo recorrido y cambiar el último día?». En esa pregunta hay una oportunidad de distribución que empieza con algo que ya resultó útil.',
        sections: [
          {
            heading: 'Una recomendación con contexto',
            paragraphs: [
              'Quien recibe un enlace a la página de inicio tiene que imaginar el resultado y armarlo de cero. Si puede copiar las actividades de una versión compartida, empieza con un ejemplo elegido por alguien de confianza. Una vista previa de lo que se copia ayuda a dejar afuera las notas personales y los datos de las reservas.',
            ],
          },
          {
            heading: 'Elegir qué obstáculo sacar',
            paragraphs: [
              'Si la gente ya arma el recorrido pero después vuelve a cargar cada salida en su calendario, una integración puede ahorrar esa tarea. Si cuesta elegir qué lugares combinar, una colaboración con alguien que conozca la zona podría aportar recorridos comentados. Cada propuesta responde a una dificultad distinta.',
            ],
          },
          {
            heading: '¿Se repite el recorrido?',
            paragraphs: [
              'Para evaluar la copia, seguí cuántas personas que reciben un itinerario terminan adaptándolo para su viaje. Si a su vez deciden compartir una versión propia que le sirve a otro grupo, el proceso puede repetirse. Si las copias quedan intactas y olvidadas, conviene revisar qué esperaba hacer la gente con ellas.',
            ],
          },
        ],
        related: ['lanzar/efectos-de-red', 'lanzar/canales-de-distribucion'],
      },
      {
        slug: 'lanzar/efectos-de-red',
        ref: 'network-effects',
        title: 'Efectos de red',
        description:
          'Cómo detectar cuándo sumar participantes mejora la experiencia de quienes ya están y cuándo genera más ruido.',
        intro:
          'Si mañana se suma otra persona a una red de intercambio de idiomas, ¿a quién le cambia algo? Para alguien que quiere practicar portugués después del trabajo, la respuesta depende de qué idioma ofrece esa persona, qué quiere aprender y cuándo está disponible.',
        sections: [
          {
            heading: 'Qué cambia para quienes ya estaban',
            paragraphs: [
              'Hay un efecto de red positivo cuando la participación de alguien aumenta el valor que otras personas obtienen del producto. Si se suma alguien que habla portugués, quiere practicar español y está disponible a la salida del trabajo, quien llevaba días buscando ese intercambio ya tiene con quién hablar.',
              'Una invitación puede traer muchas altas al mismo tiempo. Para saber si se produjo ese efecto, mirá si quienes ya estaban consiguen conversar con más facilidad.',
            ],
          },
          {
            heading: 'Cómo arrancar con poca gente',
            paragraphs: [
              'Al principio, concentrar los encuentros en un par de idiomas y una franja horaria permite que coincidan personas compatibles. Incluso se pueden proponer las primeras parejas a mano. Esa prueba ayuda a descubrir si alcanza con compartir horario o si también importa el nivel de conversación.',
            ],
          },
          {
            heading: 'Cuando se acumulan los pedidos',
            paragraphs: [
              'Si todas las solicitudes llegan a las mismas personas, pueden tardar más en responder o dejar de participar. Compará el tiempo hasta la primera charla y los pedidos sin respuesta en cada franja horaria. Un promedio general puede ocultar que un grupo está cada vez más sobrecargado.',
            ],
          },
        ],
        related: ['lanzar/aceleradores-de-crecimiento', 'lanzar/apoyos-del-ecosistema'],
      },
      {
        slug: 'lanzar/apoyos-del-ecosistema',
        ref: 'ecosystem-strategy',
        title: 'Hackatones, fondos y aceleradoras',
        description:
          'Cómo elegir un programa según lo que te falta aprender, el tiempo que pide y lo que vas a poder sostener después.',
        intro:
          'Imaginá que estás armando una biblioteca de código abierto para leer archivos de reservas. Tenés un ejemplo que funciona y una duda pendiente. ¿Podrá otro equipo integrarla sin que estés en la llamada? Esa pregunta te da un criterio para elegir dónde buscar apoyo.',
        sections: [
          {
            heading: 'Qué te permite probar cada espacio',
            paragraphs: [
              'En una hackatón podrías observar a un equipo intentar la integración con archivos de prueba. Un fondo de apoyo, también llamado grant, podría financiar el trabajo de documentar formatos y mantener ejemplos. Una aceleradora con acceso a equipos que gestionan reservas podría facilitar conversaciones sobre adopción y soporte.',
            ],
          },
          {
            heading: 'Lo que pide a cambio',
            paragraphs: [
              'Antes de postularte, revisá las condiciones de la convocatoria. ¿Qué tenés que entregar? ¿En qué fechas? ¿Cuánto tiempo llevaría preparar informes, asistir a encuentros o mantener una integración específica? Anotá qué trabajo del producto quedaría en pausa durante ese período.',
            ],
          },
          {
            heading: 'Qué queda cuando termina',
            paragraphs: [
              'En este ejemplo, un resultado valioso sería que otro equipo pudiera importar su primer archivo siguiendo la documentación y explicar dónde se trabó. Una demostración premiada todavía deja esa duda abierta.',
              'Si ya conocés a alguien dispuesto a probar la biblioteca, quizás una tarde de trabajo en conjunto alcance para descubrir qué falta. Con esa evidencia podés decidir si vale la pena buscar apoyo para mantenerla.',
            ],
          },
        ],
        related: ['lanzar/equipo-fundador', 'lanzar/estrategia-de-mercado'],
      },
    ],
  },
];
