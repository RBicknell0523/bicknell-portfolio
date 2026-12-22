import type { ProjectId } from './projects';

/*
  Professional experience. Wording approved by Robert on 2026-12-18 (docs/portfolio-2/approved-copy.md).
  Teaching figures confirmed the same day. ERA Solutions title, program and dates: Robert, 2026-12-21, matching the offer letter.
  The ERA Solutions role is ongoing: check its figures before each release.
*/
export type Role = {
  id: string;
  organization: string;
  title: string;
  dates: string;
  /** Only for roles that are part of a formal program. */
  program?: string;
  /** When the current title began, if later than the first day with the organization. */
  since?: string;
  /** How the time with the organization divides up. */
  history?: string;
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
    // The official title. "Full-Stack Developer" stays the professional identity in the hero and page title.
    title: 'Software Developer Apprentice',
    dates: 'June 2026 – Present',
    program: 'Registered Apprenticeship Program',
    since: 'October 2026 – Present',
    history: 'Apprentice since October 2026. Contractor from June to October 2026.',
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

/** Exact titles and issuer, as Robert typed them on 2026-12-21. Certifications and course completions stay separate. */
export const certificates = [
  {
    title: 'Certifications',
    issuer: 'Issued by the Coalition of Information Technology Businesses (CoITB)',
    items: [
      'HTML & CSS Professional Designer',
      'Professional JavaScript Developer',
      'Certified ReactJS Framework Developer',
      'Certified MySQL Backend Developer',
      'Professional Python Developer',
    ],
  },
  {
    title: 'Courses completed',
    issuer: undefined,
    items: [
      'HTML & CSS Professional Designer Course',
      'Professional JavaScript Developer Course',
      'ReactJS Framework Developer Course',
      'MySQL Backend Developer Course',
      'Professional Python Developer Course',
    ],
  },
] as const;
