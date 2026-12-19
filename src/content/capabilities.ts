/*
  Technical capabilities. Intro, areas, descriptions and tools approved by Robert on 2026-12-18
  (docs/portfolio-2/approved-copy.md): use them as written. The diagram words are interface labels.
*/
import type { ProjectId } from './projects';

export type DiagramNode = 'browser' | 'ui' | 'api' | 'database' | 'repository' | 'deploy';

export const diagramLabels: Record<DiagramNode, { name: string; detail: string }> = {
  browser: { name: 'Browser', detail: 'HTML, CSS' },
  ui: { name: 'Next.js UI', detail: 'React' },
  api: { name: 'API route', detail: 'Node.js, REST' },
  database: { name: 'Database', detail: 'SQL, NoSQL' },
  repository: { name: 'Git repository', detail: 'GitHub' },
  deploy: { name: 'Build and deploy', detail: 'Testing' },
};

export const capabilities = {
  intro:
    'My technical work spans frontend development, backend development, and databases. I approach technology as a means of solving problems, selecting tools based on the requirements of a project rather than simply following trends.',
  hint: 'Select an area to see the parts of a web app it covers.',
  diagramTitle: 'How a typical web application fits together',
  diagramDescription:
    'The browser sends a request to a Next.js interface, which calls an API route, which queries a database. Code moves from a Git repository through build and deploy to the running application.',
  diagramNote: 'An illustration, not a specific project.',
  examplesTitle: 'Where I used it',
  /** On each row of the list, from 1024px. */
  show: 'Show in diagram',
  shown: 'In the diagram',
  // Examples come from each project's code, history and pull requests.
  areas: [
    {
      name: 'Frontend Development',
      description: 'Creating responsive, component-driven interfaces with an emphasis on usability, visual consistency, and maintainability.',
      tools: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'HTML/CSS'],
      covers: ['browser', 'ui'],
      examples: [
        { project: 'liquid-mirror', detail: 'service tabs, booking cart and date picker' },
        { project: 'legacy-leaders-7', detail: 'story, process and video sections' },
      ],
    },
    {
      name: 'Backend & Databases',
      description: 'Building application logic, RESTful APIs, and database features that connect interfaces with meaningful functionality.',
      tools: ['Node.js', 'PostgreSQL', 'MySQL', 'MongoDB', 'REST APIs'],
      covers: ['api', 'database'],
      examples: [
        { project: 'liquid-mirror', detail: 'Square checkout and inquiry APIs' },
        { project: 'era-lms', detail: 'database work for the student Showcase' },
      ],
    },
    {
      name: 'UI/UX & Design Systems',
      description:
        'Translating ideas into cohesive digital experiences through responsive layouts, reusable components, typography, and intentional interaction design.',
      tools: ['shadcn/ui', 'Design Tokens', 'Responsive Design', 'Accessibility'],
      covers: ['ui'],
      examples: [
        { project: 'legacy-leaders-7', detail: 'original redesign concept' },
        { project: 'portfolio-2', detail: 'design tokens for two themes' },
      ],
    },
    {
      name: 'Development Practices',
      description: 'Emphasizing organized code, version control, documentation, iterative improvement, and collaborative problem-solving.',
      tools: ['Git', 'GitHub', 'Testing', 'Code Review', 'Deployment'],
      covers: ['repository', 'deploy'],
      examples: [
        { project: 'era-lms', detail: 'pull requests and code review with a team' },
        { project: 'dark-horde', detail: 'automated tests and releases' },
      ],
    },
  ] satisfies { name: string; description: string; tools: string[]; covers: DiagramNode[]; examples: { project: ProjectId; detail: string }[] }[],
};
