import { RESUME_URL } from './site';

/** Hero wording approved by Robert (docs/portfolio-2/approved-copy.md). The headline is Concept D's, brought back on 2026-12-21. */
export const hero = {
  identity: 'Full-Stack Developer · U.S. Army Veteran · Active Secret Clearance',
  headline: {
    /** Fixed lines, one per visual line. */
    lines: ['Engineering', 'digital', 'experiences'],
    /** Starts the last line, before the rotating word. */
    lead: 'with',
    keywords: ['purpose', 'precision', 'creativity', 'intention'],
    /** Read once by screen readers in place of the rotating word. */
    keywordsText: 'purpose, precision, creativity, and intention.',
  },
  intro:
    'I develop modern web applications with a focus on thoughtful design, practical functionality, and maintainable code. I bring a background in leadership, instruction, and disciplined problem-solving to every project.',
  primary: { label: 'Explore My Work', href: '#projects' },
  secondary: { label: 'Download Résumé', href: RESUME_URL, fileName: 'Robert-Bicknell-Resume.pdf' },
} as const;
