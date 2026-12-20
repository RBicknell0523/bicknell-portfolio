import { ArrowRight } from 'lucide-react';
import { projects, type ProjectId } from '@/content/projects';
import { caseStudyPath } from '@/content/site';
import { colorTransition } from '@/lib/transitions';
import { cn } from '@/lib/utils';

/** A project's name, linked to its case study. For sections that point to a project as an example. */
export function CaseStudyLink({ project, className }: { project: ProjectId; className?: string }) {
  return (
    <a
      href={caseStudyPath(project)}
      className={cn('group/case inline-flex min-h-11 items-center gap-2 font-medium underline underline-offset-4 hover:text-primary', colorTransition, className)}
    >
      {projects.find(({ id }) => id === project)?.title}
      <span className="sr-only"> case study</span>
      <ArrowRight className="size-4 shrink-0 transition-transform group-hover/case:translate-x-1" aria-hidden="true" />
    </a>
  );
}
