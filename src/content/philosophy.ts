import type { ProjectId } from './projects';

/*
  Development philosophy. The intro, names and descriptions were approved by Robert on 2026-12-18
  (docs/portfolio-2/approved-copy.md): use them as written. Each example is new wording, waiting for Robert's review;
  its fact comes from that project's history (docs/portfolio-2/refinement-2.md).
*/
type Step = { name: string; description: string; example: string; project: ProjectId };

export const philosophy = {
  intro:
    'I approach development with the same principles that shaped my leadership experience: understand the objective, communicate clearly, take responsibility for decisions, and continuously improve. My goal is to create solutions that are not only visually compelling, but also functional, understandable, and maintainable.',
  /** In order: each step leads to the next. */
  steps: [
    { name: 'Understand', description: 'Identify the problem, clarify requirements, and establish what a successful solution should accomplish.', example: 'On the ERA Solutions LMS, I write my open questions into the pull request instead of guessing.', project: 'era-lms' },
    { name: 'Design', description: 'Explore ideas, organize information, and establish a clear foundation for the user experience.', example: 'For this site, I compared working prototypes before choosing a direction.', project: 'portfolio-2' },
    { name: 'Develop', description: 'Translate ideas into functional solutions through structured code and reusable components.', example: 'On Liquid Mirror, one booking cart handles the service, vehicle size, date and time.', project: 'liquid-mirror' },
    { name: 'Refine', description: 'Evaluate functionality, responsiveness, accessibility, and opportunities for improvement.', example: 'On Legacy Leaders 7, I fixed issues found by Lighthouse and code review.', project: 'legacy-leaders-7' },
    { name: 'Deliver & Learn', description: 'Document decisions, incorporate feedback, and carry lessons forward into future projects.', example: 'Dark Horde has a changelog, and members can report problems from inside the game.', project: 'dark-horde' },
  ] satisfies Step[],
} as const;
