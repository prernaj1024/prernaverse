import { architectureCopy, layers } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Architecture() {
  return (
    <Section id="system" labelledBy="system-title" station="system">
      <SectionHeading
        id="system-title"
        eyebrow={architectureCopy.eyebrow}
        title={architectureCopy.title}
      >
        {architectureCopy.intro}
      </SectionHeading>
      <ol className="mt-12 max-w-3xl border-l border-line pl-8 md:pl-10">
        {layers.map((layer, index) => (
          <Reveal key={layer.name} delay={index * 0.04}>
            <li className="pb-10 last:pb-0">
              <h3 className="font-display text-2xl font-light text-ink">{layer.name}</h3>
              <p className="mt-2 max-w-xl leading-relaxed text-muted">{layer.detail}</p>
            </li>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}
