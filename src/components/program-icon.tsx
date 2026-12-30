import { BookOpen, Code2, Cpu, GitBranch, Lightbulb, type LucideIcon } from 'lucide-react';

const icons: Record<string, LucideIcon> = {
  software: Code2,
  ai: Cpu,
  blockchain: GitBranch,
  builders: Lightbulb,
};

export function ProgramIcon({ slug }: { slug: string }) {
  const Icon = Object.hasOwn(icons, slug) ? icons[slug] : BookOpen;
  return <Icon size={28} strokeWidth={1.5} aria-hidden="true" />;
}
