'use client';

import { useState } from 'react';
import type { CaseSection } from '@/content/projects';
import { PhoneShot } from './Shot';
import { Switch } from './Switch';

/** One screen in each of its states, chosen with a switch. */
export function PhoneStates({ id, title, text, switchLabel, states, note }: Extract<CaseSection, { kind: 'states' }> & { id: string }) {
  const [chosen, setChosen] = useState(0);
  const { note: meaning, image } = states[chosen];
  return (
    <div data-states className="grid items-center gap-x-28 gap-y-10 lg:grid-cols-[6fr_5fr]">
      <div>
        <h2 id={id} className="font-display text-section font-extrabold text-balance uppercase">
          {title}
        </h2>
        <p className="mt-5 max-w-[32rem] text-muted-foreground lg:text-lg">{text}</p>
        <Switch label={switchLabel} options={states.map(({ label }) => label)} value={chosen} onChange={setChosen} />
        <p aria-live="polite" className="mt-4 max-w-[30rem] font-medium">
          {meaning}
        </p>
        {note ? <p className="mt-10 max-w-[40rem] text-sm text-muted-foreground">{note}</p> : null}
      </div>
      <PhoneShot key={image.src} image={image} />
    </div>
  );
}
