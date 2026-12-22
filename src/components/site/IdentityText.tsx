import { hero } from '@/content/hero';

/** The identity line, shared by the hero and the footer. Each phrase stays whole with its separator, so a line breaks only after a "·". */
export function IdentityText() {
  const parts = hero.identity.split(' · ');
  return parts.map((part, i) => (
    <span key={part}>
      <span className="whitespace-nowrap">{i < parts.length - 1 ? `${part} ·` : part}</span>
      {i < parts.length - 1 && ' '}
    </span>
  ));
}
