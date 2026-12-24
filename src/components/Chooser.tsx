import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { control, type ShapeName } from "@/brain/control";
import { Section } from "@/components/Section";

type Props = {
  id: string;
  /** The picture while nothing is chosen. Without it, the first line starts open. */
  shape?: ShapeName;
  items: { shape: ShapeName; title: string; text: string; link?: string }[];
  children: ReactNode;
};

/** One screen with a list. Choosing a line rebuilds the picture, without scrolling. */
export const Chooser = ({ id, shape, items, children }: Props) => {
  const [open, setOpen] = useState(shape ? -1 : 0);
  const shown = useRef(open);

  useLayoutEffect(() => {
    if (shown.current === open) return;
    shown.current = open;
    control.page++; // same as a page change: rewire straight into the new picture
  }, [open]);

  return (
    <Section id={id} shape={items[open]?.shape ?? shape!}>
      {children}
      <ul className="skills did" style={{ "--lines": items.length } as CSSProperties}>
        {items.map((item, i) => (
          <li key={item.title}>
            <button type="button" aria-expanded={open === i} aria-controls={`${id}-${i}`} onClick={() => setOpen(shape && open === i ? -1 : i)}>{item.title}</button>
            <div id={`${id}-${i}`} className="skill-items" data-open={open === i || undefined}>
              <p>{item.text}{item.link && <> <a href={item.link} target="_blank" rel="noopener noreferrer" className="link" aria-label={`Read it: ${item.title}`}>Read it</a></>}</p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
};
