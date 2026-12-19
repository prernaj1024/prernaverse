import { impactCopy, outcomes } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/cn";

export function Impact() {
  return (
    <Section id="impact" labelledBy="impact-title" station="impact">
      <SectionHeading id="impact-title" eyebrow={impactCopy.eyebrow} title={impactCopy.title}>
        {impactCopy.intro}
      </SectionHeading>
      <div className="mt-12 grid lg:grid-cols-3">
        {outcomes.map((outcome, index) => (
          <Reveal key={outcome.title} delay={index * 0.06}>
            <article
              className={cn(
                "border-line py-8 lg:px-8 lg:py-2",
                index === 0 ? "border-t pt-8 lg:border-t-0 lg:pt-2 lg:pl-0" : "border-t lg:border-t-0 lg:border-l",
              )}
            >
              <h3 className="font-display text-2xl font-light leading-snug text-ink">
                {outcome.title}
              </h3>
              <p className="mt-3 max-w-sm leading-relaxed text-muted">{outcome.text}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
