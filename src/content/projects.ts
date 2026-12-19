/*
  Projects. Descriptions marked "Approved" were approved by Robert on 2026-12-18 (docs/portfolio-2/approved-copy.md).
  Everything else is new wording, waiting for Robert's review. Its facts come from each project's code,
  history and pull requests, checked on 2026-12-18 (docs/portfolio-2/refinement-2.md lists the sources).
*/
export type ProjectLink = { label: string; href: string };
export type ProjectImage = { src: string; alt: string; width: number; height: number };
export type ProjectId = 'liquid-mirror' | 'era-lms' | 'legacy-leaders-7' | 'dark-horde' | 'portfolio-2';

/** A process shown step by step on phone screens. Steps with several screens get a switch between them. */
export type Walkthrough = {
  title: string;
  steps: readonly {
    title: string;
    text: string;
    /** Names the switch for screen readers. Needed with more than one screen. */
    switchLabel?: string;
    screens: readonly { label?: string; note?: string; image: ProjectImage }[];
  }[];
};

export type Project = {
  id: ProjectId;
  title: string;
  description: string;
  /** What Robert did, one item per line. */
  part: readonly string[];
  link?: ProjectLink;
  /** A real screenshot. */
  image: ProjectImage;
  /** Large projects only: a second real screen, shown in front of the first. */
  front?: ProjectImage;
  /** Listed in the case study. */
  features?: readonly { name: string; detail: string }[];
  caseStudy: {
    type: string;
    tools: readonly string[];
    /** Adds work.aiLabel to the end of "Built with". True when the project's commits credit an AI co-author. */
    aiAssisted: boolean;
    status: string;
    /** The same page on a phone, shown in front of the main picture. */
    phone?: ProjectImage;
    walkthrough?: Walkthrough;
    /** "Key decisions" on solo projects; "What I built" on team projects and lists of features; its own title after a walkthrough. */
    detailsTitle: string;
    details: readonly { title: string; text: string }[];
    gallery: readonly (ProjectImage & { caption: string })[];
    /** Credits or limits the reader should know. */
    note?: string;
    links?: readonly ProjectLink[];
  };
};

export type ArchiveProject = {
  title: string;
  description: string;
  type: string;
  tools: readonly string[];
  href: string;
};

export const work = {
  // Approved.
  intro:
    'A selection of client, team, and independent projects that reflect my technical skills and approach to solving problems. Each was built with a defined purpose.',
  partTitle: 'My part',
  archiveTitle: 'Earlier projects',
  /** Said once for the whole section. Each case study then lists aiLabel under "Built with". */
  aiNote: 'I use AI-assisted development on these projects. Each case study shows my part in the work.',
  aiLabel: 'AI-assisted development',
} as const;

const screen = (file: string, alt: string, width = 1600, height = 1000): ProjectImage => ({ src: `/images/projects/${file}.webp`, alt, width, height });

const phone = (name: string, alt: string) => screen(`liquid-mirror-phone-${name}`, alt, 780, 1688);

