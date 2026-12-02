# Sistema de diseño de IGUA.DEV

La landing define la identidad de IGUA.DEV. La interfaz de uso diario conserva su fondo tinta, sus superficies oscuras, el verde de acción y la tipografía Geist. Reservá los acentos terracota, ocre y arena para momentos de marca.

Ejecutá `npm ci` y `npm run dev`, y abrí [la galería local](http://localhost:3000/dev/design-system). Ahí podés recorrer el formulario con teclado, probar menús en pantallas angostas, abrir la tabla de un gráfico y cambiar el estado de un logro. Los gráficos de la galería usan datos de ejemplo. La ruta existe para desarrollo y devuelve 404 en producción.

## Fundamentos

| Clase             | Uso                | Tamaño y ritmo                        |
| ----------------- | ------------------ | ------------------------------------- |
| `text-display`    | Portadas           | 42–80 px, peso 600, interlineado 1,03 |
| `text-heading`    | Secciones          | 26–36 px, peso 600, interlineado 1,12 |
| `text-subheading` | Tarjetas y grupos  | 18 px, peso 600, interlineado 1,35    |
| `text-body`       | Lectura            | 16 px, interlineado 1,6               |
| `text-control`    | Campos y controles | 15 px, interlineado 1,4               |
| `text-caption`    | Ayuda y metadatos  | 13 px, interlineado 1,45              |

- Usá **Geist Sans** para el contenido y los controles. Aplicá **Geist Mono** con `font-mono` a cifras, unidades y metadatos. Aplicá **Permanent Marker** con `font-display` a palabras puntuales de marca.
- Combiná `bg-background` con `text-foreground` y `bg-card` con `text-card-foreground`. Usá `bg-muted` para una superficie tenue y `text-muted-foreground` para texto secundario. En una acción principal combiná `bg-primary` con `text-primary-foreground`.
- Usá las parejas `success`, `warning`, `info` y `danger-surface` con sus colores de texto. `text-destructive` destaca errores junto a un campo. Escribí el estado en palabras y acompañalo con un icono cuando corresponda.
- Aplicá `rounded-control` (10 px) a controles y menús, `rounded-compact` (8 px) a piezas chicas y `rounded-panel` (16 px) a tarjetas. `p-panel`, `px-gutter` y `py-section` escalan con el ancho. Dentro de un grupo, preferí separaciones de 8, 12 y 16 px.
- Usá `ring-ring` para el foco en acciones. Los campos comparten una superficie tinta y un borde de foco claro junto al control. Los componentes flotantes ya gestionan profundidad, capas y colisiones con el viewport. Para transiciones locales usá los tiempos `--motion-fast` y `--motion-standard`, con movimiento reducido cuando corresponda.

## Acciones y formularios

Elegí **un botón primario** por grupo de acciones. Usá `secondary` para la acción alternativa principal y `outline` como terciario para acciones complementarias, como descartar una selección. Para acciones destructivas usá `destructive`. Un botón de icono necesita `aria-label`. Pasá `pending` al botón de envío y cambiá la etiqueta mientras la acción está en curso. Usá `asChild` con un enlace cuando la acción navega a otra ubicación.

```tsx
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/field';

<InputField
  label="Correo electrónico"
  name="email"
  type="email"
  autoComplete="email"
  required
  help="Usá el correo con el que te registraste."
  error={emailError}
/>
<Button type="submit" pending={pending}>
  {pending ? 'Guardando…' : 'Guardar cambios'}
</Button>
```

Pasá el error al campo correspondiente. `InputField`, `TextareaField`, `CheckboxField` y los selectores asocian la etiqueta, la ayuda y el error al control. Si falla el envío, mové el foco al primer campo inválido o a un resumen enlazado. Reservá un aviso general para errores que afecten a todo el formulario. En un formulario de producto, mantené la validación y autorización en su Server Action.

## Menús y contenido flotante

| Necesidad                                                   | Componente                                                  |
| ----------------------------------------------------------- | ----------------------------------------------------------- |
| Elegir un valor del formulario                              | `SelectField`                                               |
| Buscar entre muchas opciones                                | `SearchableChoiceField`                                     |
| Ejecutar acciones secundarias                               | `DropdownMenu` y `DropdownMenuItem`                         |
| Abrir acciones que quedaron fuera de una barra              | `DropdownMenu` con un botón de icono llamado «Más opciones» |
| Mostrar una ayuda o un ajuste contextual                    | `Popover`                                                   |
| Identificar una acción que solo muestra un icono            | `Tooltip`                                                   |
| Confirmar una acción o mantener el foco dentro de una tarea | `Dialog`                                                    |
| Mostrar información adicional en la misma página            | `Disclosure`                                                |

```tsx
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/overlays';

<DropdownMenu>
  <DropdownMenuTrigger render={<Button type="button" variant="outline" />}>
    Acciones
  </DropdownMenuTrigger>
  <DropdownMenuContent align="end">
    <DropdownMenuGroup>
      <DropdownMenuItem onClick={openPreview}>Ver vista previa</DropdownMenuItem>
    </DropdownMenuGroup>
  </DropdownMenuContent>
</DropdownMenu>;
```

Dejá que las etiquetas de las acciones se plieguen en varias líneas. Si el menú es más alto que el espacio disponible, el desplazamiento ocurre dentro del panel. Usá `align="end"` para un control pegado al borde derecho. Conservá el disparador montado mientras el panel esté abierto para que Escape pueda devolverle el foco. En un diálogo, incluí título y descripción, y cerrá con `DialogClose asChild` alrededor de un botón con nombre.

Para una acción de icono, pasá un verbo breve a `Tooltip` en `label` y el control en `render`. El texto aparece al pasar el mouse o al enfocar el control con el teclado. Para información necesaria en cualquier dispositivo, usá una etiqueta visible o un texto de ayuda junto al control.

## Estados, datos y logros

- Usá **Card** para agrupar una unidad de contenido. **StatusBadge** muestra un estado breve. **Alert** comunica un mensaje con contexto o una recuperación. **FeedbackState** describe la ausencia de resultados o un error y admite una acción relacionada. Durante la carga, usá **Skeleton** para anticipar la estructura y **Progress** cuando haya avance cuantificable.
- **BarChartFigure** compara categorías y **LineChartFigure** muestra una secuencia ordenada. Pasales `title`, `summary`, `categoryLabel`, `seriesLabel` y `data` con pares `{ label, value }`. Agregá unidades a la etiqueta de serie y una conclusión breve al resumen. Cada gráfico incluye una tabla con los valores y la leyenda de los ejes. Si la lista viene vacía, muestra un estado sin datos. Usá `language` con `es`, `pt` o `en` para localizar números y controles de tabla. [Gráficos de shadcn/ui](https://ui.shadcn.com/docs/components/chart)
- **AchievementBadge** muestra el estado de un logro en una lista. **AchievementCard** incluye título, descripción y estado `blocked`, `in-progress` o `earned`. Pasale el texto del estado desde la pantalla. Usá `progress={{ value, max, label }}` cuando haya un avance que pueda medirse.

### Carga

Usá **BrandLoader** para la carga de una sección. El tucán va arriba y el texto se centra debajo. Pasale un `label` que diga qué se está cargando. Si la estructura del contenido ya se conoce, el skeleton ayuda a anticiparla.

El texto usa Permanent Marker y se llena de verde con una onda que sube y baja. El loader reproduce `public/brand/loader.gif` con fondo transparente y repite el movimiento mientras esté visible. La animación parte de los tres trazos del símbolo oficial, separados en `public/brand/loader-source.svg`. Con movimiento reducido se muestran el símbolo y el texto estáticos.

### Alertas y toasts

Usá **Alert** cuando la información deba quedar a la vista junto al contenido. Mostrá los errores de un campo con el propio campo. Usá un **toast** para confirmar el resultado de una acción o avisar sobre un cambio de estado breve. Si la persona necesita consultar el mensaje más tarde o completar una acción obligatoria, dejá la información visible en la pantalla.

Montá **Toaster** una vez en el layout más cercano que compartan las pantallas que envían notificaciones. En un componente de cliente, llamá a **notify** después de recibir el resultado de la acción.

```tsx
import { notify } from '@/components/ui/toast';

notify({
  tone: 'success',
  title: 'Cambios guardados',
  description: 'Tus preferencias ya están actualizadas.',
});
```

Los cuatro tonos son `info`, `success`, `warning` y `error`. Pasá `action` con su etiqueta y callback cuando el aviso tenga un siguiente paso opcional. Sonner organiza la cola de notificaciones y Motion anima la aparición y la salida. El sistema respeta la preferencia de movimiento reducido. [Sonner](https://sonner.emilkowal.ski/toast) · [Motion](https://motion.dev/docs/react-animate-presence)

## Agregar o cambiar un componente

1. Buscá un componente existente en `src/components/ui` y revisá sus usos. Si hace falta una pieza de shadcn/ui, usá `npx shadcn@latest info --json` y consultá las opciones de instalación antes de incorporar el código. El repositorio tiene configurados los alias y la skill oficial. [Skill de shadcn/ui](https://ui.shadcn.com/docs/skills)
2. Si el cambio se repite con la misma intención, agregá una variante al componente existente con tokens semánticos. Actualizá esta guía y el ejemplo de la galería.
3. Revisá los estados normal, con foco, deshabilitado, en envío y con error cuando apliquen. Probá teclado, contraste, textos largos, movimiento reducido y zoom al 200 %. Antes de integrar, ejecutá `npm run typecheck`, `npm test` y `npm run build`.
