import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Shared content width: 90rem maximum with responsive gutters (spec 2.4). That is 1440px, and more on large screens (design-system.css). */
export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('mx-auto w-full max-w-site px-gutter', className)}>{children}</div>;
}
