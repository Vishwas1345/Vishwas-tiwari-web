import { Chooser } from "@/components/Chooser";
import { Section } from "@/components/Section";
import { usePage } from "@/components/usePage";
import { ALL_POSTS, POSTS } from "@/data";

export default function Blog() {
  usePage("Blog, Vishwas Tiwari", "What Vishwas Tiwari writes about: AI, testing, and using them together.");
  return (
    <>
      <Chooser id="posts" shape="book" items={POSTS}>
        <h1>I write, too.</h1>
        <p>Mostly AI and testing. Most read first.</p>
      </Chooser>
      <Section shape="books" last>
        <h2>There’s a whole stack more.</h2>
        <p>Guides, comparisons and things I learned the hard way.</p>
        <div className="buttons">
          <a href={ALL_POSTS} target="_blank" rel="noopener noreferrer" className="button button-main">Read all my posts</a>
        </div>
      </Section>
    </>
  );
}
