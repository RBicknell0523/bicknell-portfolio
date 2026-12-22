'use client';

import { useEffect, useRef, useState, type FocusEvent } from 'react';
import { capabilities } from '@/content/capabilities';
import { followStory, type Story } from '@/lib/capability-story';
import { useMotionPaused } from '@/lib/motion';
import { CaseStudyLink } from './CaseStudyLink';

const { areas, story: labels } = capabilities;

function Disc({ isNew }: { isNew?: boolean }) {
  return (
    <svg viewBox="0 0 200 70" data-new={isNew || undefined}>
      <path d="M2 22v24c0 12 44 22 98 22s98-10 98-22V22" />
      <ellipse cx="100" cy="22" rx="98" ry="20" />
    </svg>
  );
}

/**
 * The stage stays on screen while three short scrolls move one button through the four areas.
 * All four texts stay in the page for screen readers. Without JavaScript, or on very short screens, the
 * pictures are left out and the areas are a plain list (capabilities.css).
 */
export function CapabilityStory() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const story = useRef<Story | null>(null);
  const paused = useMotionPaused();
  const [step, setStep] = useState(0);
  const [sent, setSent] = useState(false);
  const [announced, setAnnounced] = useState('');

  useEffect(() => {
    if (!track.current || !stage.current) return;
    const following = followStory({ track: track.current, stage: stage.current, steps: areas.length, still: paused, onStep: setStep, onSent: setSent });
    story.current = following;
    return () => following.stop();
  }, [paused]);

  const go = (next: number) => {
    setAnnounced(`Step ${next + 1} of ${areas.length}: ${areas[next].name}`);
    story.current?.go(next);
  };
  /*
    Tabbing to a link brings its step up and to rest. Also for the step already counted as current: the browser
    scrolls only far enough to show the link, which can leave the step half faded (Phase 07).
    Not for a mouse press on the current step: the scroll would move the link away before the button is let go.
    Not when the window gets its focus back either, or it would pull a reader who has scrolled on back here.
  */
  const leftOn = useRef<EventTarget | null>(null);
  const onLinkBlur = (event: FocusEvent) => {
    // The link is still the active element only when the whole window lost focus.
    leftOn.current = document.activeElement === event.target ? event.target : null;
  };
  const onLinkFocus = (event: FocusEvent, i: number) => {
    const returning = leftOn.current === event.target;
    leftOn.current = null;
    if (!returning && (i !== step || event.target.matches(':focus-visible'))) go(i);
  };
  const last = step === areas.length - 1;
  const label = sent ? labels.buttonSent : labels.button;

  return (
    <div ref={track} data-story>
      <div ref={stage} data-story-stage>
        <div data-story-text>
          {areas.map((area, i) => (
            <div key={area.name} data-area data-on={i === step || undefined}>
              <h3 className="font-display font-extrabold uppercase">{area.name}</h3>
              <p className="text-muted-foreground">{area.description}</p>
              <ul aria-label={`${area.name} tools`} className="flex flex-wrap gap-x-5 gap-y-0.5 font-medium">
                {area.tools.map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
              <div data-seen-in onFocus={(event) => onLinkFocus(event, i)} onBlur={onLinkBlur}>
                <p className="text-muted-foreground">{labels.seenIn}</p>
                {area.projects.map((project) => (
                  <CaseStudyLink key={project} project={project} />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div data-story-picture>
          <div data-tilt>
            <div data-site aria-hidden="true">
              <div data-site-bar><i /><i /><i /></div>
              <div data-site-copper />
              <b /><b />
            </div>
            <ul data-checks aria-hidden="true" className="font-medium">
              {labels.checks.map((check) => (
                <li key={check}>{check}</li>
              ))}
            </ul>
            <div data-database aria-hidden="true"><Disc /><Disc /><Disc isNew /></div>
            <div data-wire aria-hidden="true"><i /></div>
            <button type="button" data-thing onClick={() => go(last ? 0 : step + 1)}>
              <svg aria-hidden="true"><rect pathLength="1" /></svg>
              <span data-label>{label}</span>
              <span data-fill aria-hidden="true"><span data-label>{label}</span></span>
              <span className="sr-only">, go to the {last ? 'first' : 'next'} step</span>
            </button>
            <div data-size aria-hidden="true"><span>{labels.height}</span></div>
            <p data-example aria-hidden="true" className="text-muted-foreground">{labels.example}</p>
            <svg data-cursor viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l15 9-6.6 1.6L9 19z" /></svg>
          </div>
        </div>

        <ol aria-label={labels.stepsTitle} data-story-steps>
          {areas.map((area, i) => (
            <li key={area.name}>
              <button type="button" aria-label={area.name} aria-current={i === step ? 'step' : undefined} onClick={() => go(i)} />
            </li>
          ))}
        </ol>
        <p aria-live="polite" className="sr-only">{announced}</p>
      </div>
    </div>
  );
}
