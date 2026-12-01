'use client';

import { useActionState, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { Camera, ImagePlus, LockKeyhole, Upload } from 'lucide-react';
import { useI18n } from '@/components/i18n/provider';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogIconClose,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/overlays';
import { Tooltip } from '@/components/ui/tooltip';
import type { FormState } from '@/components/action-form';
import { uploadAvatar } from '@/features/members/actions';
import { avatarTypes, isAvatarFile } from '@/features/members/avatar';
import { cn } from '@/lib/utils';
import styles from './profile-photo.module.css';

type Selection = { file: File; preview: string };
type UploadState = FormState & { preview?: string };

export function ProfilePhoto({
  savedPhoto,
  className,
  children,
}: {
  savedPhoto?: string;
  className?: string;
  children: ReactNode;
}) {
  const { t } = useI18n();
  const editLabel = t('Editar foto de perfil');

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Tooltip
          className={cn(styles.trigger, className)}
          type="button"
          label={editLabel}
          render={<button type="button" />}
        >
          {children}
          <span className={styles.triggerIcon} aria-hidden="true">
            <Camera size={15} />
          </span>
        </Tooltip>
      </DialogTrigger>
      <DialogContent>
        <div className={styles.header}>
          <div className={styles.heading}>
            <DialogTitle>{t('Foto de perfil')}</DialogTitle>
            <DialogDescription className={styles.privacy}>
              <LockKeyhole size={14} aria-hidden="true" />
              {t('Tu foto se guarda en privado.')}
            </DialogDescription>
          </div>
          <DialogIconClose label={t('Cerrar')} />
        </div>
        <ProfilePhotoEditor savedPhoto={savedPhoto} />
      </DialogContent>
    </Dialog>
  );
}

function ProfilePhotoEditor({ savedPhoto }: { savedPhoto?: string }) {
  const { t } = useI18n();
  const formatId = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [loadedPreview, setLoadedPreview] = useState<string>();
  const [fileError, setFileError] = useState('');
  const preview = selection?.preview;

  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const [state, save, pending] = useActionState<UploadState, FormData>(async (_, form) => {
    if (!selection || loadedPreview !== selection.preview) return {};
    form.set('avatar', selection.file);
    const result = await uploadAvatar({}, form);
    if (result.ok) setSelection(null);
    return { ...result, preview: selection.preview };
  }, {});

  const photo = preview ?? savedPhoto;
  const message =
    fileError ||
    (state.ok ? !selection && state.message : state.preview === preview && state.message);

  return (
    <div className={styles.editor}>
      <div className={styles.preview}>
        {photo ? (
          <Image
            key={photo}
            src={photo}
            unoptimized
            alt={preview ? t('Vista previa de la imagen') : t('Tu imagen de perfil')}
            width={96}
            height={96}
            onLoad={preview ? () => setLoadedPreview(preview) : undefined}
            onError={
              preview
                ? () => {
                    setSelection(null);
                    setFileError('No pudimos abrir la imagen. Elegí otro archivo.');
                  }
                : undefined
            }
          />
        ) : (
          <ImagePlus size={29} strokeWidth={1.5} aria-hidden="true" />
        )}
      </div>

      <div className={styles.content}>
        <p className={styles.formats} id={formatId}>
          {t('Imagen PNG, JPG o WebP, hasta 2 MB')}
        </p>
        <form action={save} className={styles.form}>
          <input
            ref={fileInput}
            type="file"
            accept={avatarTypes.join(',')}
            hidden
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = '';
              if (!file) return;
              if (!isAvatarFile(file)) {
                setSelection(null);
                setFileError('Elegí una imagen PNG, JPG o WebP de hasta 2 MB.');
                return;
              }
              setFileError('');
              setSelection({ file, preview: URL.createObjectURL(file) });
            }}
          />
          <div className={styles.actions}>
            <Button
              variant="outline"
              size="sm"
              type="button"
              disabled={pending}
              aria-describedby={formatId}
              onClick={() => fileInput.current?.click()}
            >
              <Upload size={16} data-icon="inline-start" aria-hidden="true" />
              {photo ? t('Elegí otra imagen') : t('Elegí una imagen')}
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={!selection || loadedPreview !== preview}
              pending={pending}
            >
              {pending ? t('Guardando imagen…') : t('Guardar imagen')}
            </Button>
          </div>
          {selection && (
            <div className={styles.selection}>
              <span role="status">{selection.file.name}</span>
              <Button
                variant="ghost"
                size="sm"
                type="button"
                disabled={pending}
                onClick={() => setSelection(null)}
              >
                {t('Descartar selección')}
              </Button>
            </div>
          )}
          {message && (
            <p
              className={fileError || !state.ok ? 'form-message error' : 'form-message'}
              role={fileError || !state.ok ? 'alert' : 'status'}
            >
              {t(message)}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
