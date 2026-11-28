import CaseStudies from "@/components/CaseStudies";
import Certificates from "@/components/Certificates";
import CursorDot from "@/components/CursorDot";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import PageAnimations from "@/components/PageAnimations";
import ScrollToTop from "@/components/ScrollToTop";
import Skills from "@/components/Skills";
import Tools from "@/components/Tools";

export default function Home() {
  return (
    <div className="flex flex-col gap-15 md:gap-22.5 lg:gap-30 2xl:gap-35 3xl:gap-40">
      <Navbar />
      <main className="flex flex-col gap-15 md:gap-22.5 lg:gap-30 2xl:gap-35 3xl:gap-40">
        <Hero />
        <Skills />
        <Tools />
        <CaseStudies />
        <Certificates />
      </main>
      <Footer />
      <ScrollToTop />
      <CursorDot />
      <PageAnimations />
    </div>
  );
}
