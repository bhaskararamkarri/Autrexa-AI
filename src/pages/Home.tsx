import Hero from '../components/Hero';
import Marquee from '../components/Marquee';
import Services from '../components/Services';
import Agents from '../components/Agents';
import Stats from '../components/Stats';
import Work from '../components/Work';
import Workflow from '../components/Workflow';
import Process from '../components/Process';
import Connections from '../components/Connections';
import Testimonials from '../components/Testimonials';
import CompanyLogos from '../components/CompanyLogos';
import Pricing from '../components/Pricing';
import FAQ from '../components/FAQ';
import { motion } from 'motion/react';

export default function Home() {
  const handleAnchorClick = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <Hero />
      <Marquee />
      <Services />
      <Agents />
      <Stats />
      <Work />
      <Workflow />
      <Process />
      <Connections />
      <Testimonials />
      <CompanyLogos />
      
      {/* Results Reveal Section */}
      <section id="cta" className="py-20 flex items-center justify-center bg-indigo-600 overflow-hidden relative">
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="max-w-7xl mx-auto px-6 relative z-10 w-full flex justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="text-center flex flex-col items-center"
          >
            <h2 className="text-4xl md:text-6xl lg:text-8xl font-bold font-display italic tracking-tighter mb-8 max-w-4xl">
              Ready to transform your business?
            </h2>
            <button 
              onClick={() => handleAnchorClick('pricing')}
              className="px-8 py-4 bg-white text-black rounded-full text-lg md:text-xl font-bold hover:scale-110 transition-transform shadow-2xl shadow-black/10"
            >
              Get Started Now
            </button>
          </motion.div>
        </div>
      </section>

      <Pricing />
      <FAQ />
    </>
  );
}
