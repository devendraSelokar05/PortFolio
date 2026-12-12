"use client";

import dynamic from "next/dynamic";

// Import the Hero section normally since it's the first visible component
import Hero from "@/components/sections/hero";

// Dynamically import other sections to improve initial load time
const About = dynamic(() => import("@/components/sections/about"), {
  ssr: true
});
const Projects = dynamic(() => import("@/components/sections/projects"), {
  ssr: true
});
const Experience = dynamic(() => import("@/components/sections/experience"), {
  ssr: true
});
const Skills = dynamic(() => import("@/components/sections/skills"), {
  ssr: true
});
// const Testimonials = dynamic(() => import("@/components/sections/testimonials"), {
//   ssr: true
// });
const Blog = dynamic(() => import("@/components/sections/blog"), {
  ssr: true
});
const Contact = dynamic(() => import("@/components/sections/contact"), {
  ssr: true
});
const Footer = dynamic(() => import("@/components/sections/footer"), {
  ssr: true
});
export default function Home() {
  return <main className="min-h-screen overflow-x-hidden">
      <Hero />
      <About />
      <Projects />
      <Experience />
      <Skills />
      {/* <Testimonials /> */}
      <Blog />
      <Contact />
      <Footer />
    </main>;
}