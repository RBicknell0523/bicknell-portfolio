/*
  Projects. Descriptions marked "Approved" were approved by Robert on 2026-12-18 (docs/portfolio-2/approved-copy.md).
  Everything else is new wording, waiting for Robert's review. Its facts come from each project's code,
  history and pull requests (sources: docs/portfolio-2/refinement-2.md and phase-04.md).
  ERA Solutions LMS: describe what the platform is and does. Its code is private, so nothing about how it works (Robert, 2026-12-19).
*/
export type ProjectLink = { label: string; href: string };
export type ProjectImage = { src: string; alt: string; width: number; height: number };
export type ProjectId = 'liquid-mirror' | 'era-lms' | 'legacy-leaders-7' | 'dark-horde' | 'portfolio-2';

type Step = { title: string; text: string };

/** One part of a case study, under its own heading. CaseSections.tsx has a component for each kind. */
export type CaseSection = { title: string } & (
  | {
      /** A process on one phone. Steps with several screens get a switch between them. */
      kind: 'walkthrough';
      steps: readonly (Step & {
        /** Names the switch for screen readers. Needed with more than one screen. */
        switchLabel?: string;
        screens: readonly { label?: string; note?: string; image: ProjectImage }[];
      })[];
    }
  /** Two people's phones. The one each step is about comes forward. */
  | { kind: 'sides'; steps: readonly (Step & { side: string; image: ProjectImage })[] }
  /** One phone and a switch between its states. */
  | { kind: 'states'; text: string; switchLabel: string; states: readonly { label: string; note: string; image: ProjectImage }[]; note?: string }
  /** Two pictures in one frame with a line to drag between them. ends names the left and the right one. */
  | { kind: 'compare'; text: string; sliderLabel: string; ends: readonly [string, string]; switchLabel?: string; pairs: readonly { label?: string; images: readonly [ProjectImage, ProjectImage] }[] }
  /** One window the view moves around in. view: [zoom, how far right 0-1, how far down 0-1]. */
  | { kind: 'camera'; steps: readonly { title: string; text?: string; areas?: readonly { name: string; detail: string }[]; image: ProjectImage; view: readonly [number, number, number] }[]; note?: string }
  /** Numbered steps along a line. */
  | { kind: 'line'; steps: readonly Step[] }
  /** Cards that slide over each other. */
  | { kind: 'deck'; text: string; cards: readonly (Step & { mark?: string; image: ProjectImage })[] }
  | { kind: 'points'; text?: string; items: readonly (Step & { list?: readonly string[] })[] }
  /** One real problem, what was decided and what came of it. facts: the two sides of it, shown large. */
  | { kind: 'challenge'; facts?: readonly { label: string; value: string }[]; parts: readonly { label: string; text: string }[] }
);

