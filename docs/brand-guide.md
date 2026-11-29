# IGUA.DEV — Guía de marca

Extraída de https://www.iguazu.dev y del sistema visual del sitio. Lo que no está publicado acá no forma parte de la marca.

## Identidad

- **Nombre:** Igua.dev
- **Escritura:** siempre con el punto, en mayúsculas. En títulos de página el patrón es `… | Igua.dev`.
- **Qué es:** comunidad independiente y abierta de tecnología, con base en Puerto Iguazú, Misiones, Argentina. No es una empresa, una universidad ni un organismo público.
- **Tagline:** El futuro también se construye desde acá.
- **Descriptor:** Código, comunidad y oportunidades.
- **Línea de pie:** Built in Iguazú. Connected to the world.
- **Origen canónico:** https://www.iguazu.dev
- **Idiomas públicos:** español rioplatense (voseo) por defecto, portugués en `/pt`, inglés en `/en`.

Traducciones publicadas del tagline:

| Idioma | Línea |
| --- | --- |
| es-AR | El futuro también se construye desde acá. |
| pt-BR | O futuro também se constrói daqui. |
| en | The future is being built here, too. |

## Promesa y valores

La promesa visible es que el talento de Puerto Iguazú no tiene que irse a una capital tecnológica para aprender, crear y conectar. La ciudad está en una frontera entre Argentina, Brasil y Paraguay; esa cercanía es parte del relato. Participar no exige vivir en Iguazú, tener experiencia previa ni usar una herramienta determinada. La membresía es gratuita.

Valores publicados en `/about`:

1. **Puertas abiertas.** Empezar de cero también es empezar.
2. **Aprender haciendo.** Preguntar, probar, equivocarse y volver a intentar.
3. **Compartir para crecer.** El conocimiento vale más cuando circula.
4. **Respeto por las personas.** La diversidad de experiencias nos hace mejores.

Pilares de la home:

| Pilar | Texto |
| --- | --- |
| Aprender | De tu primer “hola mundo” a tu próximo desafío. Siempre hay algo por descubrir. |
| Construir | Menos ideas en un cajón. Más proyectos en el mundo. Probamos, creamos e iteramos. |
| Conectar | Encontrá a quienes comparten tus ganas de hacer. Las conexiones abren caminos. |
| Compartir | Lo que sabés puede ser el comienzo de alguien más. El conocimiento crece cuando circula. |

Cierre recurrente: «No necesitás saberlo todo. Con tener ganas de empezar, alcanza.» Nota junto al llamado: «Gratis. Abierta. Hecha entre todos.»

## Voz

- Español argentino, con voseo (`explorá`, `sumate`, `encontrá`, `volvés`).
- Oraciones cortas. Afirmaciones antes que eslóganes genéricos.
- Primera persona del plural cuando habla la comunidad (`nacemos`, `queremos`, `nos une`).
- Segunda persona del singular cuando invita (`tu curiosidad`, `tu próximo proyecto`).
- Tono directo, cálido y concreto. Habla de hacer, no de “disrumpir” ni de métricas que no existen.
- Marcador manuscrito solo en una palabra clave del titular (`futuro`, `construye`, `comunidad`, `llegar lejos`). El resto del titular va en la sans.
- Estado honesto cuando algo todavía no está: «Comunidad en construcción», «Estamos preparando los primeros encuentros», «Publicaremos los perfiles de quienes organizan cuando estén confirmados».
- No inventar personas, eventos, aliados, testimonios, estadísticas, mails ni perfiles que el sitio no publique.
- Un enlace a una herramienta o una colaboración no es un respaldo oficial.

## Logo

Archivos en `public/brand/`.

| Uso | Archivo |
| --- | --- |
| Símbolo a color | `Símbolo/Color.svg`, `symbol.svg` |
| Símbolo monocromo | `Símbolo/Mono.svg` |
| Símbolo en claro, para fondo oscuro | `Símbolo/Reverse.svg`, `symbol-reverse.svg` |
| Isologo horizontal a color | `Logo horizontal/Color.svg` |
| Isologo horizontal monocromo | `Logo horizontal/Mono.svg` |
| Isologo horizontal en claro | `Logo horizontal/Reverse.svg` |
| Wordmark a color | `wordmark.svg` |
| Wordmark en claro | `wordmark-reverse.svg` |

