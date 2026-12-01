import type { CSSProperties } from "react";
import { skills } from "@/data/content";
import Container from "./Container";
import SectionHeading, { Accent } from "./SectionHeading";
import SkillsHeadShift from "./SkillsHeadShift";

/**
 * Sticky "My Skills" heading with cards that pin and stack on top of each other as you scroll
 * (each card sticks 16px lower than the one before). From md up the heading is a sticky column on
 * the left; on phones it's a sticky band under the navbar and the cards stack below it.
 * Pure CSS `position: sticky`; SkillsHeadShift only handles the phone band (see there).
 */
export default function Skills() {
  return (
    <section
      id="skills"
      data-animate="section"
      // Phone: cards stick below the navbar (71px) + heading band (measured by SkillsHeadShift)
      className="[--skills-head:92px] [--skills-top:calc(71px+var(--skills-head))] md:[--skills-top:110px]"
    >
      <Container className="flex flex-col md:flex-row md:items-start md:gap-10 xl:gap-20">
        <div
          className="sticky top-17.75 z-10 bg-surface pb-5 md:top-27.5 md:w-65 md:shrink-0 md:bg-transparent md:pb-0 xl:w-100"
          data-skills-head
        >
          <SectionHeading>
            My <Accent>Skills</Accent>
          </SectionHeading>
        </div>

        <ul className="flex min-w-0 flex-1 flex-col gap-7 pb-6" data-animate="list">
          {skills.map((skill, i) => (
            <li
              key={skill.title}
              className="sticky top-[calc(var(--skills-top)+var(--i)*16px)]"
              style={{ "--i": i, zIndex: i + 1 } as CSSProperties}
              data-skill-card
            >
              <article
                className="flex flex-col gap-2.5 rounded-[22px] border border-ink/8 bg-card px-5 pt-5 pb-5.5 md:px-8 md:pt-7 md:pb-7.5"
                data-animate="skill"
              >
                <h3 className="font-display text-[24px] leading-[1.1] font-bold md:text-[28px] xl:text-[32px] 3xl:text-[36px]">
                  {skill.title}
                </h3>
                <p className="text-[12px] leading-[1.4] tracking-[0.08em] text-accent uppercase md:text-[13px]">
                  {skill.tags}
                </p>
                <p className="max-w-140 text-[16px] leading-[1.45] text-ink/70 md:text-[18px]">{skill.description}</p>
              </article>
            </li>
          ))}
        </ul>
      </Container>
      <SkillsHeadShift />
    </section>
  );
}
