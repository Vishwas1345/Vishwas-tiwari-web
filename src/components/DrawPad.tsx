import { useEffect, useRef, useState, type PointerEvent } from "react";
import { control } from "@/brain/control";

type Network = typeof import("@/brain/network");
const SIZE = 200;
const HINT = "Draw any number, 0 to 9.";
// A 3, drawn by the page itself to show how it works
const EXAMPLE = [[62, 62], [80, 46], [104, 42], [128, 50], [138, 66], [130, 92], [98, 106], [130, 114], [146, 138], [138, 164], [106, 180], [78, 176], [60, 160]];

/** Draw a number and the real network guesses it. Nothing leaves the visitor's device. */
export const DrawPad = () => {
  const pad = useRef<HTMLCanvasElement>(null);
  const network = useRef<Network>();
  const last = useRef<[number, number] | null>(null);
  const touched = useRef(false);
  const [says, setSays] = useState(HINT);

  const line = (from: number[], to: number[]) => {
    const ctx = pad.current!.getContext("2d", { willReadFrequently: true })!;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(from[0], from[1]);
    ctx.lineTo(to[0], to[1]);
    ctx.stroke();
  };
  const read = () => {
    const net = network.current;
    if (!net || !pad.current) return;
    const picture = net.readDrawing(pad.current);
    control.thought = picture && net.think(picture);
    if (!control.thought) return setSays(HINT);
    const { digit, sure } = net.bestGuess(control.thought);
    setSays(sure > 80 ? `That’s a ${digit}. I’m ${sure}% sure.` : `Hmm, maybe a ${digit}? Only ${sure}% sure.`);
  };
  const clear = () => {
    touched.current = true;
    pad.current!.getContext("2d")!.clearRect(0, 0, SIZE, SIZE);
    control.thought = null;
    setSays(HINT);
  };

  useEffect(() => {
    let timer = 0;
    const watch = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      watch.disconnect();
      network.current = await import("@/brain/network");
      if (touched.current) return read(); // drawn before the network had loaded
      let i = 0;
      timer = window.setInterval(() => {
        if (touched.current || ++i >= EXAMPLE.length) return clearInterval(timer);
        line(EXAMPLE[i - 1], EXAMPLE[i]);
        read();
      }, 90);
    }, { threshold: 0.9 });
    watch.observe(pad.current!);
    return () => {
      watch.disconnect();
      clearInterval(timer);
      touched.current = true;
      control.thought = null;
    };
  }, []);

  const at = (e: PointerEvent): [number, number] => {
    const r = pad.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * SIZE, ((e.clientY - r.top) / r.height) * SIZE];
  };
  const start = (e: PointerEvent) => {
    if (!touched.current) clear();
    e.currentTarget.setPointerCapture(e.pointerId);
    last.current = at(e);
    line(last.current, [last.current[0] + 0.1, last.current[1]]);
    read();
  };
  const move = (e: PointerEvent) => {
    if (!last.current) return;
    const now = at(e);
    line(last.current, now);
    last.current = now;
    read();
  };
  const stop = () => { last.current = null; };

  return (
    <div className="flex items-center gap-5">
        <canvas
          ref={pad} data-pad width={SIZE} height={SIZE} role="img" aria-label="Drawing area for a number from 0 to 9"
          className="h-32 w-32 shrink-0 cursor-crosshair touch-none rounded-2xl border border-line bg-raised lg:h-44 lg:w-44"
          onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}
        />
      <div className="flex flex-col items-start gap-3">
        <p aria-live="polite" className="font-medium text-paper">{says}</p>
        <button type="button" className="button" onClick={clear}>Clear</button>
        <p className="fine">Stays on your device.</p>
      </div>
    </div>
  );
};