export type Project = {
  id: ProjectId;
  title: string;
  description: string;
  /** What Robert did, one item per line, for the homepage. The case study has contributions instead. */
  part: readonly string[];
  link?: ProjectLink;
  /** A real screenshot. */
  image: ProjectImage;
  /** Large projects only: shown on the homepage instead of image. */
  homeImage?: ProjectImage;
  /** Large projects only: a second real screen, shown in front of the first. */
  front?: ProjectImage;
  caseStudy: {
    /** Also shown on the homepage. */
    type: string;
    role: string;
    /** Why the project exists and what it had to do. */
    purpose: string;
    /** What Robert did, in full. Each starts with a verb that says how much of it was Robert's. */
    contributions: readonly string[];
    tools: readonly string[];
    /** Adds work.aiLabel to the end of "Built with". True when the project's commits credit an AI co-author. */
    aiAssisted: boolean;
    status: string;
    /** The same page on a phone, shown in front of the main picture. */
    phone?: ProjectImage;
    sections: readonly CaseSection[];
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
  partTitle: 'My contributions',
  purposeTitle: 'The purpose',
  moreTitle: 'More projects',
  contactLabel: 'Contact me',
  archiveTitle: 'Earlier projects',
  /** Said once for the whole section. Each case study then lists aiLabel under "Built with". */
  aiNote: 'I use AI-assisted development on these projects. Each case study shows my contributions.',
  aiLabel: 'AI-assisted development',
} as const;

const screen = (file: string, alt: string, width = 1600, height = 1000): ProjectImage => ({ src: `/images/projects/${file}.webp`, alt, width, height });

const phone = (name: string, alt: string) => screen(`liquid-mirror-phone-${name}`, alt, 780, 1688);
const lms = (name: string, alt: string) => screen(`era-lms-phone-${name}`, alt, 390, 822);

const guildBank = screen('dark-horde', 'The Dark Horde guild bank: a list of items with icons and counts, beside the gold total and slots used. The menu on the left lists every screen.', 1744, 1090);
const homeDark = screen('portfolio-2', 'The Portfolio 2.0 homepage in its dark theme: a large headline, "Driven by curiosity", with wide copper ribbons sweeping behind it.', 2880, 1800);

/** In page order: the first three are large, the rest are cards. */
export const projects: readonly Project[] = [
  {
    id: 'liquid-mirror',
    title: 'Liquid Mirror Auto Spa',
    description: 'A website for a veteran-owned auto detailing business. Customers compare services, pick a time, and book in one place.',
    part: ['Design and full build', 'Booking cart with date and time picker', 'Deposit checkout with Square'],
    link: { label: 'Visit the site', href: 'https://www.liquidmirrorautospa.com' },
    image: screen('liquid-mirror', 'Liquid Mirror Auto Spa homepage: the headline "Mirror finish. Every time." on black, above a chrome and blue wave.', 2400, 1500),
    homeImage: screen('liquid-mirror-services', 'The Liquid Mirror services page: three exterior packages with prices from $60, $90 and $150, and a View Details button on each.', 2880, 1800),
    front: screen('liquid-mirror-booking-panel', 'The booking cart: vehicle size, one chosen service, the total, and a button to choose a date and time.', 424, 1000),
    caseStudy: {
      type: 'Business website, solo project',
      role: 'Designer and developer',
      purpose: 'Detailing prices change with the size of the vehicle, and appointments have to fit the hours the business works. Customers needed to see both before they book.',
      contributions: [
        'Designed and built the whole site',
        'Built the booking cart and the date and time picker',
        'Connected Square for real deposits',
        'Wrote automated tests for booking and checkout',
      ],
      tools: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Square', 'Vitest'],
      aiAssisted: true,
      status: 'Online and taking deposits',
      phone: phone('home', 'The same homepage on a phone.'),
      sections: [{
        kind: 'walkthrough',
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
      {
        kind: 'challenge',
        title: 'A fixed deposit for a changing price',
        facts: [{ label: 'Paid when booking', value: '$15' }, { label: 'Paid in person', value: 'The rest' }],
        parts: [
          { label: 'Problem', text: 'The final price can change with the condition of the vehicle, so the site could not charge the full amount up front.' },
          { label: 'Decision', text: 'I chose a flat deposit. It holds the time, and the customer pays the rest at the appointment.' },
          { label: 'Result', text: 'The booking request is sent before the payment page opens. If that page cannot open, the business still has the request.' },
        ],
      },
      {
        kind: 'points',
        title: 'Behind the booking',
        items: [
        {
          title: 'Inquiries in a spreadsheet',
          text: 'The contact form adds each inquiry to a Google Sheet. Its address stays on the server.',
        },
        {
          title: 'Tests for the parts that matter',
          text: 'Automated tests cover the services, booking cart, calendar, contact form and checkout.',
        },
      ],
      }],
      links: [{ label: 'View the code', href: 'https://github.com/RBicknell0523/liquid-mirror-auto-spa' }],
    },
  },
  {
    id: 'era-lms',
    title: 'ERA Solutions LMS',
    description: 'A learning management system for ERA Solutions. I work on its next version with the development team.',
    part: ['Student Showcase for sharing projects', 'Staff screens for reviewing them', 'Lesson access after a course ends'],
    image: screen('era-lms', 'A sample student profile in the learning management system: the public Showcase switch, what visitors see, and a project waiting for staff to check it.', 2840, 1775),
    front: screen('era-lms-lesson-panel', 'A finished lesson on a phone, with the date its class ended and the date its lessons close.', 1170, 1580),
    caseStudy: {
      type: 'Team project at ERA Solutions',
      role: 'Developer',
      purpose: "ERA Academy teaches developer courses. Its students and staff use one website, built and run by ERA Solutions' own developers, for learning content, assignments, student accounts and more.",
      contributions: [
        'Built the student Showcase, where students share their projects',
        'Built the staff screens for reviewing those projects',
        'Built the screens for lesson access after a course ends',
        'Tested my work and sent it to the team for review',
      ],
      tools: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Prisma', 'PostgreSQL'],
      aiAssisted: true,
      status: 'In development. Student Showcase merged, the other two in review',
      sections: [
        {
          kind: 'sides',
          title: 'One project, two sides',
          steps: [
            {
              side: 'Student',
              title: 'Share a project',
              text: 'Students add, edit and submit projects from their profile. The page lists exactly what visitors will see, and what they never will.',
              image: lms('student', 'A sample student profile on a phone: the public Showcase switch, what visitors see, and a project waiting for staff to check it.'),
            },
            {
              side: 'Staff',
              title: 'Review it',
              text: 'Staff approve a project or send it back with a note. The student gets an email either way.',
              image: lms('queue', 'The staff review queue on a phone: a sample project with Approve and Send back with a note.'),
            },
            {
              side: 'Staff',
              title: 'Show the class',
              text: "Visitors see approved projects once the class is shown and the student's page is on.",
              image: lms('class', "A class page on a phone: its approved projects, and a note that the class isn't shown yet."),
            },
          ],
        },
        {
          kind: 'states',
          title: 'After the course ends',
          text: 'A school chooses how long students can open finished lessons.',
          switchLabel: 'Lesson state',
          states: [
            {
              label: 'Still open',
              note: 'The lesson says when the class ended, and how long it stays open.',
              image: lms('open', 'A finished lesson on a phone: the class ended June 1, and the lessons stay open until June 1, 2027.'),
            },
            {
              label: 'Closed',
              note: 'The page says when the lessons closed, and links to the grades.',
              image: lms('closed', 'A closed lesson on a phone: it was open until August 30, 2026, and grades are kept on the courses page.'),
            },
          ],
          note: "Screens show sample students. The platform, its design system and the original Showcase design are the team's work.",
        },
        {
          kind: 'points',
          title: 'Working with the team',
          items: [
            { title: 'One change at a time', text: 'Each feature is sent to the team as its own pull request, with notes on what changed and how it was tested.' },
            { title: 'Checked before review', text: 'I check each screen on phone and desktop sizes, in light and dark, and with accessibility tests.' },
          ],
        },
      ],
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
    image: screen('legacy-leaders-7', 'Legacy Leaders 7 homepage: the headline "Build a future that lasts" beside a portrait of the two founders, on black and purple.', 2880, 1800),
    front: screen('legacy-leaders-7-process', 'The process section: three steps, talk, compare and plan, along a rising line that ends in the outline of a house.', 2880, 1800),
    caseStudy: {
      type: 'Client website, team of three',
      role: 'Designer and developer',
      purpose: 'Legacy Leaders 7 asks visitors to start with a conversation. The redesign had to introduce the founders, explain what happens after someone books, and work well on a phone.',
      contributions: [
        'Designed the original redesign concept',
        'Built the story, process, footer, photo and video sections',
        'Added the heading animations',
        'Fixed accessibility, search engine and speed problems',
      ],
      tools: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
      aiAssisted: true,
      status: 'Online, still in development',
      phone: screen('legacy-leaders-7-phone', 'The same homepage on a phone.', 1170, 2532),
      sections: [
        {
          kind: 'compare',
          title: 'From concept to live site',
          text: 'I designed a separate concept project first. Its story, process, footer and photo sections then moved into the live site.',
          sliderLabel: 'Show more of the concept or the live site',
          ends: ['My concept', 'Live site'],
          switchLabel: 'Section to compare',
          pairs: [
            {
              label: 'Process',
              images: [
                screen('legacy-leaders-7-concept-process', 'Concept: three steps along a rising line, under "Your plan starts with a conversation".', 2880, 1800),
                screen('legacy-leaders-7-process', 'Live site: the same three steps and rising line, now ending in the outline of a house.', 2880, 1800),
              ],
            },
            {
              label: 'Story',
              images: [
                screen('legacy-leaders-7-concept-story', "Concept: the founders' story on the left, their portraits and biographies on the right.", 2880, 1800),
                screen('legacy-leaders-7-story', 'Live site: the same story and layout in the final colors and lettering.', 2880, 1800),
              ],
            },
          ],
        },
        {
          kind: 'challenge',
          title: 'A headline that knows when to stop',
          facts: [{ label: 'Before', value: 'Never stopped' }, { label: 'After', value: 'Under 5 seconds' }],
          parts: [
            { label: 'Problem', text: 'I made one word in the headline keep changing. Accessibility rules ask for a way to pause movement like that, and it had none.' },
            { label: 'Decision', text: 'I raised it when I sent the change for review. A teammate suggested showing each word once instead of adding a pause button.' },
            { label: 'Result', text: 'The words now play once and stop on "legacy". Visitors who ask for reduced motion see a still headline.' },
          ],
        },
        {
          kind: 'points',
          title: 'What I built',
          items: [
            { title: 'The video section', text: "The client's own YouTube Shorts sit in one simple row, above a grid of event photos." },
            { title: 'Fixes from testing', text: 'Found by Lighthouse and code review.', list: ['Phone links', 'Search engine files', 'Security headers', 'Headings', 'Mobile speed'] },
          ],
        },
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
    image: guildBank,
    caseStudy: {
      type: 'Game addon for a guild',
      role: 'Designer and developer',
      purpose: 'A guild is a large group of players who share a bank, plan events and reward each other. This guild wanted its own tools in one window, with the same records on every member\'s computer.',
      contributions: [
        'Designed the window and its screens',
        'Set the rules for bounties, the guild shop and shared records',
        'Built the guild, bank, crafting, event and officer tools',
        'Set up the automated tests and the release process',
      ],
      tools: ['Lua', 'GitHub Actions'],
      aiAssisted: true,
      status: 'Version 2.1.0, still in development',
      sections: [
        {
          kind: 'camera',
          title: 'The guild in one window',
          steps: [
            { title: 'One window', text: 'The roster, guild bank, crafting orders, raids and officer tools open from one place in the game.', image: guildBank, view: [1, 0, 0] },
            {
              title: 'Six areas, one menu',
              areas: [
                { name: 'Guild', detail: 'Roster, member pages and activity' },
                { name: 'The hunt', detail: 'Kill tracking and bounties' },
                { name: 'Marks', detail: 'Points, ranks and a guild shop' },
                { name: 'Workshop', detail: 'Crafting orders and the guild bank' },
                { name: 'Events', detail: 'Raids, calendar and sign-ups' },
                { name: 'Officers', detail: 'Recruiting, promotions and problem reports' },
              ],
              image: guildBank,
              view: [1.6, 0, 0.2],
            },
            {
              title: 'Ask a crafter',
              text: 'Request opens a craft order with the recipe filled in. Nothing is ordered until the member places it.',
              image: screen('dark-horde-crafts', 'The crafts screen: filters above a list of recipes, each with its profession, skill level and a Request button.', 1744, 1090),
              view: [1.2, 1, 0.3],
            },
            {
              title: 'Report a problem',
              text: 'Members report a problem and see everything that will be sent with it. Officers answer in the same window, and the member is told when it is fixed.',
              image: screen('dark-horde-report', 'The problem report form: where it happened, what went wrong, how often, and a list of everything sent with the report.', 1744, 1090),
              view: [1.6, 0.53, 0.72],
            },
          ],
          note: 'Player names are hidden in these screens.',
        },
        {
          kind: 'challenge',
          title: 'One player, two names',
          facts: [{ label: 'In the guild list', value: 'Name Surname' }, { label: "In a member's own addon", value: 'Name' }],
          parts: [
            { label: 'Problem', text: "The game gives the same player two different names. Records didn't match, so members' professions went missing from the crafting screen." },
            { label: 'Decision', text: 'A first name is matched to a full name only when one member has it. If two members share it, the addon never guesses.' },
            { label: 'Result', text: "Saved records are repaired too. On a copy of one officer's data, 17 records were put right." },
          ],
        },
        {
          kind: 'points',
          title: 'Rules that keep it fair',
          text: 'I set the rules, and automated tests check them.',
          items: [
            { title: 'Bounties', text: 'Every kill pays. The same member killing the same enemy again within 10 minutes earns nothing extra.' },
            { title: 'The guild shop', text: 'Members can cancel a request that is still waiting. A denied request never costs points.' },
            { title: 'Signed records', text: "The addon refuses a new record that one officer sends under another officer's name." },
            { title: 'The same answer for everyone', text: "If a shop request gets two different answers, every member's addon settles on the same one." },
          ],
        },
        {
          kind: 'line',
          title: 'How a change reaches the guild',
          steps: [
            { title: 'Propose', text: 'A change is proposed for review.' },
            { title: 'Test', text: 'Automated tests run on it.' },
            { title: 'Package', text: 'The download is built and checked the same way every time.' },
            { title: 'Release', text: 'Each version has a changelog. Members see what changed after they update.' },
          ],
        },
      ],
    },
  },
  {
    id: 'portfolio-2',
    title: 'Portfolio 2.0',
    // Approved.
    description:
      'A personal portfolio redesign exploring the intersection of frontend architecture, cinematic interaction design, reusable design systems, and accessibility.',
    part: ['Creative direction and content', 'Design system for two themes', 'Browser and accessibility testing'],
    image: homeDark,
    caseStudy: {
      type: 'Personal website, solo project',
      role: 'Designer and developer',
      purpose: 'A portfolio is also a work sample. Visitors should quickly see who I am, what I build and how to reach me, without waiting for effects.',
      contributions: [
        'Chose the creative direction and wrote the content',
        'Built one design system for the dark and light themes',
        'Built the scroll stories and the copper animation',
        'Tested it in three browsers and for accessibility',
      ],
      tools: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'WebGL', 'Playwright'],
      aiAssisted: true,
      status: 'In development',
      phone: screen('portfolio-2-phone', 'The same homepage on a phone.', 1170, 2532),
      sections: [
        {
          kind: 'deck',
          title: 'How the design got here',
          text: 'I compared several working prototypes, chose one, then kept refining it.',
          cards: [
            { title: 'Cinematic editorial', text: 'Large lettering and trails of light', image: screen('portfolio-2-design-a', 'First direction: a large condensed headline with thin trails of copper light.', 2560, 1600) },
            { title: 'Architectural engineering', text: 'A visible grid and a contour drawing', image: screen('portfolio-2-design-b', 'Second direction: a fine grid, with a framed copper contour drawing beside the headline.', 2560, 1600) },
            { title: 'Sculptural minimalism', text: 'One copper shape and quiet type', image: screen('portfolio-2-design-c', 'Third direction: one polished copper ring beside a small headline.', 2560, 1600) },
            {
              title: 'Editorial engineering',
              text: 'The first direction with parts of the second, in deeper black and more metallic copper',
              mark: 'Chosen',
              image: screen('portfolio-2-design-d', 'Chosen direction: the large headline on deeper black, with brighter trails of copper.', 2560, 1600),
            },
            { title: 'Today', text: 'New wording, and copper that fills the screen', image: { ...homeDark, alt: 'The homepage today: "Driven by curiosity. Built with precision." with wide copper ribbons.' } },
          ],
        },
        {
          kind: 'challenge',
          title: 'Less on the screen at once',
          parts: [
            { label: 'Problem', text: 'I turned down two designs for the Capabilities section. Each had too much moving at the same time.' },
            { label: 'Decision', text: 'I kept the interactive idea and split it into short scenes. Each one shows a single picture and one kind of work.' },
            { label: 'Result', text: 'One button now goes from design to release in four scenes. Each scene fits on the screen, and the scroll sets the pace.' },
          ],
        },
        {
          kind: 'compare',
          title: 'Two themes, one system',
          text: 'Dark and light share the same components. A script checks that text and control colors have enough contrast in both.',
          sliderLabel: 'Show more of the dark or the light theme',
          ends: ['Dark', 'Light'],
          pairs: [{ images: [{ ...homeDark, alt: 'The homepage in its dark theme.' }, screen('portfolio-2-light', 'The same homepage in its light theme.', 2880, 1800)] }],
        },
        {
          kind: 'points',
          title: 'Built to be used',
          items: [
            { title: 'Text before effects', text: 'The headline shows first and the copper ribbons start after it. Motion can be paused, and it stays still for visitors who ask for reduced motion.' },
            { title: 'Tested in three browsers', text: 'Automated tests run in Chromium, Firefox and WebKit, including keyboard and accessibility checks.' },
          ],
        },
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
