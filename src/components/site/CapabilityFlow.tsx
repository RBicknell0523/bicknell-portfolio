'use client';

import { Check } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { capabilities } from '@/content/capabilities';
import { projects } from '@/content/projects';
import { colorTransition } from '@/lib/transitions';
import { cn } from '@/lib/utils';

const projectTitle = (id: string) => projects.find((project) => project.id === id)?.title;

/**
 * Four steps. Pressing the button, or picking a step, moves along the line and shows that area only.
 * Without JavaScript the line and the button are left out, and every area's details show (capabilities.css).
 */
export function CapabilityFlow() {
  const [step, setStep] = useState(0);
  const { areas } = capabilities;
  const { name, button } = areas[step];

  return (
    <div data-flow={step} style={{ '--step': step } as CSSProperties}>
      <div data-interactive>
        <p className="font-medium">{capabilities.hint}</p>
        <ol aria-label={capabilities.flowTitle} data-track>
          {areas.map((area, i) => (
            <li key={area.name} data-done={i < step || undefined}>
              <button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => setStep(i)}>
                <i aria-hidden="true" />
                <span className={cn('max-lg:sr-only', colorTransition)}>{area.name}</span>
              </button>
            </li>
          ))}
        </ol>
        <p aria-live="polite" className="sr-only">{`Step ${step + 1} of ${areas.length}: ${name}`}</p>
      </div>

      <div data-stage>
        <div data-flow-copper aria-hidden="true" />
        <div data-interactive data-demo className="rounded-lg border bg-card">
          <div data-spot>
            <button
              type="button"
              onClick={() => setStep((step + 1) % areas.length)}
              className={cn(
                'flex min-h-[44px] w-42 cursor-pointer items-center justify-center gap-2 rounded-md font-semibold lg:w-48',
                // Step 1 is still a drawing.
                step === 0 ? 'border-2 border-dashed border-primary' : 'btn-metal',
              )}
            >
              {step === 2 ? <Check className="size-4" aria-hidden="true" /> : null}
              {button.label}
              <span className="sr-only">, go to the {step === areas.length - 1 ? 'first' : 'next'} step</span>
            </button>
          </div>
          <dl key={step}>
            {button.facts.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-t border-border py-2">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-right font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div data-panels>
          {areas.map((area, i) => (
            <div key={area.name} data-panel data-on={i === step || undefined}>
              <h3 className="font-display font-extrabold uppercase">{area.name}</h3>
              <p className="mt-2.5 text-base leading-normal text-muted-foreground">{area.description}</p>
              <ul aria-label={`${area.name} tools`} className="mt-3.5 flex flex-wrap gap-x-5 gap-y-0.5 text-base font-medium">
                {area.tools.map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
              <h4 className="mt-4 text-sm font-semibold text-primary">{capabilities.examplesTitle}</h4>
              <ul aria-label={`${area.name} examples`} className="grid grid-cols-2 gap-x-6 text-[.9375rem] leading-snug">
                {area.examples.map(({ project, detail }) => (
                  <li key={project}>
                    <a
                      href={`#${project}`}
                      className={cn('inline-flex min-h-11 items-center font-medium underline underline-offset-4 hover:text-primary', colorTransition)}
                    >
                      {projectTitle(project)}
                    </a>
                    <span className="-mt-1.5 block text-muted-foreground">{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <p data-interactive className="text-sm text-muted-foreground max-lg:mt-4">
        {capabilities.note}
      </p>
    </div>
  );
}
