import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useSectionReveal(
  sectionRef: React.RefObject<HTMLElement | null>,
  cardSelector = '[data-reveal]'
) {
  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const cards = root.querySelectorAll<HTMLElement>(cardSelector);
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: root,
              start: 'top 82%',
              once: true,
            },
          }
        );
      }

      const counters = root.querySelectorAll<HTMLElement>('[data-count-to]');
      counters.forEach((el) => {
        const target = parseFloat(el.dataset.countTo ?? '0');
        const decimals = parseInt(el.dataset.countDecimals ?? '0', 10);
        const suffix = el.dataset.countSuffix ?? '';
        const prefix = el.dataset.countPrefix ?? '';
        const obj = { val: 0 };

        gsap.to(obj, {
          val: target,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
          onUpdate: () => {
            const formatted =
              decimals > 0 ? obj.val.toFixed(decimals) : String(Math.round(obj.val));
            el.textContent = `${prefix}${formatted}${suffix}`;
          },
        });
      });
    }, root);

    return () => ctx.revert();
  }, [sectionRef, cardSelector]);
}
