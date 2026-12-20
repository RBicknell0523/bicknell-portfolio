import type { ProjectId } from './projects';

/*
  Technical capabilities. Intro, areas, descriptions and tools approved by Robert on 2026-12-18
  (docs/portfolio-2/approved-copy.md): use them as written.
  The areas are in the order work happens, and `story` holds the labels in the pictures (both Robert, 2026-12-19).
  `projects` are the case studies that show that kind of work. It does not mean a project uses every tool listed.
*/
type Area = { name: string; description: string; tools: string[]; projects: ProjectId[] };

export const capabilities = {
  intro:
    'My technical work spans frontend development, backend development, and databases. I approach technology as a means of solving problems, selecting tools based on the requirements of a project rather than simply following trends.',
  story: {
    stepsTitle: 'Steps',
    button: 'Book now',
    buttonSent: 'Booked',
    height: '44 px',
    /** Says the button isn't a real booking. Screen readers hear "go to the next step" instead. */
    example: 'Example button: press it for the next step',
    seenIn: 'See it in',
    checks: ['Tested', 'Reviewed', 'Live'],
  },
  areas: [
    {
      name: 'UI/UX & Design Systems',
      description:
        'Translating ideas into cohesive digital experiences through responsive layouts, reusable components, typography, and intentional interaction design.',
      tools: ['shadcn/ui', 'Design Tokens', 'Responsive Design', 'Accessibility'],
      projects: ['portfolio-2'],
    },
    {
      name: 'Frontend Development',
      description: 'Creating responsive, component-driven interfaces with an emphasis on usability, visual consistency, and maintainability.',
      tools: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'HTML/CSS'],
      projects: ['liquid-mirror', 'legacy-leaders-7'],
    },
    {
      name: 'Backend & Databases',
      description: 'Building application logic, RESTful APIs, and database features that connect interfaces with meaningful functionality.',
      tools: ['Node.js', 'PostgreSQL', 'MySQL', 'MongoDB', 'REST APIs'],
      projects: ['era-lms', 'liquid-mirror'],
    },
    {
      name: 'Development Practices',
      description: 'Emphasizing organized code, version control, documentation, iterative improvement, and collaborative problem-solving.',
      tools: ['Git', 'GitHub', 'Testing', 'Code Review', 'Deployment'],
      projects: ['dark-horde', 'legacy-leaders-7'],
    },
  ] satisfies Area[],
};
