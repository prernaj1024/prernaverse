import { aboutCopy, principles } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function About() {
  return (
    <Section id="about" labelledBy="about-title" station="about">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)] lg:items-start">
        <Reveal>
          <SectionHeading id="about-title" eyebrow={aboutCopy.eyebrow} title={aboutCopy.title} />
          <blockquote className="mt-8 max-w-xl font-display text-3xl font-light italic leading-snug tracking-[-0.03em] text-plum-deep md:text-4xl">
            {aboutCopy.quote}
          </blockquote>
          <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted">{aboutCopy.text}</p>
        </Reveal>
        <Reveal delay={0.08}>
          <ol className="border-t border-line lg:mt-16">
            {principles.map((principle) => (
              <li key={principle.title} className="border-b border-line py-6 last:border-b-0 last:pb-0">
                <h3 className="font-display text-2xl font-light text-ink">{principle.title}</h3>
                <p className="mt-2 max-w-sm leading-relaxed text-muted">{principle.text}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </Section>
  );
}
