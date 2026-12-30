# Mi espacio

Mi espacio es el área privada de IGUA.DEV. Una persona con sesión activa y el perfil inicial completo puede consultar su actividad y administrar su perfil y sus proyectos. Si falta el perfil inicial, el campus redirige a `/dashboard/profile` y recupera el destino al finalizar.

## Rutas

| Ruta                  | Qué muestra                                                                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/dashboard`          | Próximo encuentro o curso, actividad personal, recursos guardados, rutas de aprendizaje y agenda de la comunidad.                                         |
| `/dashboard/courses`  | Cursos externos y rutas con recursos guardados. `?tab=marketplace` abre el catálogo de cursos, rutas y talleres. |
| `/dashboard/resources` | Recursos guardados, del más reciente al más antiguo. `?tab=library` abre la biblioteca completa. |
| `/dashboard/events`   | Próxima inscripción, otros encuentros e historial. `?tab=agenda` muestra los encuentros publicados que todavía no terminaron y tus inscripciones. |
| `/dashboard/projects` | Invitaciones, proyectos propios y colaboraciones. `?tab=compartir` abre el formulario, `?edit=ID` permite editar un proyecto propio y `?equipo=ID` muestra el equipo. |
| `/dashboard/profile`  | Alta inicial, foto, enlaces, actividades, intereses, proyectos y vista previa de tu tarjeta del directorio. |
| `/dashboard/settings` | Edición del perfil. En `?tab=cuenta` podés cambiar las novedades y la visibilidad o solicitar la eliminación de tu cuenta. |
| `/dashboard/wallet`   | Saldos iniciales en dólares e Iguacoins, calculadora para cursos y acceso al catálogo. |

Las notificaciones se abren desde el menú del campus y parten de una lista vacía. `/dashboard/notifications` redirige al resumen. Todas estas rutas admiten los prefijos `/pt` y `/en` y quedan fuera de la indexación.

## Qué aparece en el resumen

El [resumen](../src/app/dashboard/page.tsx) destaca primero la inscripción activa más cercana, incluida la lista de espera. La inscripción se mantiene hasta que termine el encuentro o se registre la asistencia. Si la inscripción está confirmada y el encuentro todavía no empezó, podés descargar el archivo de calendario.

Cuando no hay inscripciones activas, el resumen prioriza un curso en progreso y luego el próximo encuentro publicado. Si no hay ninguno, ofrece el catálogo. Las rutas de aprendizaje provienen de la biblioteca y no cuentan como inscripciones. La agenda omite el encuentro destacado.

## Cursos y recursos

En cada ruta podés abrir los pasos en orden y guardar recursos para volver a consultarlos. La cantidad de recursos guardados en una ruta indica cuántos marcaste como favoritos. Guardar un recurso no te inscribe en un curso ni registra pasos completados.

En Guardados y en la Biblioteca podés buscar por texto y filtrar por tema. Si quitás un recurso de Guardados por error, elegí **Deshacer** en el aviso para recuperarlo.

## Eventos y proyectos

En Eventos podés descargar el calendario de un encuentro si tu inscripción está confirmada y todavía no empezó. Para gestionar tu lugar, elegí **Ver inscripción**. Si no tenés inscripciones activas, vas a ver hasta tres próximos encuentros de la agenda que todavía no figuran en tu historial.

En Proyectos podés copiar tu código de integrante para recibir una invitación. Si sos responsable de un proyecto, elegí **Ver equipo** para invitar a otra persona con su código. La vista previa del formulario se actualiza mientras escribís. Cada edición vuelve a revisión y los proyectos nuevos son privados por defecto.

## Perfil y ajustes

En **Mi perfil** podés dar vuelta tu tarjeta para revisar qué datos aparecen en el directorio si elegís un perfil público. Tu foto, LinkedIn, sitio web, experiencia, actividades e intereses quedan fuera de la tarjeta. Podés cambiar la visibilidad desde esa vista o desde **Ajustes → Cuenta**.

En **Ajustes**, el borrador se conserva cuando cambiás de pestaña. **Restaurar** recupera los últimos datos guardados. El interruptor de novedades en **Cuenta** guarda la preferencia en el momento.

Para solicitar la eliminación de tu cuenta tenés que marcar la casilla de confirmación y enviar la solicitud. El perfil queda privado mientras la organización procesa el pedido.

## Billetera

La billetera muestra saldos iniciales en cero. Podés ocultarlos en la página y en el menú de tu cuenta con el botón del ojo. Al recargar la página vuelven a mostrarse.

Ingresá el precio de un curso en dólares para calcular la equivalencia a razón de 1.000 Iguacoins por dólar. El cálculo se hace en tu navegador y no modifica el saldo. Los pagos y las transacciones todavía no están habilitados.

## Dónde cambiar cada parte

- El [layout](../src/app/dashboard/layout.tsx) valida la sesión y el alta inicial. La [navegación del campus](../src/components/campus-navigation.tsx) usa un menú desplegable en pantallas chicas. En escritorio, el navegador recuerda si el menú lateral quedó plegado.
- Las vistas están en [`src/app/dashboard/`](../src/app/dashboard/). [`CampusViews`](../src/app/dashboard/campus-views.tsx) organiza las pestañas por URL. Las lecturas privadas usan el cliente Supabase de la sesión y las políticas RLS.
- Los cambios de perfil, eventos y proyectos pasan por Server Actions. Cada acción vuelve a verificar la identidad y los permisos. [Arquitectura](ARCHITECTURE.md)
- Los enlaces del menú usan la precarga parcial de Next.js. En escritorio, mantener el cursor o el foco sobre un enlace prepara esa sección. Mientras llega el contenido privado, el [límite de carga](../src/app/dashboard/loading.tsx) muestra una plantilla estática y el menú sigue disponible.

## Cómo verificar un cambio

1. Configurá un Supabase local descartable con sus migraciones. Para verificar el ingreso real, usá una app Pollar Testnet que acepte el origen de tu preview. [Desarrollo local](DEVELOPMENT.md#member-area) · [Configuración de Pollar](DEPLOYMENT.md#pollar)
2. Ingresá con una cuenta de prueba. Verificá el alta inicial y el destino posterior. Repetí la navegación con una cuenta que ya tenga el perfil completo y comprobá la redirección al login sin sesión.
3. Para cambios de navegación, ejecutá `npm run build` y `npm start`. Pasá por el resumen, Cursos, Eventos, Proyectos y Perfil. Revisá que el menú siga disponible con una respuesta lenta y que los enlaces respeten el idioma activo.
4. Para cambios de datos, probá con registros descartables y verificá que otro integrante no pueda acceder ni modificar datos privados. Corré las pruebas de [contribución](../CONTRIBUTING.md#verificá-el-cambio) que correspondan.
