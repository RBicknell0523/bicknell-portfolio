/*
  Shared transition class lists for interactive UI (Phase 02 re-review fix).

  Tailwind's transition-colors, transition and transition-all all include outline-color, so a
  focus outline faded in from the text colour instead of appearing at once (seen in WebKit).
  These lists animate colours only, never outline-color: focus indicators are instant.
  Keep every primitive on these instead of transition-colors / transition-all.
*/
export const colorTransition = 'transition-[color,background-color,border-color,text-decoration-color,fill,stroke]';

/** Colours plus box-shadow (tabs' active shadow). */
export const colorShadowTransition = 'transition-[color,background-color,border-color,text-decoration-color,fill,stroke,box-shadow]';
