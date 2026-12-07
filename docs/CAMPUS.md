# Mi espacio

Mi espacio es el área privada de IGUA.DEV. Una persona con sesión activa y el perfil inicial completo puede consultar su actividad y administrar su perfil y sus proyectos. Si falta el perfil inicial, el campus redirige a `/dashboard/profile` y recupera el destino al finalizar.

## Rutas

| Ruta                  | Qué muestra                                                                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/dashboard`          | Resumen, cursos en progreso, inscripciones activas, proyectos propios y próximos encuentros publicados.                                                |
| `/dashboard/courses`  | Inscripciones a cursos. `?tab=marketplace` abre el catálogo de cursos externos, rutas de aprendizaje y talleres.                                         |
| `/dashboard/events`   | Inscripciones propias agrupadas en próximos encuentros e historial. `?tab=agenda` muestra los próximos eventos publicados.                             |
| `/dashboard/projects` | Proyectos propios, colaboraciones e invitaciones. `?tab=compartir` abre el formulario y `?equipo=ID` abre un equipo al que el integrante tiene acceso. |
| `/dashboard/profile`  | Alta inicial o vista del perfil con los controles de visibilidad.                                                                                      |
| `/dashboard/settings` | Edición del perfil y las preferencias. `?tab=cuenta` permite solicitar la eliminación de la cuenta.                                                    |
| `/dashboard/wallet`   | Vista inicial de saldos en cero, sin transacciones.                                                                                                    |

Las notificaciones se abren desde el menú del campus y parten de una lista vacía. `/dashboard/notifications` redirige al resumen. Todas estas rutas admiten los prefijos `/pt` y `/en` y quedan fuera de la indexación.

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
