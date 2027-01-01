import type { ArticleGroup } from './product-mindset';

export const measureGroups: ArticleGroup[] = [
  {
    title: 'Seguir el progreso del producto',
    articles: [
      {
        slug: 'medir/operaciones-y-metricas',
        ref: 'operations-metrics',
        title: 'Operaciones y métricas',
        description:
          'Cómo medir una tarea de punta a punta cuando empieza en una pantalla y termina en manos de otra persona.',
        intro:
          'Imaginá que pedís cambiar el punto de encuentro de una excursión. El sistema te contesta enseguida «Recibimos tu pedido». A la hora de salir todavía no sabés dónde esperar. ¿Cuánto tardaron en responderte?',
        sections: [
          {
            heading: 'Cuándo empieza y cuándo termina',
            paragraphs: [
              'Quien mantiene el sistema puede medir los segundos hasta el acuse de recibo. Quien coordina el paseo necesita saber si llegaste a enterarte del lugar acordado a tiempo. Los dos relojes arrancan juntos y se detienen en momentos distintos.',
              'Para seguir el segundo recorrido, distinguí cuándo entró la consulta, cuándo se decidió el lugar y cuándo se comunicó la respuesta. Si solo tenés constancia del envío, queda abierta la pregunta de si el mensaje llegó a destino.',
            ],
          },
          {
            heading: 'Los casos que desaparecen del promedio',
            paragraphs: [
              'Si calculás el tiempo promedio solo entre pedidos resueltos, el que sigue esperando desde ayer queda afuera. El promedio podría mejorar justo el día en que el equipo dejó pendientes los casos más difíciles.',
            ],
          },
          {
            heading: 'Qué mirar antes de cada salida',
            paragraphs: [
              'Para decidir a quién llamar primero, a quien coordina le sirve una lista de pedidos abiertos ordenada por hora de salida. Al final del día puede revisar cuántos quedaron sin respuesta a tiempo y en qué paso se demoraron. La misma información permite atender una urgencia y después entender por qué ocurrió.',
            ],
          },
        ],
        related: ['medir/objetivos-y-resultados-clave', 'medir/revisar-decisiones'],
      },
      {
        slug: 'medir/objetivos-y-resultados-clave',
        ref: 'goal-setting',
        title: 'Objetivos y resultados clave',
        searchAliases: ['OKR', 'OKRs'],
        description:
          'Cómo partir de una observación, fijar una meta verificable y reconocer qué queda fuera de la medición.',
        intro:
          '«Publicamos una guía para contribuir al repositorio». Si alguien te pregunta cómo cambió la experiencia de quienes recién llegan, ¿qué podrías mostrarle además del enlace?',
        sections: [
          {
            heading: 'Qué cambio querés ver',
            paragraphs: [
              'En el enfoque de objetivos y resultados clave, conocido como OKR, el objetivo expresa una dirección. Por ejemplo, que una persona nueva pueda preparar su primer aporte con autonomía. Un resultado clave indica qué cambio observable permitiría evaluar ese avance. Escribir la guía es una de varias maneras de intentarlo.',
            ],
          },
          {
            heading: 'El punto de partida',
            paragraphs: [
              'Supongamos que, en una prueba, cuatro de diez personas que empezaron la instalación lograron ejecutar las pruebas del proyecto sin ayuda durante la primera hora. Esa es la línea de base. Si el equipo solo registrara a quienes terminaron la instalación, perdería de vista a quienes más se trabaron.',
              'Una meta posible para el próximo mes sería que siete de las próximas diez personas lo logren en condiciones parecidas. Con un grupo tan chico, cada caso pesa mucho. Conviene conservar las notas sobre qué pasó en cada intento.',
            ],
          },
          {
            heading: 'El límite de la meta',
            paragraphs: [
              'Alguien podría ejecutar las pruebas copiando un comando y seguir sin saber cómo verificar su propio cambio. Mirar si después puede interpretar un error ayuda a decidir si la guía acercó al equipo al objetivo original.',
            ],
          },
        ],
        related: ['medir/arbol-de-metricas', 'medir/revisar-decisiones'],
      },
      {
        slug: 'medir/arbol-de-metricas',
        ref: 'product-metrics',
        title: 'El árbol de métricas de producto',
        description:
          'Cómo desarmar un resultado en pasos medibles y encontrar una dificultad que el total puede ocultar.',
        intro:
          'Imaginá que, durante dos semanas seguidas, se cubren doce vacantes por semana en los talleres. ¿Funcionó igual de bien la lista de espera? Para contestar hace falta saber cuántos lugares se liberaron y qué pasó con cada uno.',
        sections: [
          {
            heading: 'Una unidad que se conserva',
            paragraphs: [
              'Un árbol de métricas muestra cómo se relaciona un resultado con los factores que lo componen. En este ejemplo hipotético, seguí cada vacante desde que se libera hasta el inicio del taller. Una vacante puede generar varios avisos. Contala una sola vez en cada paso.',
            ],
          },
          {
            heading: 'Dos caminos al mismo total',
            paragraphs: [
              'La primera semana se liberan 20 lugares. Para 15 se envía al menos un aviso y 12 de esos lugares terminan ocupados por personas en espera. Al multiplicar los tres factores obtenés 20 × 75 % × 80 % = 12. La primera proporción mide la cobertura de los avisos y la segunda, la ocupación entre las vacantes anunciadas.',
              'La segunda semana se liberan 30 lugares. Se avisa por 15 y vuelven a ocuparse 12. Ahora la cuenta es 30 × 50 % × 80 % = 12. La cobertura cayó de 75 % a 50 % mientras el total quedó igual.',
            ],
          },
          {
            heading: 'Dónde investigar',
            paragraphs: [
              'Fijate primero en las vacantes sin aviso. Quizás se liberaron minutos antes del comienzo o ya no quedaba nadie esperando. El árbol ubica la diferencia. Para elegir entre adelantar un recordatorio y corregir el envío necesitás reconstruir esos casos.',
            ],
          },
        ],
        related: ['medir/activacion-y-retencion', 'medir/operaciones-y-metricas'],
      },
      {
        slug: 'medir/activacion-y-retencion',
        ref: 'activation-retention',
        title: 'Activación, retención y cohortes',
        description:
          'Cómo elegir qué cuenta como primer uso, cuándo esperar una vuelta y con qué grupo comparar el resultado.',
        intro:
          'Un local de comidas publica el menú de la semana todos los lunes. Si entra a la herramienta el lunes y recién vuelve siete días después, ¿la abandonó durante seis días o la usó justo cuando le hacía falta?',
        sections: [
          {
            heading: 'Qué cuenta como activación',
            paragraphs: [
              'La activación es el primer momento en que alguien obtiene el valor que buscaba. Si el local quiere compartir el menú por chat, una señal razonable es que publique su primer menú y comparta el enlace. Guardar un borrador todavía deja pendiente la parte de compartir.',
            ],
          },
          {
            heading: 'Cinco de ocho o cinco de diez',
            paragraphs: [
              'Imaginá una cohorte de diez locales que crearon su cuenta el mismo lunes. Una cohorte reúne a quienes comparten un punto de partida. Durante esa semana, ocho publican y comparten su primer menú. La activación alcanza el 80 %.',
              'La semana siguiente, cinco de esos ocho vuelven a publicar y compartir. La retención semanal entre los locales activados es de 5 sobre 8, o 62,5 %. Si querés saber qué parte del grupo original completó la tarea en ambas semanas, son 5 sobre 10, o 50 %. El denominador cambia con la pregunta.',
            ],
          },
          {
            heading: 'Cuándo comparar dos grupos',
            paragraphs: [
              'Si otra cohorte empezó este lunes, todavía le falta una semana completa para mostrar si vuelve. Esperá a que ambos grupos hayan tenido la misma oportunidad de repetir la tarea. Y si un local actualiza el menú una vez al mes, medí su regreso con ese ritmo.',
            ],
            source: {
              url: 'https://amplitude.com/docs/analytics/charts/retention-analysis/retention-analysis-calculation',
              label: 'Amplitude · How the Retention Analysis chart calculates retention',
            },
          },
        ],
        related: ['medir/arbol-de-metricas', 'medir/senales-de-traccion'],
      },
      {
        slug: 'medir/revisar-decisiones',
        ref: 'measurement-reviews',
        title: 'Cuándo revisar una decisión',
        description:
          'Cómo elegir la frecuencia de revisión, separar un cambio de uso de un error de registro y dejar claro quién decide.',
        intro:
          'Imaginá que el día que estrenás un formulario de inscripción el tablero muestra el doble de confirmaciones que ayer. Al abrir la lista, ves casi la misma cantidad de personas. ¿Abrís más lugares para el próximo encuentro?',
        sections: [
          {
            heading: 'Una diferencia que merece atención hoy',
            paragraphs: [
              'La primera observación es que dos registros dejaron de coincidir. Una explicación posible es que el formulario envíe una señal cada vez que alguien recarga la pantalla de éxito. Otra es que la lista tarde en actualizarse. Cada explicación pide una comprobación distinta.',
              'Quien mantiene la medición puede hacer una inscripción de prueba, recargar la página y comparar la cantidad de señales con la de inscripciones guardadas. Si una sola inscripción genera varias señales, ya sabe cómo reproducir el error.',
            ],
          },
          {
            heading: 'Cada decisión tiene su momento',
            paragraphs: [
              'Una falla de registro se investiga apenas aparece porque puede seguir alterando los datos. Para decidir el cupo del próximo encuentro, a quien organiza le conviene esperar al cierre, revisar la asistencia y mirar cuánta gente quedó en espera en encuentros comparables.',
            ],
          },
          {
            heading: 'Una nota para la próxima revisión',
            paragraphs: [
              'Si se confirma el error, dejá anotado desde cuándo afecta al tablero, qué fuente se usará mientras tanto y quién verificará la corrección. Una condición concreta para volver a usar la métrica es que recargar la pantalla deje intacto el total y una inscripción nueva lo aumente en uno.',
            ],
          },
        ],
        related: ['medir/operaciones-y-metricas', 'medir/salud-del-negocio'],
      },
    ],
  },
  {
    title: 'Evaluar la salud del negocio',
    articles: [
      {
        slug: 'medir/salud-del-negocio',
        ref: 'funding-traction',
        title: 'Tracción, ingresos y salud del negocio',
        description:
          'Qué mirar cuando crece el uso de un producto pero todavía cuesta explicar cómo se sostiene el servicio.',
        intro:
          'Supongamos que varias posadas empiezan a usar un calendario de reservas y una de ellas paga por migrar sus datos. El equipo celebra su primera venta. ¿Qué parte de ese trabajo volvería a generar ingresos el mes que viene?',
        sections: [
          {
            heading: 'Quién incorporó el producto a su rutina',
            paragraphs: [
              'Para entender la tracción, mirá qué pasa después de la instalación. ¿Qué posadas siguen cargando reservas nuevas y consultan el calendario al responder a un huésped? Una que importó todo su historial el primer día puede acumular mucha actividad y volver enseguida a su cuaderno.',
            ],
          },
          {
            heading: 'Por qué entró el dinero',
            paragraphs: [
              'El pago por migrar datos muestra que una posada encontró valor en resolver la mudanza. Para estimar ingresos recurrentes, habría que averiguar si también contrataría el calendario una vez terminada la migración. Separar esos conceptos desde la primera venta evita contar el mismo trabajo como si se repitiera todos los meses.',
            ],
          },
          {
            heading: 'Cuánto trabajo hay detrás',
            paragraphs: [
              'Imaginá que la posada que más usa el calendario necesita ayuda cada noche para conciliar los cambios. Al revisar esa cuenta, poné juntas la frecuencia de uso, la razón de cada pago y las horas de asistencia. Así podés decidir si conviene ofrecer una migración por separado, probar un abono o resolver primero las diferencias que generan esas consultas.',
            ],
          },
        ],
        related: ['medir/senales-de-traccion', 'medir/costos-y-sostenibilidad'],
      },
      {
        slug: 'medir/senales-de-traccion',
        ref: 'traction-signals',
        title: 'Señales de tracción',
        description:
          'Cómo evaluar qué demuestra una prueba piloto, qué papel tuvo el acompañamiento y qué falta observar antes de hablar de adopción.',
        intro:
          '«Ya nos usan varios equipos». Imaginá que esa frase aparece después de una jornada de programación. Durante la jornada, quienes crearon una biblioteca de código ayudaron a cada equipo a integrarla. ¿Qué parte de la frase podrías defender con lo que viste?',
        sections: [
          {
            heading: 'El alcance de una primera prueba',
            paragraphs: [
              'La tracción describe el avance de una propuesta entre las personas a las que busca servir. Una integración acompañada demuestra que la biblioteca funcionó para cierta tarea con ayuda disponible. Vale la pena anotar qué archivo procesó cada equipo, qué resultado obtuvo y en qué paso intervino alguien más.',
            ],
          },
          {
            heading: 'Qué pasó después de la jornada',
            paragraphs: [
              'Si la afirmación es que los equipos incorporaron la biblioteca a su trabajo, buscá rastros de una segunda decisión. Por ejemplo, que al recibir un archivo con otro formato hayan adaptado el código y vuelto a elegir la biblioteca para procesarlo. Mantenerla instalada en un proyecto archivado deja esa pregunta abierta.',
            ],
          },
          {
            heading: 'La experiencia de quienes se fueron',
            paragraphs: [
              'Una conversación con un equipo que volvió a su herramienta anterior puede revelar que necesitaba un formato sin soporte. Si otros tuvieron la misma dificultad, ya tenés una condición concreta para revisar. Conservá también los casos sin respuesta. Si solo hablaste con quienes siguieron, todavía desconocés qué pasó con el resto.',
            ],
          },
        ],
        related: ['medir/activacion-y-retencion', 'medir/ingresos-y-precios'],
      },
      {
        slug: 'medir/ingresos-y-precios',
        ref: 'modeling-early-revenue',
        title: 'Modelos de ingresos y precios',
        description:
          'Cómo distinguir quién usa, quién paga y qué unidad de cobro tiene sentido cuando la demanda cambia con la temporada.',
        intro:
          'Pensá en una herramienta que envía un recordatorio antes de cada excursión. La usa quien coordina las salidas, el mensaje le llega a quien viaja y el gasto lo aprueba la agencia. ¿A cuál de esas personas le preguntarías si el precio tiene sentido?',
        sections: [
          {
            heading: 'Una pregunta para cada parte',
            paragraphs: [
              'Quien coordina puede mostrar cuánto trabajo lleva avisar a cada grupo. Quien viaja sabe si el aviso llegó a tiempo para cambiar sus planes. La persona que aprueba el gasto puede explicar con qué alternativa compara el precio y de qué presupuesto saldría el pago.',
            ],
          },
          {
            heading: 'Qué cambia entre dos formas de cobrar',
            paragraphs: [
              'Supongamos que el servicio ofrece los mismos recordatorios por 30 unidades al mes o por 2 unidades por salida. Con 10 salidas, el cobro por uso suma 20. Con 20, suma 40. A las 15 salidas ambos cuestan lo mismo.',
              'Una agencia que trabaja todo el año puede valorar la previsibilidad del abono. Otra que concentra las salidas en vacaciones quizás prefiera pagar por uso. Para entender la diferencia, compará las dos opciones con el calendario de una temporada completa.',
            ],
          },
          {
            heading: 'Qué evidencia respalda el precio',
            paragraphs: [
              'Que alguien diga «lo pagaría» permite explorar el motivo. Si acepta una oferta concreta con precio, alcance y condiciones claros, hay un compromiso más fuerte. El pago y la renovación responden preguntas distintas. El primero muestra qué aceptó probar y la segunda, qué quiso sostener después de usarlo.',
            ],
          },
        ],
        related: ['medir/costos-y-sostenibilidad', 'medir/senales-de-traccion'],
      },
      {
        slug: 'medir/costos-y-sostenibilidad',
        ref: 'business-economics',
        title: 'Costos, margen y sostenibilidad',
        description:
          'Cómo calcular cuánto aporta cada venta a los costos fijos y reconocer qué supuestos pueden cambiar la cuenta.',
        intro:
          'Imaginá un servicio que genera e imprime credenciales para encuentros. Llega un pedido grande y alguien propone hacer un descuento. Antes de decidir, ¿cuánto queda de cada credencial después de pagar lo que cuesta producir una más?',
        sections: [
          {
            heading: 'Lo que aporta cada unidad',
            paragraphs: [
              'En un ejemplo simplificado, el precio por credencial es de 10 unidades monetarias. Entre materiales, impresión y comisiones, el costo variable suma 6 por credencial. La diferencia de 4 es el margen de contribución por unidad. De ahí todavía hay que cubrir los costos fijos del mes.',
            ],
          },
          {
            heading: 'El punto de equilibrio',
            paragraphs: [
              'Si los costos fijos mensuales son 120, vender 30 credenciales a ese precio alcanza para cubrirlos. La cuenta es 120 dividido por 4. En ese punto, los ingresos igualan a los costos incluidos en el ejemplo.',
              '¿Qué pasa si durante todo el mes se vende a 9 y el costo variable sigue en 6? Cada credencial aporta 3. Ahora hace falta vender 40 credenciales para cubrir los mismos 120. Si el descuento vale solo para un pedido, sumá por separado lo que aporta cada grupo de ventas.',
            ],
            source: {
              url: 'https://www.sba.gov/counseling/plan-your-business/break-even-point-calculator/',
              label: 'U.S. Small Business Administration · Break-even point calculator',
            },
          },
          {
            heading: 'Los supuestos que conviene revisar',
            paragraphs: [
              'Pagar horas extra para llegar a tiempo puede reducir el margen de ese pedido. Si además concentra casi todas las ventas del mes, ¿qué pasaría si el cliente no vuelve? Antes de proyectar el mes siguiente, revisá la capacidad disponible y qué pedidos tienen motivos para repetirse. Un encuentro excepcional puede cubrir los costos de hoy y dejar abierto el calendario de mañana.',
            ],
          },
        ],
        related: ['medir/ingresos-y-precios', 'medir/revisar-decisiones'],
      },
    ],
  },
];
