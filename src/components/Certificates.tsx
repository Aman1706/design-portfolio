import Image from "next/image";
import { certificates } from "@/data/content";
import Container from "./Container";
import SectionHeading, { Accent } from "./SectionHeading";

export default function Certificates() {
  return (
    <section id="certificates" data-animate="section">
      <Container className="flex flex-col gap-10 lg:gap-20 2xl:gap-24">
        <SectionHeading>
          <Accent>Certificates</Accent> Achieved
        </SectionHeading>

        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2" data-animate="list">
          {certificates.map((cert) => (
            <li
              key={cert.title}
              // Grows slightly on hover (`scale`, not `transform`, so it doesn't fight the GSAP reveal)
              className="flex items-center gap-5 rounded-[22px] border border-ink/8 bg-card py-2.5 pr-6 pl-2.5 transition-[scale] duration-300 ease-out hover:scale-[1.02] motion-reduce:transition-none"
              data-animate="certificate"
            >
              <Image
                src={cert.logo}
                alt=""
                width={112}
                height={112}
                className="size-20 shrink-0 rounded-[14px] border border-ink/6 object-cover md:size-28"
              />
              <div className="flex min-w-0 flex-col gap-2">
                <h3 className="font-display text-[20px] leading-[1.2] font-bold md:text-[22px] 3xl:text-[24px]">
                  {cert.title}
                </h3>
                <p className="text-[16px] leading-[1.4] text-ink-soft">
                  {cert.issuer} · {cert.date}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
