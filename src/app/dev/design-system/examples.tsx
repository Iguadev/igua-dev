'use client';

import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react';
import { ArrowRight, Ellipsis, Medal, Pencil, SlidersHorizontal } from 'lucide-react';
import {
  AchievementBadge,
  AchievementCard,
  type AchievementStatus,
} from '@/components/ui/achievement';
import { Button } from '@/components/ui/button';
import { BrandLoader } from '@/components/ui/brand-loader';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { FeedbackState } from '@/components/ui/feedback-state';
import { SearchableChoiceField, SelectField, type Choice } from '@/components/ui/choice-field';
import { CheckboxField, InputField, TextareaField } from '@/components/ui/field';
import { notify } from '@/components/ui/toast';
import { Tooltip } from '@/components/ui/tooltip';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/overlays';

export function ButtonsExample() {
  const [selected, setSelected] = useState('');
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" onClick={() => setSelected('Primario')}>
          Primario <ArrowRight aria-hidden="true" size={17} />
        </Button>
        <Button type="button" variant="secondary" onClick={() => setSelected('Secundario')}>
          Secundario
        </Button>
        <Button type="button" variant="outline" onClick={() => setSelected('Contorno')}>
          Contorno
        </Button>
        <Button type="button" variant="destructive" onClick={() => setSelected('Destructivo')}>
          Destructivo
        </Button>
        <Tooltip
          label="Editar"
          render={<Button type="button" variant="outline" size="icon" />}
          onClick={() => setSelected('Editar')}
        >
          <Pencil aria-hidden="true" size={17} />
        </Tooltip>
        <Button type="button" size="sm" disabled>
          Deshabilitado
        </Button>
      </div>
      <div role="status" className="min-h-5 text-caption text-muted-foreground">
        {selected && `Botón activado · ${selected}`}
      </div>
    </>
  );
}

export function RecoveryExample() {
  const [recovered, setRecovered] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      {recovered ? (
        <Alert tone="success">
          <AlertTitle>Contenido recuperado</AlertTitle>
          <AlertDescription>El reintento de demostración se completó.</AlertDescription>
        </Alert>
      ) : (
        <FeedbackState
          variant="error"
          title="No se pudo cargar el contenido"
          description="Revisá la conexión y volvé a intentarlo."
        />
      )}
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="self-start"
        onClick={() => setRecovered(!recovered)}
      >
        {recovered ? 'Volver a probar el error' : 'Reintentar'}
      </Button>
    </div>
  );
}

export function ToastsExample() {
  const [message, setMessage] = useState('');
  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() =>
            notify({
              tone: 'success',
              title: 'Cambios guardados',
              description: 'La demostración guardó tus preferencias.',
            })
          }
        >
          Probar éxito
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() =>
            notify({
              tone: 'info',
              title: 'Vista previa disponible',
              description: 'Podés abrir el detalle de este aviso.',
              action: {
                label: 'Ver detalle',
                onClick: () => setMessage('Abriste el detalle del aviso.'),
              },
            })
          }
        >
          Probar información
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() =>
            notify({
              tone: 'warning',
              title: 'Cambios pendientes',
              description: 'Revisá tus preferencias antes de salir.',
            })
          }
        >
          Probar advertencia
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() =>
            notify({
              tone: 'error',
              title: 'No se pudo guardar',
              description: 'Volvé a intentar cuando tengas conexión.',
            })
          }
        >
          Probar error
        </Button>
      </div>
      <span role="status" className="min-h-5 text-caption text-muted-foreground">
        {message}
      </span>
    </>
  );
}

export function LoaderExample() {
  const [loading, setLoading] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        aria-pressed={loading}
        onClick={() => setLoading((current) => !current)}
      >
        Probar loader
      </Button>
      {loading && <BrandLoader label="Cargando…" />}
    </div>
  );
}

const formats = [
  { label: 'Presencial', value: 'in-person' },
  { label: 'Virtual', value: 'virtual' },
  { label: 'Híbrido', value: 'hybrid' },
];
const cities = [
  { label: 'Puerto Iguazú', value: 'puerto-iguazu' },
  { label: 'Foz do Iguaçu', value: 'foz' },
  { label: 'Ciudad del Este', value: 'ciudad-del-este' },
];