El símbolo es una marca abstracta en tres masas: una forma oscura a la izquierda, un trazo verde a la derecha y un cuadrado chico. En la versión a color el verde es `#69D381` y el resto `#103D2A`. En la versión reverse todo el símbolo es blanco, para usarlo sobre el fondo `#0b1016` del sitio (header y pie).

El wordmark a color usa `#103D2A`. En el sitio público, header y pie usan las versiones reverse (claras) sobre fondo oscuro. El favicon es `/brand/symbol.svg`.

El isologo horizontal junta símbolo y wordmark en un solo archivo. No separar las piezas ni reescribir «IGUA.DEV» con otra tipografía al lado del símbolo.

## Color

El sitio es oscuro (`color-scheme: dark`).

| Token | Hex | Uso |
| --- | --- | --- |
| `--background` / `--ink` | `#0b1016` | Fondo de página |
| `--foreground` | `#f4f7f8` | Texto principal |
| `--muted` | `#a7b2bf` | Párrafos y etiquetas |
| `--primary` / `--focus` | `#69d381` | Acento, links al hover, selección, foco |
| `--primary-hover` | `#8be19d` | Hover del verde |
| `--surface` | `#151d25` | Superficies |
| `--card` | `#111920` | Tarjetas |
| `--border` | `#34414b` | Bordes |
| `--disabled` | `#64717b` | Deshabilitado |
| `--destructive` | `#ff9a9a` | Error |
| `--earth` | `#d9603b` | Bloque de origen y acento de programa “blue” |
| `--earth-ink` | `#230e07` | Tinta sobre tierra |
| `--ochre` | `#e9b44c` | Acento de programa “purple” |
| `--sand` | `#f1e4cc` | Acento de programa “orange” |
| Verde de símbolo | `#69D381` | Trazo claro del logo a color |
| Verde profundo | `#103D2A` | Masa del símbolo y wordmark a color |

Selección de texto: fondo `#69d381`, texto `#0b1016`.

Acentos de programa (el nombre de la clase no coincide con el color):

| Programa | Clase | Color real |
| --- | --- | --- |
| Software Engineering & Open Source | default | `#69d381` |
| AI & Automation | `accent-purple` | `#e9b44c` |
| Blockchain & Emerging Technology | `accent-blue` | `#d9603b` |
| Builders & Entrepreneurship | `accent-orange` | `#f1e4cc` |

## Tipografía

| Rol | Familia | Notas |
| --- | --- | --- |
| Texto y títulos | Geist Sans | Peso de títulos: 500. Cuerpo con `line-height: 1.7` y color muted. |
| Etiquetas, eyebrows, mono | Geist Mono | Labels a 12px. |
| Una palabra marcada | Permanent Marker, 400 | Solo la palabra subrayada o destacada de un titular. |

Botones: 15px, peso 600, alto mínimo 48px, radio 10px, tracking `-0.01em`. Tarjetas de programa: radio 16px. Contenedor: máximo 1280px, padding horizontal 52px.

## Movimiento

- Hover de links de texto: el ícono se desplaza 2px arriba y a la derecha.
- Botones: al activar, escala `0.97`. Un subrayado dibujado aparece en el hover.
- Easing de salida: `cubic-bezier(0.23, 1, 0.32, 1)`.
- El sitio respeta reduced motion en los componentes que animan.

## Lo que no se publica

No hay teléfono, email de contacto, `sameAs` institucional más allá de los perfiles sociales del pie, fecha de fundación, cantidad de miembros ni testimonios. Los perfiles de quienes organizan se publican solo cuando estén confirmados y autoricen compartirlos. Los canales de conversación se anuncian cuando existan. Hasta entonces, la puerta de entrada es la cuenta en el sitio.
