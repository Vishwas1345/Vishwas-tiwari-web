import { useEffect, useState } from "react";
import { allSections, sectionOnScreen } from "@/brain/sections";

/** Dots down the side: where you are on this page, and a way to jump. Laptops only. */
export const Rail = () => {
  const [names, setNames] = useState<string[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const look = () => setActive(Math.round(sectionOnScreen().at));
    // Some sections are only for phones, so the list changes when a tablet is turned
    const list = () => { setNames(allSections().map((s) => s.querySelector("h1, h2")?.textContent ?? "")); look(); };
    list();
    addEventListener("resize", list);
    addEventListener("scroll", look, { passive: true });
    return () => { removeEventListener("scroll", look); removeEventListener("resize", list); };
  }, []);

  const jump = (i: number) => {
    allSections()[i]?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  if (names.length < 2) return null;
  return (
    <nav aria-label="On this page" className="rail">
      {names.map((name, i) => (
        <button key={name} type="button" onClick={() => jump(i)} aria-current={active === i || undefined}><span>{name}</span></button>
      ))}
    </nav>
  );
};
