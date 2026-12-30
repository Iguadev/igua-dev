export const auditResources = {
  content_pages: 'Páginas',
  programs: 'Programas',
  events: 'Eventos',
  event_organizers: 'Organizadores',
  event_registrations: 'Inscripciones',
  projects: 'Proyectos',
  partners: 'Alianzas',
  partnership_inquiries: 'Consultas',
  profiles: 'Perfiles',
  member_roles: 'Roles',
  member_account_states: 'Estados de cuenta',
} as const;

export const auditActions = {
  INSERT: 'Creación',
  UPDATE: 'Edición',
  DELETE: 'Eliminación',
  MEMBER_PROFILE: 'Perfil actualizado.',
  MEMBER_ROLE: 'Rol actualizado.',
  MEMBER_STATUS: 'Estado de la cuenta actualizado.',
  EVENT_ORGANIZER_ADDED: 'Organizador agregado',
  EVENT_ORGANIZER_REMOVED: 'Organizador eliminado',
  ATTENDANCE: 'Cambio de asistencia',
  REGISTRATION_REMOVED: 'Inscripción eliminada',
} as const;

export const auditPageSize = 20;
export function auditQuery(query: Record<string, unknown>) {
  const resource = Object.keys(auditResources).find((key) => key === query.resource);
  const action = Object.keys(auditActions).find((key) => key === query.action);
  const page =
    typeof query.page === 'string' && /^\d{1,6}$/.test(query.page)
      ? Math.max(1, Number(query.page))
      : 1;
  const start = (page - 1) * auditPageSize;
  return { resource, action, page, start, end: start + auditPageSize - 1 };
}

export function auditHref(filters: ReturnType<typeof auditQuery>, page: number) {
  const query = new URLSearchParams();
  if (filters.resource) query.set('resource', filters.resource);
  if (filters.action) query.set('action', filters.action);
  if (page > 1) query.set('page', String(page));
  return '/admin/settings' + (query.size ? '?' + query : '') + '#activity';
}
