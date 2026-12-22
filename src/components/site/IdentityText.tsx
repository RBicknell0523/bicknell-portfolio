import { hero } from '@/content/hero';

/** The identity line, shared by the hero and the footer. Each phrase stays whole, so a narrow screen breaks only between phrases. */
export function IdentityText() {
  const parts = hero.identity.split(' · ');
  return parts.map((part, i) => (
    <span key={part}>
      <span className="whitespace-nowrap">{part}</span>
      {i < parts.length - 1 && ' · '}
    </span>
  ));
}
