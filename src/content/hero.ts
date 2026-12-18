import { RESUME_URL } from './site';

/** Hero wording approved by Robert on 2026-12-18 (docs/portfolio-2/approved-copy.md). */
export const hero = {
  identity: 'Full-Stack Developer · U.S. Army Veteran',
  headline: {
    /** Fixed lines, one per visual line. The rotating word is the last line. */
    lines: ['Driven by', 'curiosity.', 'Built with'],
    keywords: ['purpose', 'precision', 'intention', 'care'],
    /** Read once by screen readers in place of the rotating word. */
    keywordsText: 'purpose, precision, intention, and care.',
  },
  intro:
    'I develop modern web applications with a focus on thoughtful design, practical functionality, and maintainable code. I bring a background in leadership, instruction, and disciplined problem-solving to every project.',
  primary: { label: 'Explore My Work', href: '#projects' },
  secondary: { label: 'Download Résumé', href: RESUME_URL, fileName: 'Robert-Bicknell-Resume.pdf' },
} as const;