export function FormExample() {
  const [city, setCity] = useState<Choice | null>(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();
  const email = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (error) email.current?.focus();
  }, [error]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved(false);
    if (!email.current?.validity.valid) {
      email.current?.focus();
      setError('Ingresá un correo válido, por ejemplo nombre@example.com.');
      return;
    }
    setError('');
    startTransition(async () => {
      await new Promise((resolve) => setTimeout(resolve, 650));
      setSaved(true);
    });
  }

  return (
    <form noValidate onSubmit={submit} aria-busy={pending} className="grid gap-4">
      <InputField
        ref={email}
        label="Correo electrónico"
        name="email"
        type="email"
        autoComplete="off"
        placeholder="nombre@example.com"
        help="Probá enviar con este campo vacío para ver el error."
        required
        error={error}
        onChange={() => {
          setError('');
          setSaved(false);
        }}
      />
      <div className="grid min-w-0 gap-4 sm:grid-cols-2">
        <SelectField
          label="Modalidad"
          name="format"
          options={formats}
          defaultValue={null}
          required={false}
          placeholder="Elegí una opción"
        />
        <SearchableChoiceField
          label="Ciudad"
          name="city"
          options={cities}
          value={city}
          onValueChange={setCity}
          required={false}
          placeholder="Elegí una ciudad"
          searchLabel="Buscar ciudad"
          emptyMessage="Sin coincidencias"
        />
      </div>
      <TextareaField
        label="Comentario"
        name="comment"
        placeholder="Escribí un comentario opcional"
        rows={3}
      />
      <CheckboxField label="Enviarme una copia" name="copy" />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" pending={pending}>
          {pending ? 'Guardando…' : 'Probar envío'}
        </Button>
        <span role="status" className="text-caption text-success-foreground">
          {saved && 'Envío de demostración completado.'}
        </span>
      </div>
    </form>
  );
}

export function OverlaysExample() {
  const [action, setAction] = useState('');
  const [long, setLong] = useState(false);
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button type="button" variant="outline" />}>
            Acciones
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => setAction('Vista previa abierta')}>
                Vista previa
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setAction('Ejemplo duplicado')}>
                Duplicar ejemplo
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <Popover>
          <PopoverTrigger render={<Button type="button" variant="secondary" />}>
            <SlidersHorizontal size={16} aria-hidden="true" /> Opciones de vista
          </PopoverTrigger>
          <PopoverContent align="start">
            <PopoverTitle>Opciones de vista</PopoverTitle>
            <PopoverDescription>
              Probá el menú de más opciones con un texto largo.
            </PopoverDescription>
            <CheckboxField
              label="Mostrar texto largo"
              checked={long}
              onChange={(event) => setLong(event.currentTarget.checked)}
            />
            <PopoverClose render={<Button type="button" size="sm" variant="outline" />}>
              Cerrar
            </PopoverClose>
          </PopoverContent>
        </Popover>
        <Dialog>
          <DialogTrigger asChild>
            <Button type="button" variant="secondary">
              Descartar cambios
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogTitle>¿Descartás los cambios?</DialogTitle>
            <DialogDescription>Se restablecen las opciones de este ejemplo.</DialogDescription>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  Volver
                </Button>
              </DialogClose>
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => {
                    setLong(false);
                    setAction('Cambios descartados');
                  }}
                >
                  Descartar
                </Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <div className="ml-auto">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Tooltip
                  label="Más opciones"
                  render={<Button type="button" variant="outline" size="icon" />}
                />
              }
            >
              <Ellipsis size={21} aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => setAction('Detalles seleccionados')}>
                  {long
                    ? 'Ver los detalles de configuración para la demostración de textos largos en pantallas chicas'
                    : 'Ver detalles'}
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => setLong(!long)}>
                  {long ? 'Acortar texto' : 'Probar texto largo'}
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div role="status" className="min-h-5 text-caption text-muted-foreground">
        {action}
      </div>
    </>
  );
}

const achievementStates = {
  blocked: 'Bloqueado',
  'in-progress': 'En progreso',
  earned: 'Obtenido',
} satisfies Record<AchievementStatus, string>;

export function AchievementExample() {
  const [status, setStatus] = useState<AchievementStatus>('in-progress');
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
      <div className="flex flex-col gap-3">
        <SelectField
          name="achievement-status"
          label="Estado del logro"
          options={Object.entries(achievementStates).map(([value, label]) => ({ value, label }))}
          defaultValue="in-progress"
          required={false}
          onValueChange={(value) => {
            if (value === 'blocked' || value === 'in-progress' || value === 'earned')
              setStatus(value);
          }}
        />
        <div className="flex flex-wrap gap-2">
          {Object.entries(achievementStates).map(([state, label]) => (
            <AchievementBadge key={state} status={state as AchievementStatus} label={label} />
          ))}
        </div>
      </div>
      <div aria-live="polite">
        <AchievementCard
          title="Primer aporte"
          description="Ejemplo de reconocimiento por colaborar en una actividad."
          status={status}
          statusLabel={achievementStates[status]}
          icon={<Medal />}
          progress={
            status === 'in-progress' ? { value: 2, max: 3, label: '2 de 3 pasos' } : undefined
          }
        />
      </div>
    </div>
  );
}
