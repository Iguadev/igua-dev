import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge, StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChartFigure, LineChartFigure } from '@/components/ui/chart';
import { FeedbackState } from '@/components/ui/feedback-state';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AchievementExample,
  ButtonsExample,
  FormExample,
  LoaderExample,
  OverlaysExample,
  RecoveryExample,
  ToastsExample,
} from './examples';
import styles from './gallery.module.css';

export const metadata: Metadata = {
  title: 'Sistema de diseño',
  robots: { index: false, follow: false },
};

const sections = [
  ['fundamentos', 'Fundamentos'],
  ['acciones', 'Botones'],
  ['formularios', 'Formularios'],
  ['menus', 'Menús y diálogos'],
  ['estados', 'Estados'],
  ['avisos', 'Alertas y toasts'],
  ['graficos', 'Gráficos'],
  ['logros', 'Logros'],
] as const;

function ExampleSection({
  section,
  children,
}: {
  section: (typeof sections)[number];
  children: ReactNode;
}) {
  const [id, title] = section;
  return (
    <section id={id} aria-labelledby={id + '-titulo'} className={styles.section}>
      <h2 id={id + '-titulo'} className="text-heading">
        {title}
      </h2>
      <div className="flex min-w-0 flex-col gap-5">{children}</div>
    </section>
  );
}

const palette = [
  ['Tinta', 'bg-background text-foreground', '#0B1016'],
  ['Verde', 'bg-primary text-primary-foreground', '#69D381'],
  ['Terracota', 'bg-earth text-earth-ink', '#D9603B'],
  ['Ocre', 'bg-ochre text-primary-foreground', '#E9B44C'],
  ['Arena', 'bg-sand text-primary-foreground', '#F1E4CC'],
] as const;

const bars = [
  { label: 'Opción A', value: 14 },
  { label: 'Opción B', value: 26 },
  { label: 'Opción C', value: 19 },
];
const line = [
  { label: 'Lun', value: 12 },
  { label: 'Mar', value: 16 },
  { label: 'Mié', value: 15 },
  { label: 'Jue', value: 21 },
  { label: 'Vie', value: 24 },
];

export default function DesignSystemPage() {
  if (process.env.NODE_ENV !== 'development') notFound();

  return (
    <div className={styles.gallery} lang="es-AR">
      <header className={styles.hero}>
        <div className="flex min-w-0 flex-col gap-5">
          <h1 className="text-display">
            Sistema de
            <br />
            diseño <span className="font-display font-normal text-primary">IGUA.DEV</span>
          </h1>
          <p className="max-w-[52ch] text-body">
            Probá la tipografía, los controles y los estados que comparten la identidad visual de
            IGUA.DEV.
          </p>
        </div>
        <dl className={styles.palette} aria-label="Paleta de IGUA.DEV">
          {palette.map(([name, color, code]) => (
            <div key={name} className={color}>
              <dt>{name}</dt>
              <dd>{code}</dd>
            </div>
          ))}
        </dl>
      </header>
      <nav className={styles.index} aria-label="Secciones del sistema de diseño">
        {sections.map(([id, title]) => (
          <a key={id} href={'#' + id}>
            {title}
          </a>
        ))}
      </nav>

      <ExampleSection section={sections[0]}>
        <dl className={styles.specimens}>
          <div>
            <dt className="text-subheading">Geist Sans</dt>
            <dd>Encabezados, lectura y controles.</dd>
          </div>
          <div>
            <dt className="font-mono text-subheading">Geist Mono</dt>
            <dd>Cifras, unidades y metadatos.</dd>
          </div>
          <div>
            <dt className="font-display text-subheading text-primary">Permanent Marker</dt>
            <dd>Una palabra de énfasis o un logro especial.</dd>
          </div>
        </dl>
        <div className="flex flex-col items-start gap-3">
          <span className="text-display">Título de portada</span>
          <span className="text-heading">Título de sección</span>
          <span className="text-subheading">Título de tarjeta</span>
          <span className="text-body">Texto de lectura</span>
          <span className="text-control">Texto de control</span>
          <span className="font-mono text-caption text-muted-foreground">Metadatos · 15:30</span>
        </div>
      </ExampleSection>

      <ExampleSection section={sections[1]}>
        <ButtonsExample />
      </ExampleSection>
      <ExampleSection section={sections[2]}>
        <FormExample />
      </ExampleSection>
      <ExampleSection section={sections[3]}>
        <OverlaysExample />
      </ExampleSection>

      <ExampleSection section={sections[4]}>
        <div className="flex flex-wrap gap-2">
          <Badge>General</Badge>
          <StatusBadge tone="info">En revisión</StatusBadge>
          <StatusBadge tone="success">Confirmado</StatusBadge>
          <StatusBadge tone="warning">Pendiente</StatusBadge>
          <StatusBadge tone="destructive">Con error</StatusBadge>
        </div>
        <div className={styles.tiles}>
          <Card>
            <CardHeader>
              <CardTitle>Progreso</CardTitle>
              <CardDescription>Dos de tres pasos completados.</CardDescription>
            </CardHeader>
            <CardContent>
              <Progress value={2} max={3} aria-label="Pasos completados" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Cargando contenido</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </CardContent>
          </Card>
          <FeedbackState
            variant="empty"
            title="Todavía no hay resultados"
            description="Probá consultar otra categoría."
            action={
              <Button asChild variant="outline" size="sm">
                <a href="#formularios">Probar filtros</a>
              </Button>
            }
          />
          <RecoveryExample />
        </div>
        <LoaderExample />
      </ExampleSection>

      <ExampleSection section={sections[5]}>
        <div className={styles.tiles}>
          <Alert tone="info">
            <AlertTitle>Vista previa disponible</AlertTitle>
            <AlertDescription>Podés probar los cambios antes de confirmarlos.</AlertDescription>
          </Alert>
          <Alert tone="success">
            <AlertTitle>Configuración guardada</AlertTitle>
            <AlertDescription>Los cambios ya están disponibles en esta vista.</AlertDescription>
          </Alert>
          <Alert tone="warning">
            <AlertTitle>Cambios pendientes</AlertTitle>
            <AlertDescription>Guardá tus preferencias antes de salir.</AlertDescription>
          </Alert>
          <Alert tone="destructive">
            <AlertTitle>No se pudo guardar</AlertTitle>
            <AlertDescription>Revisá la conexión y volvé a probar.</AlertDescription>
          </Alert>
        </div>
        <ToastsExample />
      </ExampleSection>

      <ExampleSection section={sections[6]}>
        <p className="text-caption">Datos de ejemplo para probar los componentes.</p>
        <div className={styles.tiles}>
          <BarChartFigure
            title="Comparación por categoría"
            summary="La opción B tiene el valor más alto de la muestra."
            data={bars}
            categoryLabel="Categoría"
            seriesLabel="Cantidad"
          />
          <LineChartFigure
            title="Evolución semanal"
            summary="La muestra sube de 12 el lunes a 24 el viernes."
            data={line}
            categoryLabel="Día"
            seriesLabel="Cantidad"
          />
        </div>
        <LineChartFigure
          title="Serie sin datos"
          summary="El próximo registro aparecerá acá."
          data={[]}
          categoryLabel="Día"
          seriesLabel="Cantidad"
        />
      </ExampleSection>

      <ExampleSection section={sections[7]}>
        <AchievementExample />
      </ExampleSection>
    </div>
  );
}
