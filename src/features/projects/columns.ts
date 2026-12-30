export const projectDetailColumns =
  'id, title, description, github_url, demo_url, cta_label, cta_url, cover_path, logo_path, visibility, project_technologies(name)';
export const projectDetailColumnsWithoutLogo =
  'id, title, description, github_url, demo_url, cta_label, cta_url, cover_path, visibility, project_technologies(name)';
export const projectDetailColumnsWithoutCta =
  'id, title, description, github_url, demo_url, cover_path, logo_path, visibility, project_technologies(name)';
export const projectDetailColumnsWithoutCtaAndLogo =
  'id, title, description, github_url, demo_url, cover_path, visibility, project_technologies(name)';

export const projectReviewColumns =
  'id, owner_id, slug, visibility, title, description, github_url, demo_url, cta_label, cta_url, logo_path, updated_at, rejection_reason, profiles(display_name), project_technologies(name)';
export const projectReviewColumnsWithoutLogo =
  'id, owner_id, slug, visibility, title, description, github_url, demo_url, cta_label, cta_url, updated_at, rejection_reason, profiles(display_name), project_technologies(name)';
export const projectReviewColumnsWithoutCta =
  'id, owner_id, slug, visibility, title, description, github_url, demo_url, logo_path, updated_at, rejection_reason, profiles(display_name), project_technologies(name)';
export const projectReviewColumnsWithoutCtaAndLogo =
  'id, owner_id, slug, visibility, title, description, github_url, demo_url, updated_at, rejection_reason, profiles(display_name), project_technologies(name)';

export const projectDetailColumnSets = [
  projectDetailColumns,
  projectDetailColumnsWithoutLogo,
  projectDetailColumnsWithoutCta,
  projectDetailColumnsWithoutCtaAndLogo,
];

export const projectReviewColumnSets = [
  projectReviewColumns,
  projectReviewColumnsWithoutLogo,
  projectReviewColumnsWithoutCta,
  projectReviewColumnsWithoutCtaAndLogo,
];

export function missingProjectOptionalColumn(error: { code?: string; message?: string } | null) {
  return error?.code === '42703' && /\b(cta_(label|url)|logo_path)\b/.test(error.message ?? '');
}

export function missingProjectCtaColumn(error: { code?: string; message?: string } | null) {
  return missingProjectOptionalColumn(error);
}
