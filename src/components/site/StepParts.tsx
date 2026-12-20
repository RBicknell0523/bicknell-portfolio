import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/* The shared look of a step: used by every case study section that has steps. */

export const StepNumber = ({ n, className }: { n: number; className?: string }) => (
  <span aria-hidden="true" className={cn('grid size-10 place-items-center rounded-full border-2 border-primary font-display text-xl font-extrabold text-primary', className)}>
    {n}
  </span>
);

export const StepTitle = ({ children }: { children: ReactNode }) => <h3 className="font-display text-section font-extrabold text-balance uppercase">{children}</h3>;

export const stepText = 'mt-4 max-w-[32rem] text-muted-foreground lg:text-lg';
