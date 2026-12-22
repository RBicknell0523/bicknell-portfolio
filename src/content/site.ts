/*
  Site-wide content for Portfolio 2.0. Wording approved by Robert on 2026-12-18:
  docs/portfolio-2/approved-copy.md holds the full text and the facts still to confirm.
*/
export const site = {
  name: 'Robert Bicknell',
  url: 'https://robert-bicknell.com',
  title: 'Robert Bicknell | Full-Stack Developer & U.S. Army Veteran',
  description:
    'Robert Bicknell is a full-stack developer and U.S. Army veteran combining leadership experience, technical instruction, and modern web development. Explore his projects, technical capabilities, and professional experience.',
} as const;

export const RESUME_URL = '/resume.pdf';

/**
 * The homepage's address. Other pages link to its sections as HOME + '#id' (fromPage). Phase 8E: the redesign moved
 * from /preview to the site root; next.config.js sends the old /preview addresses here.
 */
export const HOME = '/';
export const caseStudyPath = (id: string) => `/work/${id}`;

/** Section links are '#id' on the homepage and need its address in front everywhere else. */
export const fromPage = (href: string, home = '') => (href.startsWith('#') ? `${home}${href}` : href);

/** #projects, #about and #contact match the current live site, so existing links keep working. */
export const navigation = [
  { label: 'About', href: '#about' },
  { label: 'Work', href: '#projects' },
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
  { label: 'Résumé', href: RESUME_URL },
] as const;

/**
 * Section headings in page order, one entry per visual line. Each section's content is in its own file here.
 * About follows the hero (Robert, 2026-12-22): who he is before what he has built. The navigation above follows the same order.
 */
export const sections = [
  { id: 'about', lines: ['Discipline,', 'carried forward.'] },
  { id: 'projects', lines: ['Ideas into', 'implementation.'] },
  { id: 'capabilities', lines: ['The tools', 'behind the work.'] },
  { id: 'experience', lines: ['Professional', 'experience'] },
  { id: 'philosophy', lines: ['Good development', 'starts with', 'understanding.'] },
  { id: 'contact', lines: ["Let's discuss", 'your vision.'] },
] as const;
