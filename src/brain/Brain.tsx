import { useEffect, useRef, useState } from "react";
import { sectionOnScreen } from "./sections";
import { yearReady } from "./year";

/** The one set of neurons behind every page. Text never waits for it. */
export const Brain = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    yearReady.then(() => import("./stage"))
      .then(({ startStage }) => {
        if (!gone) stop = startStage(canvas.current!, labels.current!);
      })
      .catch(() => !gone && setFailed(true));
    return () => {
      gone = true;
      stop?.();
    };
  }, []);

  if (failed) return <Still />;
  return (
    <div aria-hidden="true">
      <canvas ref={canvas} className="fixed inset-x-0 top-0 h-lvh w-full" />
      <div ref={labels} className="brain-labels" />
    </div>
  );
};

/** For browsers without 3D: a picture of whichever shape belongs to the section on screen. */
const Still = () => {
  const [shape, setShape] = useState<string>();
  useEffect(() => {
    const look = () => {
      const { at, shapes } = sectionOnScreen();
      setShape(shapes[Math.round(at)]);
    };
    look();
    const timer = setInterval(look, 300);
    return () => clearInterval(timer);
  }, []);
  return shape ? <img src={`/stills/${shape}.webp`} alt="" className="still" /> : null;
};
