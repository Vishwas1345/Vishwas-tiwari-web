import { Link } from "react-router-dom";
import { Chooser } from "@/components/Chooser";
import { Section } from "@/components/Section";
import { usePage } from "@/components/usePage";
import { EXPERIENCE, RESUME } from "@/data";

export default function Experience() {
  usePage("Experience, Vishwas Tiwari", "Where Vishwas Tiwari has worked: TestDino and DotSquare AI.");
  return (
    <>
      <Section shape="road">
        <h1>Where I’ve worked.</h1>
        <p>AI and backend work since May 2024.</p>
        <ul className="jobs">
          {EXPERIENCE.map((job) => (
            <li key={job.id}><Link to={`#${job.id}`}><strong>{job.company}</strong><span>{job.when}</span></Link></li>
          ))}
        </ul>
      </Section>
      {EXPERIENCE.map((job) => (
        <Chooser key={job.id} id={job.id} items={job.did}>
          <h2>{job.company}</h2>
          <p className="job"><strong>{job.role}</strong><br />{job.when} · <a href={job.site} target="_blank" rel="noopener noreferrer" className="link">{new URL(job.site).host}</a></p>
        </Chooser>
      ))}
      <Section shape="door" last>
        <h2>What should I build next?</h2>
        <p>A job, an idea or a hard problem. I’d like to hear about it.</p>
        <div className="buttons">
          <Link to="/contact" className="button button-main">Say hi</Link>
          <a href={RESUME} download className="button">Download résumé</a>
        </div>
      </Section>
    </>
  );
}
