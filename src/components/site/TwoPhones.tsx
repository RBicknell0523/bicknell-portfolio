'use client';

import { useRef } from 'react';
import type { CaseSection } from '@/content/projects';
import { useStep } from '@/lib/use-step';
import { PhoneShot, Shot } from './Shot';
import { StepTitle, stepText } from './StepParts';

/** One process seen from two people's phones. On desktop both stay beside the steps, and the one being talked about is in front. */
export function TwoPhones({ steps }: Extract<CaseSection, { kind: 'sides' }>) {
  const list = useRef<HTMLOListElement>(null);
  const now = useStep(list);
  const sides = [...new Set(steps.map(({ side }) => side))];
  return (
    <div data-walk-grid>
      <div data-walk-stage data-duo>
        {sides.map((side) => {
          const own = steps.flatMap((s, i) => (s.side === side ? [i] : []));
          // Its current step, or the nearest one when the other phone is in front.
          const shown = own.findLast((i) => i <= now) ?? own[0];
          return (
            <div key={side} data-phone data-front={steps[now].side === side || undefined}>
              <div>
                {own.map((i) => (
                  <Shot key={steps[i].image.src} image={steps[i].image} sizes="24rem" data-on={i === shown || undefined} data-past={i < shown || undefined} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <ol ref={list}>
        {steps.map(({ side, title, text, image }) => (
          <li key={title}>
            <p className="mb-4 inline-block rounded-full border border-primary px-3.5 py-1 font-semibold text-primary">{side}</p>
            <StepTitle>{title}</StepTitle>
            <p className={stepText}>{text}</p>
            <div data-step-shot>
              <PhoneShot image={image} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
