# Cómo contribuir a IGUA.DEV

Podés aportar al sitio de la comunidad tecnológica de Puerto Iguazú con mejoras de código, documentación, contenido, diseño o pruebas. El [README](README.md) presenta el proyecto y [AGENTS.md](AGENTS.md) reúne las convenciones técnicas del repositorio.

## Prepará tu cambio

1. Si encontraste un problema, buscá si ya se reportó. Al abrir un issue, incluí la ruta, el idioma, los pasos para reproducirlo, qué esperabas y qué pasó. Agregá el navegador y el dispositivo si influyen.
2. Creá una rama desde `main` en tu fork o en el repositorio si tenés acceso de escritura. Mantené el cambio enfocado y hacé commits chicos, con mensajes que expliquen qué cambia.
3. Abrí un pull request (PR) con el motivo del cambio, los pasos para verificarlo y el resultado de las pruebas. Vinculá el issue si existe. Si cambiaste la interfaz, adjuntá capturas o un video breve con datos de prueba.

## Probá en local

Usá Node.js 22.12 o superior y npm.

```sh
npm ci
npm run dev
```

Abrí [el sitio local](http://localhost:3000). Con el entorno sin configurar vas a ver el sitio en modo lectura, con estados vacíos reales y redirección al inicio de sesión en las rutas privadas. Para probar flujos que necesitan una base o una sesión, seguí la [guía de desarrollo local](docs/DEVELOPMENT.md) y usá un stack de Supabase local y descartable.

Guardá la configuración local en `.env.local` a partir de [.env.example](.env.example). Usá datos de prueba descartables y mantené las credenciales, los datos personales y los datos de producción fuera del repositorio, los issues y los PR. Las variables `NEXT_PUBLIC_*` son públicas. Mantené las pruebas, las migraciones y los cambios de configuración en el entorno local.

## Contenido, idiomas y datos

- Escribí el contenido público en español argentino, con voseo y acentos. Conservá el lema **El futuro también se construye desde acá.** Publicá solo información confirmada. Usá estados vacíos cuando todavía no haya información y reservá los datos ficticios para las pruebas descartables.
- Usá el texto en español como clave de traducción. Para cada texto nuevo de `t()` o `localizeMetadata`, agregá la clave a `src/lib/i18n/en.json` y `src/lib/i18n/pt.json`. Si el texto se usa en un componente cliente, agregala también a `en-ui.json` y `pt-ui.json`. Revisá la ruta en español y bajo `/en` y `/pt`. Consultá la [guía de idiomas y SEO](docs/SEO-GEO.md).
- Autenticá y autorizá cada Server Action. Obtené los roles de `member_roles` y mantené las políticas RLS como segunda barrera. Para cambios de esquema, revisá la ayuda del CLI de Supabase v3, creá la migración con `npx supabase migration new <nombre>` y aplicala en PGlite o en el stack local. Consultá la [arquitectura](docs/ARCHITECTURE.md).

## Verificá el cambio

Para cambios no triviales, corré estas tres comprobaciones.

```sh
npm run typecheck
npm test
npm run build
```

- Si tocaste inscripciones, cancelaciones, cupos o locks, corré también `npm run test:concurrency`. Esta prueba usa sesiones concurrentes de PostgreSQL en una base temporaria.
- Si tocaste i18n o contratos HTTP, con el preview local en marcha corré `node scripts/check-i18n.mjs` y `node scripts/check-launch.mjs`.
- Para revisar flujos públicos en escritorio y móvil, instalá los navegadores con `npx playwright install` y corré `npm run test:e2e` con el entorno de preview. Verificá por separado los flujos autenticados que cambies en un entorno local configurado.

Anotá en el PR los comandos que corriste, los resultados y cualquier comprobación que haya quedado pendiente.

## Declaración de uso de IA

En **cada PR**, declará todo uso de Codex u otra herramienta de IA, incluso si solo intervino en la revisión. Indicá qué herramienta usaste, en qué partes participó (documentación, código, pruebas o revisión) y qué verificó una persona. Si no usaste IA, escribí **Sin IA**.

> Usé Codex para redactar la documentación y sugerir casos de prueba. Revisé el diff, comprobé los enlaces y corrí las pruebas localmente.
