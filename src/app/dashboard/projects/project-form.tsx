import Image from 'next/image';
import { ActionForm } from '@/components/action-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { InputField, TextareaField } from '@/components/ui/field';
import { saveProject, saveProjectCover, saveProjectLogo } from '@/features/projects/actions';
import { getI18n } from '@/lib/i18n/server';
import type { ProjectDetails } from './data';
import { ProjectVisibilityField } from './project-visibility-field';
import { ProjectPreview } from './project-preview';
import styles from './projects.module.css';

export async function ProjectForm({
  project,
  logoUrl,
}: {
  project?: ProjectDetails;
  logoUrl?: string | null;
}) {
  const { t } = await getI18n();
  return (
    <ActionForm
      action={saveProject}
      submit={project ? t('Guardar y reenviar a revisión') : t('Enviar proyecto a revisión')}
      className={styles.projectForm}
      preserveDraftOnError
    >
      {project && <input type="hidden" name="id" value={project.id} />}
      <fieldset className={styles.fieldGroup}>
        <legend>{t('Datos del proyecto')}</legend>
        <InputField
          name="title"
          label={t('Nombre del proyecto')}
          defaultValue={project?.title}
          required
          minLength={3}
          maxLength={100}
        />
        <TextareaField
          name="description"
          label={t('Qué hace y qué estás construyendo')}
          help={t('Al menos 30 caracteres.')}
          defaultValue={project?.description}
          required
          minLength={30}
          maxLength={5000}
          rows={4}
        />
        <InputField
          name="technologies"
          label={t('Tecnologías, separadas por comas')}
          help={t('Usá hasta 15 tecnologías, de hasta 40 caracteres cada una.')}
          defaultValue={project?.project_technologies.map(({ name }) => name).join(', ')}
          maxLength={300}
        />
      </fieldset>
      <ProjectPreview
        initialLogo={logoUrl}
        title={project?.title}
        description={project?.description}
        technologies={project?.project_technologies.map(({ name }) => name)}
      />
      <fieldset className={styles.fieldGroup}>
        <legend>{t('Logo del proyecto')}</legend>
        <InputField
          type="file"
          name="project-logo"
          label={t('Elegí una imagen PNG, JPG o WebP de hasta 2 MB.')}
          accept="image/png,image/jpeg,image/webp"
        />
      </fieldset>
      <fieldset className={styles.fieldGroup}>
        <legend>{t('Enlaces')}</legend>
        <div className={styles.formLinks}>
          <InputField
            name="github_url"
            label={t('Repositorio (opcional)')}
            type="url"
            defaultValue={project?.github_url || ''}
          />
          <InputField
            name="demo_url"
            label={t('Sitio o demo (opcional)')}
            type="url"
            defaultValue={project?.demo_url || ''}
          />
        </div>
      </fieldset>
      <fieldset className={styles.fieldGroup}>
        <legend>{t('Llamado a la acción')}</legend>
        <p className={styles.fieldHelp}>
          {t('Completá el texto y el enlace del botón, o dejá ambos vacíos.')}
        </p>
        <div className={styles.formLinks}>
          <InputField
            name="cta_label"
            label={t('Texto del botón (opcional)')}
            help={t('Usá entre 2 y 40 caracteres.')}
            defaultValue={project?.cta_label || ''}
            minLength={2}
            maxLength={40}
          />
          <InputField
            name="cta_url"
            label={t('Enlace del botón (opcional)')}
            type="url"
            defaultValue={project?.cta_url || ''}
          />
        </div>
      </fieldset>
      <fieldset className={styles.fieldGroup}>
        <legend>{t('Publicación')}</legend>
        <p className={styles.fieldHelp}>
          {project
            ? t('Cada edición vuelve a revisión antes de publicarse.')
            : t('El equipo de IGUA.DEV revisa cada proyecto antes de publicarlo.')}
        </p>
        <ProjectVisibilityField
          name="visibility"
          label={t('Visibilidad')}
          defaultValue={project?.visibility || 'private'}
          options={[
            { value: 'private', label: t('Privado, para el equipo y moderación') },
            { value: 'public', label: t('Público después de la aprobación') },
          ]}
        />
      </fieldset>
    </ActionForm>
  );
}

export async function ProjectImages({
  project,
  coverUrl,
}: {
  project: ProjectDetails;
  coverUrl?: string;
}) {
  const { t } = await getI18n();
  return (
    <section className={styles.images}>
      {project.logo_path && (
        <ActionForm action={saveProjectLogo} submit={t('Quitar logo')} danger>
          <input type="hidden" name="project" value={project.id} />
          <input type="hidden" name="remove" value="true" />
        </ActionForm>
      )}
      <Card>
        <CardHeader>
          <CardTitle>{t('Captura del proyecto')}</CardTitle>
          <p className="text-caption text-muted-foreground">
            {t(
              'Subí una captura que puedas compartir. Se verá en la galería cuando el proyecto se apruebe.',
            )}
          </p>
        </CardHeader>
        <CardContent className="grid min-w-0 gap-4">
          {coverUrl && (
            <div className={styles.cover}>
              <Image src={coverUrl} alt={t('Captura del proyecto')} unoptimized fill />
            </div>
          )}
          <ActionForm action={saveProjectCover} submit={t('Guardar portada')}>
            <input type="hidden" name="project" value={project.id} />
            <InputField
              type="file"
              name="project-cover"
              label={t('Elegí una imagen PNG, JPG o WebP de hasta 2 MB.')}
              accept="image/png,image/jpeg,image/webp"
              required
            />
          </ActionForm>
          {project.cover_path && (
            <ActionForm action={saveProjectCover} submit={t('Quitar portada')} danger>
              <input type="hidden" name="project" value={project.id} />
              <input type="hidden" name="remove" value="true" />
            </ActionForm>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
