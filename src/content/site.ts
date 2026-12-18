/*
  Site-wide content for Portfolio 2.0. Wording approved by Robert on 2026-12-18:
  docs/portfolio-2/approved-copy.md holds the full text and the facts still to confirm.
*/
export const site = {
  name: 'Robert Bicknell',
  title: 'Robert Bicknell | Full-Stack Developer & U.S. Army Veteran',
  description:
    'Robert Bicknell is a full-stack developer and U.S. Army veteran combining leadership experience, technical instruction, and modern web development. Explore his projects, technical capabilities, and professional journey.',
} as const;

export const RESUME_URL = '/resume.pdf';

/** #projects, #about and #contact match the current live site, so existing links keep working. */
export const navigation = [
  { label: 'Work', href: '#projects' },
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
  { label: 'Résumé', href: RESUME_URL },
] as const;

/** Section headings in page order, one entry per visual line. Each section's content is in its own file here. */
export const sections = [
  { id: 'projects', lines: ['Ideas into', 'implementation.'] },
  { id: 'capabilities', lines: ['The tools', 'behind the work.'] },
  { id: 'about', lines: ['A different path.', 'A shared purpose.'] },
  { id: 'experience', lines: ['Professional', 'experience'] },
  { id: 'philosophy', lines: ['Good development', 'starts with', 'understanding.'] },
  { id: 'contact', lines: ["Let's start", 'a conversation.'] },
] as const;
