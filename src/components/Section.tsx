import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import type { ShapeName } from "@/brain/control";

gsap.registerPlugin(ScrollTrigger, SplitText);

type Props = {
  shape: ShapeName;
  id?: string;
  /** Long content: scrolls normally on phones instead of staying put. */
  long?: boolean;
  /** Only on phones, where one laptop screen of words needs two stops. */
  phone?: boolean;
  /** Last section of a page: no extra scrolling after it. */
  last?: boolean;
  children: ReactNode;
};

/** One stop on a page: words on one side, and the shape the neurons should take. */
export const Section = ({ shape, id, long, phone: phoneOnly, last, children }: Props) => {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const phone = matchMedia("(max-width: 899px)").matches; // words sit over the shape there, so they leave sooner
    const context = gsap.context(() => {
      const scrollTrigger = { trigger: ref.current, start: "top 60%", once: true };
      const title = ref.current!.querySelector<HTMLElement>("h1, h2");
      if (title)
        SplitText.create(title, {
          type: "lines", mask: "lines", linesClass: "title-line", autoSplit: true,
          onSplit: (s) => gsap.from(s.lines, { yPercent: 110, duration: 0.9, stagger: 0.08, ease: "expo.out", scrollTrigger }),
        });
      // opacity, not visibility: keyboards and screen readers must reach words further down
      gsap.from(ref.current!.querySelectorAll("[data-rise] > *:not(h1, h2)"), { y: 18, opacity: 0, duration: 0.7, stagger: 0.07, delay: 0.12, ease: "power3.out", scrollTrigger });
      // Words fade as they leave, so only one screen has your attention
      const words = ref.current!.firstElementChild!;
      if (!last)
        gsap.fromTo(words, { opacity: 1 }, { opacity: 0, ease: "none", immediateRender: false, scrollTrigger: { trigger: ref.current, ...(phone ? { start: "bottom 98%", end: "bottom 74%" } : { start: "bottom 80%", end: "bottom 35%" }), scrub: true,
          // Faded words must not catch clicks meant for the shape
          onLeave: () => words.toggleAttribute("data-gone", true), onEnterBack: () => words.toggleAttribute("data-gone", false) } });
    }, ref);
    return () => context.revert();
  }, [last]);

  return (
    <section ref={ref} id={id} data-shape={shape} className={phoneOnly ? "section lg:hidden" : "section"} data-long={long || undefined} data-last={last || undefined}>
      <div className="words" data-rise>{children}</div>
    </section>
  );
};
