'use client';

import { useState } from 'react';
import { ActionForm } from '@/components/action-form';
import { useI18n } from '@/components/i18n/provider';
import { SearchableChoiceField, type Choice } from '@/components/ui/choice-field';
import { changeProjectTeam } from '@/features/projects/actions';

export function ProjectMemberPicker({ project, options }: { project: string; options: Choice[] }) {
  const { t } = useI18n();
  const [member, setMember] = useState<string | null>(null);
  const selected = options.find((option) => option.value === member) ?? null;

  if (options.length === 0) return <p>{t('No hay integrantes disponibles para invitar.')}</p>;

  return (
    <ActionForm action={changeProjectTeam} submit={t('Invitar integrante')} disabled={!selected}>
      <input type="hidden" name="project" value={project} />
      <input type="hidden" name="operation" value="invite" />
      <SearchableChoiceField
        name="member"
        label={t('Integrante a invitar')}
        options={options}
        value={selected}
        onValueChange={(option) => setMember(option?.value ?? null)}
        placeholder={t('Elegí un integrante')}
        searchLabel={t('Buscá por nombre')}
        emptyMessage={t('No hay integrantes que coincidan con tu búsqueda.')}
      />
    </ActionForm>
  );
}
