import { Link } from "react-router-dom";
import { Section } from "@/components/Section";
import { usePage } from "@/components/usePage";

export default function NotFound() {
  usePage("Lost signal, Vishwas Tiwari", "This page does not exist.");
  return (
    <Section shape="lost" last>
      <h1>Lost signal.</h1>
      <p>This wire doesn’t go anywhere. The page may have moved, or the link has a typo.</p>
      <div className="buttons"><Link to="/" className="button button-main">Back to the brain</Link></div>
    </Section>
  );
}
