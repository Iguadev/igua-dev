<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/wordmark-reverse.svg" />
    <img src="public/brand/wordmark.svg" alt="IGUA.DEV" width="280" />
  </picture>
</h1>

<p align="center"><strong>El futuro también se construye desde acá.</strong></p>

<p align="center">
  Comunidad independiente de tecnología de Puerto Iguazú, Misiones, Argentina.
</p>

<p align="center">
  <a href="https://www.iguazu.dev/">Español</a> ·
  <a href="https://www.iguazu.dev/pt">Português</a> ·
  <a href="https://www.iguazu.dev/en">English</a>
</p>

IGUA.DEV conecta a personas que desarrollan, diseñan, estudian, emprenden o quieren aprender sobre tecnología en la Triple Frontera. La membresía es gratuita.

[Recorridos](#recorridos) · [Arranque local](#arranque-local) · [Cómo contribuir](#cómo-contribuir) · [Documentación](#documentación)

## Recorridos

### Sitio público

Encontrá eventos, programas, proyectos de la comunidad y una biblioteca de recursos.

La guía [Mentalidad de producto](src/features/resources/product-mindset.ts) está en `/recursos/mentalidad-de-producto`. Podés leer los artículos en cualquier orden, sin iniciar sesión. Cada pilar tiene su índice y enlaces directos a sus artículos. Los contenidos están en [Aprender](src/features/resources/aprender.ts), [Construir](src/features/resources/construir.ts), [Lanzar](src/features/resources/lanzar.ts), [Medir](src/features/resources/medir.ts) y [Liderar](src/features/resources/liderar.ts).

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/media/sitio-publico-estatico.webp" />
  <img src="docs/media/sitio-publico.webp" alt="Recorrido por el sitio público de IGUA.DEV, desde el inicio hasta las páginas de eventos y recursos" width="960" height="540" />
</picture>

[Ver el recorrido del sitio público a tamaño completo](docs/media/sitio-publico.webp)

### Mi espacio

El área para miembros reúne el perfil, los cursos, las inscripciones a eventos y los proyectos. La grabación usa una cuenta de demostración en un entorno local.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/media/mi-espacio-estatico.webp" />
  <img src="docs/media/mi-espacio.webp" alt="Recorrido por Mi espacio, con el resumen del campus y la navegación por cursos, eventos y proyectos" width="960" height="540" />
</picture>

[Ver el recorrido de Mi Espacio a tamaño completo](docs/media/mi-espacio.webp)

## Qué incluye

| Área           | Qué podés hacer                                                                                                             |
| -------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Sitio público  | Explorar la comunidad, el calendario, los programas, los proyectos publicados, la biblioteca y las alianzas.                |
| Mi espacio     | Completar tu perfil, elegir su visibilidad, consultar cursos e inscripciones, y administrar tus proyectos y colaboraciones. |
| Organización   | Administrar eventos y sedes, exportar inscripciones, moderar proyectos y gestionar integrantes.                             |
| Descubrimiento | Consultar páginas localizadas con sitemap, metadatos, `hreflang`, datos estructurados e imágenes sociales.                  |

Los programas de software, IA, tecnologías emergentes y emprendimiento se muestran en preparación hasta que haya actividades confirmadas. Las vistas vacías reflejan los datos disponibles.

## Arranque local

Necesitás **Node.js 22.12 o superior** y **npm**. Ejecutá estos comandos en la raíz del repositorio.

```sh
npm ci
npm run dev
```

Abrí [localhost:3000](http://localhost:3000). Sin variables de entorno, vas a tener un sitio público de solo lectura. Las rutas de miembros y administración redirigen al ingreso.

Para trabajar en Mi espacio, copiá [`.env.example`](.env.example) a `.env.local` y configurá un Supabase local descartable. La guía explica cómo levantarlo, qué variables usar y cuándo hace falta un entorno de prueba de Pollar. [Desarrollo local](docs/DEVELOPMENT.md)

Para probar el comportamiento de producción en tu equipo, compilá y serví el build.

```sh
npm run build
npm start
```

El build usa webpack y descarga la fuente Permanent Marker desde Google Fonts.

### Verificación

| Comando                                                         | Qué verifica                                                                                                       |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `npm run typecheck`                                             | Tipos de TypeScript.                                                                                               |
| `npm test`                                                      | Validaciones, lógica de dominio y políticas de PostgreSQL con PGlite.                                              |
| `npm run build`                                                 | Compilación de producción con webpack.                                                                             |
| `npm run test:concurrency`                                      | Concurrencia de inscripciones con PostgreSQL nativo en el puerto local 55439.                                      |
| `npm run test:e2e`                                              | Recorridos públicos y redirecciones del preview con Playwright. Ejecutá `npx playwright install chromium` una vez. |
| `node scripts/check-i18n.mjs` y `node scripts/check-launch.mjs` | Contratos de idiomas y rutas HTTP contra el preview local en ejecución.                                            |

Los recorridos autenticados requieren la configuración y los datos de un entorno de prueba. [Desarrollo local](docs/DEVELOPMENT.md)

## Arquitectura

La app usa **Next.js 16 App Router**, **React 19**, **TypeScript** y **Tailwind CSS 4**. Supabase provee PostgreSQL, Auth y Storage. Pollar participa del ingreso cuando está configurado. El envío de correo con Resend y la observabilidad con Sentry son integraciones opcionales.

| Ubicación                            | Responsabilidad                                                         |
| ------------------------------------ | ----------------------------------------------------------------------- |
| [`src/app/`](src/app/)               | Rutas públicas y privadas, incluido [`/dashboard`](src/app/dashboard/). |
| [`src/features/`](src/features/)     | Mutaciones, autorización y lógica de dominio.                           |
| [`src/components/`](src/components/) | Componentes de interfaz.                                                |
| [`src/lib/`](src/lib/)               | Datos, traducciones, SEO y configuración.                               |
| [`supabase/`](supabase/)             | Migraciones, políticas de acceso y datos iniciales.                     |
| [`tests/`](tests/)                   | Pruebas de aplicación, base y navegación.                               |

Cada Server Action verifica identidad y permisos. Las políticas de acceso por fila de PostgreSQL (RLS) aplican un segundo control. Las inscripciones bloquean la fila del evento antes de ajustar cupos y promueven la lista de espera en orden de llegada. [Arquitectura](docs/ARCHITECTURE.md)

El español argentino es el idioma fuente. Portugués e inglés usan `/pt` y `/en`. El contenido de la comunidad conserva su idioma original. [Idiomas y SEO](docs/SEO-GEO.md)

## Cómo contribuir

Podés reportar un problema, proponer una mejora o abrir un PR. La guía detalla el flujo de trabajo, las verificaciones por tipo de cambio y las convenciones para interfaz, traducciones y datos.

> **Declaración obligatoria de IA.** En cada PR, indicá si usaste Codex u otra herramienta de IA, en qué partes intervino y qué verificaste personalmente. Si trabajaste sin asistencia de IA, indicá «Sin IA».

[Leé la guía de contribución](CONTRIBUTING.md).

## Documentación

| Guía                                       | Contenido                                                  |
| ------------------------------------------ | ---------------------------------------------------------- |
| [Contribuir](CONTRIBUTING.md)              | Ramas, commits, PR, pruebas y declaración de IA.           |
| [Desarrollo local](docs/DEVELOPMENT.md)    | Preview, Supabase local y verificaciones.                  |
| [Mi espacio](docs/CAMPUS.md)               | Rutas privadas, fuentes de datos y pruebas de navegación.  |
| [Arquitectura](docs/ARCHITECTURE.md)       | Sesiones, permisos, cupos y correo.                        |
| [Sistema de diseño](docs/DESIGN-SYSTEM.md) | Componentes, fundamentos visuales y galería local.         |
| [Idiomas y SEO](docs/SEO-GEO.md)           | Traducciones, rutas localizadas, indexación y `/llms.txt`. |
| [Despliegue](docs/DEPLOYMENT.md)           | Variables, proveedores y verificaciones de producción.     |
| [Convenciones para agentes](AGENTS.md)     | Reglas de implementación y verificación del repo.          |
| [Plan del proyecto](docs/PLAN.md)          | Alcance original e investigación regional.                 |

La biblioteca se mantiene en [`src/features/resources/catalog.ts`](src/features/resources/catalog.ts). Al editar un recurso, verificá su destino y actualizá la fecha de revisión.
