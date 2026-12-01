import { caseStudies } from "@/data/content";
import CaseStudyGallery from "./CaseStudyGallery";
import Container from "./Container";
import SectionHeading, { Accent } from "./SectionHeading";

export default function CaseStudies() {
  return (
    <section id="case-studies" data-animate="section">
      <Container className="flex flex-col gap-10 lg:gap-20 2xl:gap-24">
        <SectionHeading>
          Case <Accent>Studies</Accent>
        </SectionHeading>
        <CaseStudyGallery studies={caseStudies} />
      </Container>
    </section>
  );
}
