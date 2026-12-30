// Both profile forms use the same URL rules before posting to saveProfile.
export function profileLinkIssue(values: FormData) {
  const invalidUrl = 'Usá un enlace que empiece con https:// o http://.';
  for (const field of ['github_url', 'linkedin_url', 'website']) {
    const value = String(values.get(field) ?? '');
    if (!value) continue;
    if (!/^https?:\/\//.test(value) || !URL.canParse(value)) {
      return { field, message: invalidUrl };
    }
    if (field === 'github_url' && new URL(value).hostname !== 'github.com') {
      return { field, message: 'Usá tu URL de GitHub.' };
    }
  }
  return null;
}
