/*
  Technical capabilities. Intro, areas, descriptions and tools approved by Robert on 2026-12-18
  (docs/portfolio-2/approved-copy.md): use them as written.
  The areas are in the order work happens (Robert, 2026-12-19), and one button is followed through them: the hint and
  the facts about the button are interface labels.
*/
import type { ProjectId } from './projects';

export const capabilities = {
  intro:
    'My technical work spans frontend development, backend development, and databases. I approach technology as a means of solving problems, selecting tools based on the requirements of a project rather than simply following trends.',
  hint: 'Follow one button from design to release. Press it, or pick a step.',
  flowTitle: 'Steps',
  note: 'An illustration, not a specific project.',
  examplesTitle: 'Where I used it',
  // Examples come from each project's code, history and pull requests.
  areas: [
    {
      name: 'UI/UX & Design Systems',
      description:
        'Translating ideas into cohesive digital experiences through responsive layouts, reusable components, typography, and intentional interaction design.',
      tools: ['shadcn/ui', 'Design Tokens', 'Responsive Design', 'Accessibility'],
      button: { label: 'Book now', facts: [['Height', '44 px'], ['Corners', '10 px'], ['Color', 'Copper']] },
      examples: [
        { project: 'legacy-leaders-7', detail: 'original redesign concept' },
        { project: 'portfolio-2', detail: 'design tokens for two themes' },
      ],
    },
    {
      name: 'Frontend Development',
      description: 'Creating responsive, component-driven interfaces with an emphasis on usability, visual consistency, and maintainability.',
      tools: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'HTML/CSS'],
      button: { label: 'Book now', facts: [['Component', 'Button'], ['States', 'Hover, focus, press'], ['On press', 'Send the booking']] },
      examples: [
        { project: 'liquid-mirror', detail: 'service tabs, booking cart and date picker' },
        { project: 'legacy-leaders-7', detail: 'story, process and video sections' },
      ],
    },
    {
      name: 'Backend & Databases',
      description: 'Building application logic, RESTful APIs, and database features that connect interfaces with meaningful functionality.',
      tools: ['Node.js', 'PostgreSQL', 'MySQL', 'MongoDB', 'REST APIs'],
      button: { label: 'Booked', facts: [['Request', 'POST /api/bookings'], ['Database', '1 new row'], ['Response', '201 Created']] },
      examples: [
        { project: 'liquid-mirror', detail: 'Square checkout and inquiry APIs' },
        { project: 'era-lms', detail: 'database work for the student Showcase' },
      ],
    },
    {
      name: 'Development Practices',
      description: 'Emphasizing organized code, version control, documentation, iterative improvement, and collaborative problem-solving.',
      tools: ['Git', 'GitHub', 'Testing', 'Code Review', 'Deployment'],
      button: { label: 'Book now', facts: [['Tests', 'Passed'], ['Code review', 'Approved'], ['Deployment', 'Live']] },
      examples: [
        { project: 'era-lms', detail: 'pull requests and code review with a team' },
        { project: 'dark-horde', detail: 'automated tests and releases' },
      ],
    },
  ] satisfies { name: string; description: string; tools: string[]; button: { label: string; facts: [label: string, value: string][] }; examples: { project: ProjectId; detail: string }[] }[],
};
