import { colorTransition } from '@/lib/transitions';
import { cn } from '@/lib/utils';

/** A few named choices side by side, one of them on. */
export function Switch({ label, options, value, onChange }: { label?: string; options: readonly (string | undefined)[]; value: number; onChange: (index: number) => void }) {
  return (
    <div role="group" aria-label={label} className="mt-6 inline-grid auto-cols-fr grid-flow-col rounded-lg border border-input p-1">
      {options.map((option, i) => (
        <button
          key={option}
          type="button"
          aria-pressed={i === value}
          onClick={() => onChange(i)}
          className={cn('min-h-11 cursor-pointer rounded-md px-5 font-semibold aria-pressed:bg-primary aria-pressed:text-primary-foreground', colorTransition)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
