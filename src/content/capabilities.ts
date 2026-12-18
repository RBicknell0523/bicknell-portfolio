/*
  Technical capabilities. Intro, areas, descriptions and tools approved by Robert on 2026-12-18
  (docs/portfolio-2/approved-copy.md): use them as written. The diagram words are interface labels.
*/
/** Ids of featured projects (projects.ts). Examples come from each project's code and history. */
type ProjectId = 'legacy-leaders-7' | 'dark-horde' | 'portfolio-2';

export type DiagramNode = 'browser' | 'ui' | 'api' | 'database' | 'repository' | 'deploy';

export const diagramLabels: Record<DiagramNode, { name: string; detail: string }> = {
  browser: { name: 'Browser', detail: 'HTML, CSS' },
  ui: { name: 'Next.js UI', detail: 'React' },
  api: { name: 'API route', detail: 'Node.js, REST' },
  database: { name: 'Database', detail: 'MySQL, MongoDB' },
  repository: { name: 'Git repository', detail: 'GitHub' },
  deploy: { name: 'Build and deploy', detail: 'Testing' },
};

export const capabilities = {
  intro:
    'My technical foundation spans frontend development, backend concepts, and database management. I approach technology as a means of solving problems, selecting tools based on the requirements of a project rather than simply following trends.',
  hint: 'Select an area to see the parts of a web app it covers.',
  diagramTitle: 'How a typical web application fits together',
  diagramDescription:
    'The browser sends a request to a Next.js interface, which calls an API route, which queries a database. Code moves from a Git repository through build and deploy to the running application.',
  diagramNote: 'An illustration, not a specific project.',
  examplesTitle: 'Where I used it',
  areas: [
    {
      name: 'Frontend Development',
      description: 'Creating responsive, component-driven interfaces with an emphasis on usability, visual consistency, and maintainability.',
      tools: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'HTML/CSS'],
      covers: ['browser', 'ui'],
      examples: [
        { project: 'legacy-leaders-7', detail: 'story, process and video sections' },
        { project: 'portfolio-2', detail: 'reusable section and motion components' },
      ],
    },
    {
      name: 'Backend & Databases',
      description: 'Working with application logic, RESTful APIs, and databases to connect interfaces with meaningful functionality.',
      tools: ['Node.js', 'MySQL', 'MongoDB', 'REST APIs'],
      covers: ['api', 'database'],
      examples: [{ project: 'portfolio-2', detail: 'contact form API with server-side checks' }],
    },
    {
      name: 'UI/UX & Design Systems',
      description:
        'Translating ideas into cohesive digital experiences through responsive layouts, reusable components, typography, and intentional interaction design.',
      tools: ['shadcn/ui', 'Design Tokens', 'Responsive Design', 'Accessibility'],
      covers: ['ui'],
      examples: [
        { project: 'legacy-leaders-7', detail: 'original redesign concept' },
        { project: 'dark-horde', detail: 'in-game interface design' },
      ],
    },
    {
      name: 'Development Practices',
      description: 'Emphasizing organized code, version control, documentation, iterative improvement, and collaborative problem-solving.',
      tools: ['Git', 'GitHub', 'Testing', 'Code Review', 'Deployment'],
      covers: ['repository', 'deploy'],
      examples: [
        { project: 'dark-horde', detail: 'automated tests and releases' },
        { project: 'portfolio-2', detail: 'browser and accessibility tests' },
      ],
    },
  ] satisfies { name: string; description: string; tools: string[]; covers: DiagramNode[]; examples: { project: ProjectId; detail: string }[] }[],
};
