/*
  Selected work. Headings and descriptions approved by Robert on 2026-12-18 (docs/portfolio-2/approved-copy.md).
  The facts (type, part, tools, status) come from each project's code and history, checked the same day.
*/
export type ProjectLink = { label: string; href: string };

export type FeaturedProject = {
  id: string;
  title: string;
  description: string;
  type: string;
  /** What Robert did, one item per line. Leave out on solo projects. */
  part?: readonly string[];
  tools: readonly string[];
  /** Shows work.aiNote. True when the project's commits credit an AI co-author. */
  aiAssisted: boolean;
  status: string;
  link?: ProjectLink;
  /** A real screenshot, 1600 by 1000. Projects without one show their feature list in its place. */
  image?: { src: string; alt: string };
  features?: readonly { name: string; detail: string }[];
};

export type ArchiveProject = {
  title: string;
  description: string;
  type: string;
  tools: readonly string[];
  href: string;
};

export const work = {
  intro:
    'A selection of projects that reflect my development journey, technical interests, and approach to solving problems. Each represents an opportunity to explore new ideas, refine my skills, and create something with a defined purpose.',
  archiveTitle: 'Earlier projects',
  aiNote: 'Built with AI-assisted development',
} as const;

export const featuredProjects: readonly FeaturedProject[] = [
  {
    id: 'legacy-leaders-7',
    title: 'Legacy Leaders 7',
    description:
      'A collaborative client website redesign focused on translating stakeholder requirements into a cohesive, responsive digital experience using modern frontend technologies.',
    type: 'Client website, team of three',
    part: ['Original redesign concept', 'Story, process, footer and video sections', 'Accessibility, SEO and speed fixes'],
    tools: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
    aiAssisted: true,
    status: 'Online, still in development',
    link: { label: 'Visit the site', href: 'https://legacy-leaders-7.vercel.app' },
    image: {
      src: '/images/projects/legacy-leaders-7.webp',
      alt: 'Legacy Leaders 7 homepage: the headline "Build a future that lasts" beside a portrait of the two founders, on black and purple.',
    },
  },
  {
    id: 'dark-horde',
    title: 'Dark Horde',
    description:
      'A World of Warcraft addon project involving Lua development, in-game interface design, feature implementation, and an evolving approach to software maintenance and release management.',
    type: 'Game addon for a guild',
    part: ['Interface design', 'Feature development', 'Testing and release process'],
    tools: ['Lua', 'GitHub Actions'],
    aiAssisted: true,
    status: 'Version 2.1.0, still in development',
    features: [
      { name: 'Guild', detail: 'Roster, member pages and activity' },
      { name: 'The hunt', detail: 'Kill tracking and bounties' },
      { name: 'Marks', detail: 'Points, ranks and a guild shop' },
      { name: 'Workshop', detail: 'Crafting orders and the guild bank' },
      { name: 'Events', detail: 'Raids, calendar and sign-ups' },
      { name: 'Officers', detail: 'Recruiting, promotions and problem reports' },
    ],
  },
  {
    id: 'portfolio-2',
    title: 'Portfolio 2.0',
    description:
      'A personal portfolio redesign exploring the intersection of frontend architecture, cinematic interaction design, reusable design systems, and accessibility.',
    type: 'Personal website',
    tools: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'WebGL', 'Playwright'],
    aiAssisted: true,
    status: 'In development',
    link: { label: 'View the code', href: 'https://github.com/RBicknell0523/bicknell-portfolio' },
    image: {
      src: '/images/projects/portfolio-2.webp',
      alt: 'The Portfolio 2.0 design system: its dark and light colour palettes side by side, with measured contrast values.',
    },
  },
];

export const archiveProjects: readonly ArchiveProject[] = [
  {
    title: 'Warriors Blood Coffee',
    description:
      'A collaborative React project exploring component-driven development and responsive interface design through a coffee brand website.',
    type: 'Team project',
    tools: ['React', 'JavaScript', 'Vite', 'CSS'],
    href: 'https://github.com/joshuasilvazero-source/warriors-blood-coffee-silva',
  },
  {
    title: 'The Beans Place',
    description:
      'A foundational web development project focused on responsive layouts, visual presentation, and JavaScript-driven interactions for a fictional café.',
    type: 'Solo project',
    tools: ['HTML', 'CSS', 'JavaScript', 'Vite'],
    href: 'https://github.com/RBicknell0523/Coffee-Website-Bicknell',
  },
  {
    title: 'Barber Shop Website',
    description:
      'A responsive small-business website exploring the fundamentals of HTML, CSS, JavaScript, and service-oriented interface design.',
    type: 'Solo project',
    tools: ['HTML', 'CSS', 'JavaScript'],
    href: 'https://github.com/RBicknell0523/Salon-Site-Bicknell',
  },
  {
    title: 'Salon Site',
    description: 'An iterative development project exploring more dynamic frontend behavior and JavaScript-driven user interactions.',
    type: 'Solo project',
    tools: ['HTML', 'CSS', 'JavaScript'],
    href: 'https://github.com/RBicknell0523/Salon-Site2-Bicknell',
  },
];
