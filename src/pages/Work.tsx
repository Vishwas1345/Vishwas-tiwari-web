import { useEffect } from "react";
import { Link } from "react-router-dom";
import { control } from "@/brain/control";
import { DrawPad } from "@/components/DrawPad";
import { Section } from "@/components/Section";
import { usePage } from "@/components/usePage";
import { LINKS, PROJECTS, SMALLER } from "@/data";

/** Lights up one of the little objects. */
const light = (i: number) => { control.region = i; };

export default function Work() {
  usePage("Work by Vishwas Tiwari", "Projects by Vishwas Tiwari: Digit Recognizer, LabOps Copilot, FuelMate, Test Triage Assistant, Commit Climb, TestDino MCP, Dino, Failure Classifier and Interview Compass.");
  useEffect(() => () => light(-1), []);
  return (
    <>
      <Section shape="rocket">
        <h1>Things I’ve built.</h1>
        <p>AI tools, backends and a few fun ones. Try them, or read the code.</p>
        <div className="buttons">
          <Link to={`#${PROJECTS[0].id}`} className="button button-main">Show me</Link>
          <a href={`${LINKS.github}?tab=repositories`} target="_blank" rel="noopener noreferrer" className="button">All my code</a>
        </div>
      </Section>
      {PROJECTS.map((p) => (
        <Section key={p.id} id={p.id} shape={p.shape}>
          <h2>{p.headline}</h2>
          <p><strong>{p.name}.</strong> {p.text}</p>
          {p.shape === "net" && <DrawPad />}
          <div className="foot">
          <div className="buttons">
            {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer" className="button button-main" aria-label={`Open ${p.name}`}>Open it</a>}
            {p.code && <a href={p.code} target="_blank" rel="noopener noreferrer" className="button" aria-label={`See the code for ${p.name}`}>See the code</a>}
            {p.about && <a href={p.about} target="_blank" rel="noopener noreferrer" className="button" aria-label={`Read about ${p.name}`}>Read about it</a>}
          </div>
          <p className="fine">{p.builtWith}{p.sleepy && <><br />The app may be asleep. Give it a minute to wake.</>}</p>
          </div>
        </Section>
      ))}
      <Section shape="small" long last>
        <h2>Smaller things</h2>
        <ul className="small-list">
          {SMALLER.map((s, i) => (
            <li key={s.name} onPointerEnter={() => light(i)} onPointerLeave={() => light(-1)} onFocus={() => light(i)} onBlur={() => light(-1)}>
              <a href={s.code} target="_blank" rel="noopener noreferrer"><strong>{s.name}</strong><span>{s.text}</span></a>
            </li>
          ))}
        </ul>
        <div className="buttons"><Link to="/experience" className="button button-main">Where I’ve worked</Link></div>
      </Section>
    </>
  );
}