/** In page order: the first three are large, the rest are cards. */
export const projects: readonly Project[] = [
  {
    id: 'liquid-mirror',
    title: 'Liquid Mirror Auto Spa',
    description: 'A website for a veteran-owned auto detailing business. Customers compare services, pick a time, and book in one place.',
    part: ['Design and full build', 'Booking cart with date and time picker', 'Deposit checkout with Square'],
    link: { label: 'Visit the site', href: 'https://www.liquidmirrorautospa.com' },
    image: screen('liquid-mirror', 'Liquid Mirror Auto Spa homepage: the headline "Mirror finish. Every time." on black, above a chrome and blue wave.', 2400, 1500),
    front: screen('liquid-mirror-booking-panel', 'The booking cart: vehicle size, one chosen service, the total, and a button to choose a date and time.', 424, 1000),
    caseStudy: {
      type: 'Business website, solo project',
      tools: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Square', 'Vitest'],
      aiAssisted: true,
      status: 'Online',
      phone: phone('home', 'The same homepage on a phone.'),
      walkthrough: {
        title: 'One booking, start to finish',
        steps: [
          {
            title: 'Pick a service',
            text: 'Each service says what it includes, with a price for every vehicle size.',
            screens: [{ image: phone('service', 'The Signature Wash details: what it includes, and a price for each of three vehicle sizes.') }],
          },
          {
            title: 'See the total',
            text: 'The cart adds everything up for that vehicle. It shows the deposit before the customer picks a time.',
            screens: [{ image: phone('cart', 'The booking cart: Sedan chosen, one Signature Wash, a $90 total, and a note about the $15 deposit.') }],
          },
          {
            title: 'Choose a time',
            text: 'The calendar only offers times the business works.',
            switchLabel: 'Kind of day',
            screens: [
              { label: 'Weekday', note: 'Evenings: 5:00 PM and 6:00 PM', image: phone('weekday', 'The calendar with a Wednesday chosen. Two times are offered: 5:00 PM and 6:00 PM.') },
              { label: 'Weekend', note: 'Full days: 8:00 AM to 4:00 PM', image: phone('weekend', 'The calendar with a Saturday chosen. Nine times are offered, from 8:00 AM to 4:00 PM.') },
            ],
          },
          {
            title: "Pay on Square's own page",
            text: 'The server creates a payment link for the deposit and sends the customer to Square. Card details never pass through the site, and the access key never reaches the browser.',
            screens: [{ image: phone('confirm', 'The calendar with Saturday at 10:00 AM chosen, and the Confirm Booking button ready.') }],
          },
        ],
      },
      detailsTitle: 'Behind the booking',
      details: [
        {
          title: 'Inquiries in a spreadsheet',
          text: 'The contact form adds each inquiry to a Google Sheet. Its address stays on the server.',
        },
        {
          title: 'Tests for the parts that matter',
          text: 'Automated tests cover the services, booking cart, calendar, contact form and checkout.',
        },
      ],
      gallery: [],
      links: [{ label: 'View the code', href: 'https://github.com/RBicknell0523/liquid-mirror-auto-spa' }],
    },
  },
  {
    id: 'era-lms',
    title: 'ERA Solutions LMS',
    description: 'A learning management system for ERA Solutions. I work on its next version with the development team.',
    part: ['Student Showcase for sharing projects', 'Staff screens for reviewing them', 'Lesson access after a course ends'],
    image: screen('era-lms-review', 'The staff review queue in the learning management system: a sample student project with Approve, Send back with a note and Hide.', 1040, 650),
    front: screen('era-lms-public-panel', "The student's public Showcase switch, with a list of what visitors see and what they never see.", 260, 351),
    caseStudy: {
      type: 'Team project at ERA Solutions',
      tools: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Prisma', 'PostgreSQL'],
      aiAssisted: true,
      status: 'In development. Student Showcase merged, the other two in review',
      detailsTitle: 'What I built',
      details: [
        {
          title: 'Student Showcase',
          text: 'Students add, edit and submit projects from their profile. The page lists exactly what visitors will see, and what they never will.',
        },
        {
          title: 'Staff review',
          text: 'Staff approve a project or send it back with a note. The student gets an email either way.',
        },
        {
          title: 'Lesson access after a course',
          text: 'A school chooses how long students can open finished lessons. Students see the date in advance, and a clear message once access ends.',
        },
      ],
      gallery: [
        { ...screen('era-lms-showcase', 'A sample student profile: a switch for the public Showcase, what visitors see, and a list of projects.', 1040, 650), caption: 'Student profile' },
        { ...screen('era-lms-classes', 'Class settings: two sample classes, each with a checkbox to show it on the public Showcase.', 1040, 650), caption: 'Class visibility' },
      ],
      note: "Screens show sample students. The platform, its design system and the original Showcase design are the team's work.",
    },
  },
  {
    id: 'legacy-leaders-7',
    title: 'Legacy Leaders 7',
    // Approved.
    description:
      'A collaborative client website redesign focused on translating stakeholder requirements into a cohesive, responsive digital experience using modern frontend technologies.',
    part: ['Original redesign concept', 'Story, process, footer and video sections', 'Accessibility, SEO and speed fixes'],
    link: { label: 'Visit the site', href: 'https://legacy-leaders-7.vercel.app' },
    image: screen('legacy-leaders-7', 'Legacy Leaders 7 homepage: the headline "Build a future that lasts" beside a portrait of the two founders, on black and purple.'),
    front: screen('legacy-leaders-7-process', 'The process section: three steps, talk, compare and plan, along a rising line that ends in the outline of a house.'),
    caseStudy: {
      type: 'Client website, team of three',
      tools: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
      aiAssisted: true,
      status: 'Online, still in development',
      detailsTitle: 'What I built',
      details: [
        {
          title: 'The concept',
          text: 'I designed a separate concept project first. Its story, process, footer and photo sections then moved into the live site.',
        },
        {
          title: 'The video section',
          text: "The client's own YouTube Shorts sit in one simple row, above a grid of event photos.",
        },
        {
          title: 'Fixes from testing',
          text: 'I fixed issues found by Lighthouse and code review: phone links, search engine files, security headers, headings and mobile speed.',
        },
      ],
      gallery: [
        { ...screen('legacy-leaders-7-process', 'The process section: three steps, talk, compare and plan, along a rising line that ends in the outline of a house.'), caption: 'Process section' },
        { ...screen('legacy-leaders-7-story', "The story section: the founders' story on the left and their portraits and biographies on the right."), caption: 'Story section' },
      ],
    },
  },
  {
    id: 'dark-horde',
    title: 'Dark Horde',
    // Approved.
    description:
      'A World of Warcraft addon built in Lua for a guild, combining in-game interface design, feature development, automated testing, and a structured release process.',
    part: ['Interface design', 'Feature development', 'Testing and release process'],
    image: screen('dark-horde', 'The Dark Horde guild bank: a list of items with icons and counts, beside the gold total and slots used. The menu on the left lists every screen.'),
    features: [
      { name: 'Guild', detail: 'Roster, member pages and activity' },
      { name: 'The hunt', detail: 'Kill tracking and bounties' },
      { name: 'Marks', detail: 'Points, ranks and a guild shop' },
      { name: 'Workshop', detail: 'Crafting orders and the guild bank' },
      { name: 'Events', detail: 'Raids, calendar and sign-ups' },
      { name: 'Officers', detail: 'Recruiting, promotions and problem reports' },
    ],
    caseStudy: {
      type: 'Game addon for a guild',
      tools: ['Lua', 'GitHub Actions'],
      aiAssisted: true,
      status: 'Version 2.1.0, still in development',
      detailsTitle: 'What I built',
      details: [
        {
          title: 'One window for the guild',
          text: 'The roster, guild bank, crafting orders, raids and officer tools open from one place in the game.',
        },
        {
          title: 'Problem reports inside the game',
          text: 'Members report a problem and see everything that will be sent with it. Officers answer in the same window, and the member is told when it is fixed.',
        },
        {
          title: 'Safer releases',
          text: 'Proposed changes run automated tests. Each release has a changelog, and members see what changed after they update.',
        },
      ],
      gallery: [
        { ...screen('dark-horde-crafts', 'The crafts screen: filters above a list of recipes, each with its profession, skill level and a Request button.'), caption: 'Recipes and craft requests' },
        { ...screen('dark-horde-report', 'The problem report form: where it happened, what went wrong, how often, and a list of everything sent with the report.'), caption: 'Problem report' },
      ],
      note: 'Player names are hidden in these screens.',
    },
  },
  {
    id: 'portfolio-2',
    title: 'Portfolio 2.0',
    // Approved.
    description:
      'A personal portfolio redesign exploring the intersection of frontend architecture, cinematic interaction design, reusable design systems, and accessibility.',
    part: ['Creative direction and content', 'Design system for two themes', 'Browser and accessibility testing'],
    image: screen('portfolio-2', 'The Portfolio 2.0 homepage in its dark theme: a large headline, "Driven by curiosity", with wide copper ribbons sweeping behind it.'),
    caseStudy: {
      type: 'Personal website, solo project',
      tools: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'WebGL', 'Playwright'],
      aiAssisted: true,
      status: 'In development',
      detailsTitle: 'Key decisions',
      details: [
        {
          title: 'Direction',
          text: 'I compared several working prototypes, chose one, then pushed it toward deeper black and more metallic copper.',
        },
        {
          title: 'Text before effects',
          text: 'The headline shows first and the copper ribbons start after it. Motion can be paused, and it stays still for visitors who ask for reduced motion.',
        },
        {
          title: 'Two themes, one system',
          text: 'Dark and light share the same components. A script checks that text and control colors have enough contrast in both.',
        },
        {
          title: 'Tested in three browsers',
          text: 'Automated tests run in Chromium, Firefox and WebKit, including keyboard and accessibility checks.',
        },
      ],
      gallery: [
        { ...screen('portfolio-2-light', 'The same homepage in its light theme: dark lettering on warm paper, with deeper copper.'), caption: 'Light theme' },
        { ...screen('portfolio-2-capabilities', 'The capabilities section: four skill areas beside a diagram of a web application.'), caption: 'Capabilities diagram' },
      ],
      links: [{ label: 'View the code', href: 'https://github.com/RBicknell0523/bicknell-portfolio' }],
    },
  },
];

export const featuredProjects = projects.slice(0, 3);
export const cardProjects = projects.slice(3);

/** Descriptions approved. */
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
      'A website for a fictional café, focused on responsive layouts, visual presentation, and JavaScript-driven interactions.',
    type: 'Solo project',
    tools: ['HTML', 'CSS', 'JavaScript', 'Vite'],
    href: 'https://github.com/RBicknell0523/Coffee-Website-Bicknell',
  },
  {
    title: 'Barber Shop Website',
    description:
      'A responsive small-business website built with HTML, CSS, and JavaScript, with a service-oriented interface.',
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
