import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** Shared content width: 90rem maximum with responsive gutters (spec 2.4). That is 1440px, and more on large screens (design-system.css). Other attributes (data-*, id) pass through. */
export function Container({ className, children, ...rest }: ComponentProps<'div'>) {
  return (
    <div {...rest} className={cn('mx-auto w-full max-w-site px-gutter', className)}>
      {children}
    </div>
  );
}
