'use client';

import { useRef, type CSSProperties } from 'react';
import type { CaseSection } from '@/content/projects';
import { useStep } from '@/lib/use-step';
import { Shot } from './Shot';
import { StepTitle, stepText } from './StepParts';

type Content = Extract<CaseSection, { kind: 'camera' }>;

/** Zooms into the part of the picture that a step is about. */
const aim = ([zoom, right, down]: Content['steps'][number]['view']): CSSProperties => ({
  transform: `translate(${-(zoom - 1) * 100 * right}%, ${-(zoom - 1) * 100 * down}%) scale(${zoom})`,
});

/** Real screens in one frame. On desktop the frame stays beside the steps and the view moves from part to part. */
export function CameraWalk({ steps }: Content) {
  const list = useRef<HTMLOListElement>(null);
  const now = useStep(list);
  const images = [...new Map(steps.map(({ image }) => [image.src, image])).values()];
  return (
    <div data-walk-grid data-wide>
      <div data-walk-stage>
        <div data-camera className="elevate">
          {images.map((image) => {
            const own = steps.flatMap((s, i) => (s.image.src === image.src ? [i] : []));
            const shown = own.findLast((i) => i <= now) ?? own[0];
            return <Shot key={image.src} image={image} sizes="100vw" data-on={steps[now].image.src === image.src || undefined} style={aim(steps[shown].view)} />;
          })}
        </div>
      </div>
      <ol ref={list}>
        {steps.map(({ title, text, areas, image, view }) => (
          <li key={title}>
            <StepTitle>{title}</StepTitle>
            {text ? <p className={stepText}>{text}</p> : null}
            {areas ? (
              <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3.5">
                {areas.map(({ name, detail }) => (
                  <div key={name}>
                    <dt className="font-semibold">{name}</dt>
                    <dd className="text-sm text-muted-foreground lg:text-base">{detail}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <div data-step-shot>
              <div data-camera className="mt-8">
                <Shot image={image} sizes="170vw" style={aim(view)} />
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
