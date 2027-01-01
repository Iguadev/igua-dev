import type { guideNavigation } from './product-mindset';

export type GuideNavigation = ReturnType<typeof guideNavigation>;

function normalize(text: string) {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export function findGuideArticles(pillars: GuideNavigation, query: string) {
  const phrase = normalize(query);
  if (!phrase) return [];
  const terms = phrase.split(' ');
  const matches = [];
  for (const pillar of pillars) {
    const topic = normalize(pillar.title);
    for (const { slug, title, keywords } of pillar.links) {
      const name = normalize(title);
      const text = `${name} ${topic} ${normalize(keywords)}`;
      if (!terms.every((term) => text.includes(term))) continue;
      let rank = 3;
      if (name === phrase) rank = 0;
      else if (name.includes(phrase)) rank = 1;
      else if (topic === phrase || terms.every((term) => name.includes(term))) rank = 2;
      matches.push({ slug, title, pillar: pillar.title, rank });
    }
  }
  // Keep the guide's reading order for equally relevant matches.
  return matches.sort((a, b) => a.rank - b.rank);
}
