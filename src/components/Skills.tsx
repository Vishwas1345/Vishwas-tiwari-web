import { useEffect, useRef, useState } from "react";
import { control } from "@/brain/control";
import { SKILLS } from "@/data";

const FIRST = SKILLS.findIndex((s) => s.name === "AI engineering");

/** Skill groups, one open at a time. The open one lights up its part of the brain. */
export const Skills = () => {
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(FIRST);
  const [visible, setVisible] = useState(false);

  // Only while the list is on screen, so the next brain is fully lit
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.6 });
    watch.observe(list.current!);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    control.region = visible ? open : -1;
    return () => { control.region = -1; };
  }, [visible, open]);

  return (
    <ul className="skills" ref={list}>
      {SKILLS.map((s, i) => (
        <li key={s.name}>
          <button type="button" aria-expanded={open === i} aria-controls={`skill-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>{s.name}</button>
          <div id={`skill-${i}`} className="skill-items" data-open={open === i || undefined}><p>{s.items}</p></div>
        </li>
      ))}
    </ul>
  );
};
