import { useEffect, useState, type RefObject } from 'react';

/** Which child of the list is in the middle of the window. */
export function useStep(list: RefObject<HTMLElement | null>) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const items = [...(list.current?.children ?? [])];
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setStep(items.indexOf(entry.target))),
      { rootMargin: '-50% 0px -50% 0px' },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [list]);
  return step;
}
