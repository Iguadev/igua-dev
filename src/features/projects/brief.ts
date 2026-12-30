const briefLimit = 180;

export function projectBrief(description: string) {
  const compact = description.replace(/\s+/g, ' ').trim();
  if (compact.length <= briefLimit) return compact;
  const sliced = compact.slice(0, briefLimit - 1);
  const boundary = sliced.lastIndexOf(' ');
  return `${(boundary > 80 ? sliced.slice(0, boundary) : sliced).trimEnd()}…`;
}
