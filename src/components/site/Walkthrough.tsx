'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Container } from '@/components/layout/Container';
import type { ProjectImage, Walkthrough as Content } from '@/content/projects';
import { colorTransition } from '@/lib/transitions';
import { cn } from '@/lib/utils';

const Screen = ({ image, on, past }: { image: ProjectImage; on?: boolean; past?: boolean }) => (
  <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(min-width: 64rem) 24rem, 17rem" data-on={on || undefined} data-past={past || undefined} />
);

/**
 * A process told step by step on real phone screens. On desktop one phone stays in place and shows the step in the
 * middle of the window. On phones, very short windows or without JavaScript, each step has its own picture (site.css).
 */
export function Walkthrough({ title, steps }: Content) {
  const list = useRef<HTMLOListElement>(null);
  const [step, setStep] = useState(0);
  /** Which screen each step shows. Only steps with a switch can change theirs. */
  const [chosen, setChosen] = useState(() => steps.map(() => 0));

  useEffect(() => {
    const items = [...(list.current?.children ?? [])];
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setStep(items.indexOf(entry.target))),
      { rootMargin: '-50% 0px -50% 0px' },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  const screens = steps.flatMap((s) => s.screens);
  const current = screens.indexOf(steps[step].screens[chosen[step]]);

  return (
    <section aria-labelledby="walk-h" data-walk className="border-y border-border bg-card py-section">
      <Container>
        <h2 id="walk-h" className="max-w-[9em] font-display text-section font-extrabold text-balance uppercase">
          {title}
        </h2>
        <div data-walk-grid>
          <div data-walk-stage>
            <div data-phone>
              <div>
                {screens.map(({ image }, i) => (
                  <Screen key={image.src} image={image} on={i === current} past={i < current} />
                ))}
              </div>
            </div>
          </div>
          <ol ref={list}>
            {steps.map((s, i) => {
              const screen = s.screens[chosen[i]];
              return (
                <li key={s.title}>
                  <span aria-hidden="true" className="mb-4 grid size-10 place-items-center rounded-full border-2 border-primary font-display text-xl font-extrabold text-primary">
                    {i + 1}
                  </span>
                  <h3 className="font-display text-section font-extrabold text-balance uppercase">{s.title}</h3>
                  <p className="mt-4 max-w-[32rem] text-muted-foreground lg:text-lg">{s.text}</p>
                  {s.screens.length > 1 ? (
                    <>
                      <div role="group" aria-label={s.switchLabel} className="mt-6 inline-grid auto-cols-fr grid-flow-col rounded-lg border border-input p-1">
                        {s.screens.map(({ label }, n) => (
                          <button
                            key={label}
                            type="button"
                            aria-pressed={n === chosen[i]}
                            onClick={() => setChosen(chosen.map((was, at) => (at === i ? n : was)))}
                            className={cn('min-h-11 cursor-pointer rounded-md px-5 font-semibold aria-pressed:bg-primary aria-pressed:text-primary-foreground', colorTransition)}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                      <p aria-live="polite" className="mt-4 font-medium">
                        {screen.note}
                      </p>
                    </>
                  ) : null}
                  <div data-phone>
                    <div>
                      <Screen image={screen.image} on />
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </Container>
    </section>
  );
}
