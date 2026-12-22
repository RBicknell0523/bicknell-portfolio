import { Fragment } from 'react';
import type { Project } from '@/content/projects';

/** A project's title in display type. Its words are separate elements, so each can travel to its place on the next page (lib/travel-script.ts). */
export function ProjectTitle({ project }: { project: Project }) {
  return (
    <span data-travel-title={project.id}>
      {project.title.split(' ').map((word, i) => (
        <Fragment key={word}>
          {i ? ' ' : null}
          <span>{word}</span>
        </Fragment>
      ))}
    </span>
  );
}
