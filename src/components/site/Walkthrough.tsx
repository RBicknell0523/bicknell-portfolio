'use client';

import { useRef, useState } from 'react';
import type { CaseSection } from '@/content/projects';
import { useStep } from '@/lib/use-step';
import { PhoneShot, Shot } from './Shot';
import { StepNumber, StepTitle, stepText } from './StepParts';
import { Switch } from './Switch';

/**
 * A process told step by step on real phone screens. On desktop one phone stays in place and shows the step in the
 * middle of the window. On phones, very short windows or without JavaScript, each step has its own picture (site.css).
 */
export function Walkthrough({ steps }: Extract<CaseSection, { kind: 'walkthrough' }>) {
  const list = useRef<HTMLOListElement>(null);
  const step = useStep(list);
  /** Which screen each step shows. Only steps with a switch can change theirs. */
  const [chosen, setChosen] = useState(() => steps.map(() => 0));
  const screens = steps.flatMap((s) => s.screens);
  const current = screens.indexOf(steps[step].screens[chosen[step]]);

  return (
    <div data-walk-grid>
      <div data-walk-stage>
        <div data-phone>
          <div>
            {screens.map(({ image }, i) => (
              <Shot key={image.src} image={image} sizes="(min-width: 64rem) 24rem, 17rem" data-on={i === current || undefined} data-past={i < current || undefined} />
            ))}
          </div>
        </div>
      </div>
      <ol ref={list}>
        {steps.map((s, i) => {
          const screen = s.screens[chosen[i]];
          return (
            <li key={s.title}>
              <StepNumber n={i + 1} className="mb-4" />
              <StepTitle>{s.title}</StepTitle>
              <p className={stepText}>{s.text}</p>
              {s.screens.length > 1 ? (
                <>
                  <Switch label={s.switchLabel} options={s.screens.map(({ label }) => label)} value={chosen[i]} onChange={(n) => setChosen(chosen.map((was, at) => (at === i ? n : was)))} />
                  <p aria-live="polite" className="mt-4 font-medium">
                    {screen.note}
                  </p>
                </>
              ) : null}
              <div data-step-shot>
                <PhoneShot image={screen.image} />
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
