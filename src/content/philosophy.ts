/* Development philosophy. Wording approved by Robert on 2026-12-18 (docs/portfolio-2/approved-copy.md): use it as written. */
export const philosophy = {
  intro:
    'I approach development with the same principles that shaped my leadership experience: understand the objective, communicate clearly, take responsibility for decisions, and continuously improve. My goal is to create solutions that are not only visually compelling, but also functional, understandable, and maintainable.',
  /** In order: each step leads to the next. */
  steps: [
    { name: 'Understand', description: 'Identify the problem, clarify requirements, and establish what a successful solution should accomplish.' },
    { name: 'Design', description: 'Explore ideas, organize information, and establish a clear foundation for the user experience.' },
    { name: 'Develop', description: 'Translate ideas into functional solutions through structured code and reusable components.' },
    { name: 'Refine', description: 'Evaluate functionality, responsiveness, accessibility, and opportunities for improvement.' },
    { name: 'Deliver & Learn', description: 'Document decisions, incorporate feedback, and carry lessons forward into future projects.' },
  ],
} as const;
