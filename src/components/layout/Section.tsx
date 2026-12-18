import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Container } from './Container';

type SectionProps = {
  id?: string;
  /** id of the section's heading, for aria-labelledby. */
  labelledBy?: string;
  /** base: page background. surface: raised. glass: raised with the obsidian reflection. */
  tone?: 'base' | 'surface' | 'glass';
  className?: string;
  children: ReactNode;
};

/** Full-bleed section with shared vertical rhythm and an inner Container. */
export function Section({ id, labelledBy, tone = 'base', className, children }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        'relative py-section',
        tone === 'surface' && 'bg-card',
        tone === 'glass' && 'surface-glass',
        className,
      )}
    >
      <Container>{children}</Container>
    </section>
  );
}
