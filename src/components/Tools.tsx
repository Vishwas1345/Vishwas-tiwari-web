import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { EXPERIENCE, PROJECTS, RESUME, SKILLS } from "@/data";
import { setSound } from "@/sound";

const BEST = ["testdino-mcp", "labops-copilot", "digit-recognizer"].map((id) => PROJECTS.find((p) => p.id === id)!);
const CORE = ["Languages", "Backend", "AI engineering"].map((name) => SKILLS.find((s) => s.name === name)!);

/** Top corner: a 30-second summary for people in a hurry, and sound. */
export const Tools = () => {
  const box = useRef<HTMLDialogElement>(null);
  const [on, setOn] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => box.current?.close(), [pathname]);

  return (
    <div className="tools">
      <button type="button" className="quick-open" onClick={() => box.current!.showModal()}>In a hurry?</button>
      <button type="button" className="sound" aria-label="Sound" aria-pressed={on} title={on ? "Turn sound off" : "Turn sound on"} onClick={() => { setSound(!on); setOn(!on); }}>
        {[0, 1, 2, 3].map((i) => <i key={i} />)}
      </button>
      <dialog ref={box} className="quick" aria-labelledby="quick-title" onClick={(e) => { if (e.target === box.current) box.current.close(); }}>
        <div>
          <button type="button" className="quick-close" aria-label="Close" onClick={() => box.current!.close()}>×</button>
          <h2 id="quick-title">Me in 30 seconds</h2>
          <p><strong>Vishwas Tiwari, AI/Backend Engineer in India.</strong><br />I build AI and the systems that keep it running.</p>
          <h3>Worked at</h3>
          <ul>{EXPERIENCE.map((job) => <li key={job.id}><strong>{job.company}</strong> {job.role}, {job.when}</li>)}</ul>
          <h3>Best work</h3>
          <ul>{BEST.map((p) => <li key={p.id}><a href={p.live ?? p.about ?? p.code} target="_blank" rel="noopener noreferrer" className="link">{p.name}</a> {p.headline}</li>)}</ul>
          <h3>Works with</h3>
          <ul>{CORE.map((s) => <li key={s.name}><strong>{s.name}</strong> {s.items.split(", ").slice(0, 5).join(", ")}</li>)}</ul>
          <div className="buttons">
            <a href={RESUME} download className="button button-main">Résumé</a>
            <Link to="/contact" className="button" onClick={() => box.current!.close()}>Say hi</Link>
          </div>
        </div>
      </dialog>
    </div>
  );
};
