import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { year, yearReady } from "@/brain/year";
import { Numbers } from "@/components/Numbers";
import { Section } from "@/components/Section";
import { Skills } from "@/components/Skills";
import { usePage } from "@/components/usePage";
import { HOW, RESUME, SOCIALS } from "@/data";

/** The year on GitHub, with today's numbers once they are in. */
const Year = () => {
  const [now, setNow] = useState(year);
  useEffect(() => { yearReady.then(() => setNow(year)); }, []);
  return (
    <>
      {/* A new key, because the title animation keeps its own copy of the words */}
      <h2 key={now.from}>This is my {now.from.slice(0, 4)}.</h2>
      <p>Every tower is a real day on GitHub. The taller it is, the more I built.</p>
      <Numbers items={[
        { value: now.total.toLocaleString("en-US"), label: "contributions" },
        { value: String(now.days.filter(Boolean).length), label: "days I built something" },
      ]} />
    </>
  );
};

const How = () => (
  <>
    <ol className="how">
      {HOW.map(([step, why]) => <li key={step}><strong>{step}</strong><span>{why}</span></li>)}
    </ol>
    <p className="fine">Building since May 2024. BCA, 2026, 7.6 CGPA.</p>
  </>
);

export default function Home() {
  usePage("Vishwas Tiwari, AI/Backend Engineer", "I’m Vishwas, an AI/Backend Engineer. I build brains for software: AI tools and the backends behind them. Explore my work in 3D, made of 2,600 glowing neurons.");
  return (
    <>
      <Section shape="python">
        <h1>Hi, I’m Vishwas.{" "}<br />I build brains for software.</h1>
        <p className="role">AI/Backend Engineer creating smart, reliable apps.</p>
        <div className="buttons">
          <Link to="/work" className="button button-main">See my work</Link>
          <a href={RESUME} download className="button">Résumé</a>
        </div>
      </Section>
      <Section shape="iceberg" id="about">
        <div className="who">
          <span className="face"><img src="/vishwas.jpg" alt="" /></span>
          <p><strong>Vishwas Tiwari</strong><br />AI/ML & Backend Engineer</p>
        </div>
        <h2>I build the AI and backend behind apps.</h2>
        <p>I turn ideas into working software, from the servers and databases underneath to the AI on top. I like solving hard problems and making the result simple, fast and reliable.</p>
        <div className="hidden space-y-5 lg:block"><h3>How I work</h3><How /></div>
      </Section>
      <Section shape="iceberg" phone>
        <h2>How I work</h2>
        <How />
      </Section>
      <Section shape="brain">
        <h2>What’s in my head</h2>
        <Skills />
      </Section>
      <Section shape="year">
        <Year />
      </Section>
      <Section shape="galaxy" last>
        <h2>Find me here</h2>
        <ul className="socials">
          {SOCIALS.map(({ name, detail, href }) => (
            <li key={name}>
              <a href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}>
                <strong>{name}</strong>
                <span>{detail}</span>
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
