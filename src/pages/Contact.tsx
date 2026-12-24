import { useEffect, useState } from "react";
import { Section } from "@/components/Section";
import { usePage } from "@/components/usePage";
import { EMAIL, LINKS } from "@/data";

const timeInIndia = () => new Date().toLocaleTimeString("en-US", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" });

export default function Contact() {
  usePage("Contact Vishwas Tiwari", "Email, WhatsApp, LinkedIn and GitHub links for Vishwas Tiwari.");
  const [time, setTime] = useState(timeInIndia);
  const [copied, setCopied] = useState("");
  useEffect(() => {
    const timer = setInterval(() => setTime(timeInIndia()), 10_000);
    return () => clearInterval(timer);
  }, []);
  const copy = () => navigator.clipboard.writeText(EMAIL).then(() => setCopied("Copied"), () => setCopied(EMAIL));

  return (
    <Section shape="hi" last>
      <h1>Got something that needs a brain?</h1>
      <p>A job, an idea, or a bug that won’t go away. Tell me about it.</p>
      <div className="buttons">
        <a href={`mailto:${EMAIL}`} className="button button-main">Email me</a>
        <button type="button" onClick={copy} className="button"><span aria-live="polite">{copied || "Copy my email"}</span></button>
      </div>
      <ul className="ways">
        <li><a href={LINKS.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
        <li><a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
        <li><a href={LINKS.github} target="_blank" rel="noopener noreferrer">GitHub</a></li>
      </ul>
      <p className="fine">It’s {time} where I am, in India.</p>
    </Section>
  );
}
