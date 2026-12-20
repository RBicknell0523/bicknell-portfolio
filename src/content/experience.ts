import type { ProjectId } from './projects';

/*
  Professional experience. Wording approved by Robert on 2026-12-18 (docs/portfolio-2/approved-copy.md).
  Dates, the apprenticeship and the teaching figures were confirmed by Robert the same day.
  The ERA Solutions role is ongoing: check its figures before each release.
*/
export type Role = {
  id: string;
  organization: string;
  title: string;
  dates: string;
  /** Only for roles that are part of a formal program. */
  program?: string;
  focus?: readonly string[];
  /** For roles with separate kinds of work: one entry each, in place of focus and description. */
  duties?: readonly { name: string; text: string; project?: ProjectId }[];
  figures: readonly { value: string; label: string }[];
  description?: string;
};

export const roles: readonly Role[] = [
  {
    id: 'era-solutions',
    organization: 'ERA Solutions',
    // Robert, 2026-12-19: a full-stack developer who is in an apprenticeship program, so the program has its own line.
    title: 'Full-Stack Developer',
    dates: 'June 2026 – Present',
    program: 'U.S. Department of Labor apprenticeship',
    figures: [
      { value: '100+', label: 'Students instructed' },
      { value: '12', label: 'Classes instructed' },
    ],
    // The approved sentences, split by the approved focus areas.
    duties: [
      {
        name: 'Web Development',
        text: 'Contribute features to the ERA Solutions learning management system with the development team, using pull requests and code review.',
        project: 'era-lms',
      },
      {
        name: 'Technical Instruction',
        text: 'Deliver HTML and CSS instruction, develop educational materials, and support Soldiers pursuing technical training and professional certification.',
      },
      {
        name: 'Military Outreach',
        text: 'Serve as a liaison between military leadership, prospective students, and ERA Academy stakeholders.',
      },
    ],
  },
  {
    id: 'us-army',
    organization: 'United States Army',
    title: 'Noncommissioned Officer / Medical Supervisor',
    dates: 'September 2019 – January 2026',
    focus: ['Leadership', 'Operations', 'Personnel Development'],
    figures: [
      { value: '500+', label: 'Allied military personnel trained and mentored' },
      { value: '$500K+', label: 'Equipment and resources managed' },
    ],
    description:
      'Led medical and operational teams in demanding environments, balancing personnel development, logistics, resource accountability, and operational responsibilities. Developed a leadership approach centered on communication, adaptability, and ownership.',
  },
];

export const education = {
  title: 'Education',
  school: 'ERA Academy',
  program: 'Full-Stack Web Development',
  dates: 'February 2026 – July 2026',
  status: 'All courses completed',
  description:
    'Completed full-stack web development training encompassing frontend and backend development, database design, API integration, and responsive web applications. Applied these concepts through coursework, practical development projects, and technical assessments.',
} as const;

/** Exact titles from the certificates. Certifications and course completions stay separate. */
export const certificates = [
  {
    title: 'Certifications',
    items: ['Certified MySQL Backend Developer', 'Certified ReactJS Framework Developer', 'COITB Professional Python Developer'],
  },
  { title: 'Courses completed', items: ['HTML & CSS Design Course', 'Professional JavaScript Course'] },
] as const;
