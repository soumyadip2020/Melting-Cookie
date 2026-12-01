import { motion } from 'motion/react';
import { useSmoothScroll } from './SmoothScrollProvider';

export function ChocolateSection() {
  const { scrollToSection } = useSmoothScroll();

  return (
    <section
      id="dark-at-heart"
      aria-label="Dark at Heart"
      className="relative min-h-screen w-full bg-[#462516] text-[#F5ECDC] flex items-center overflow-hidden"
    >
      {/* Subtle grain and warm studio depth lighting behind the chocolate assembly */}
      <div aria-hidden="true" className="editorial-grain absolute inset-0 opacity-[0.05] pointer-events-none z-0" />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(circle at 70% 48%, rgba(112, 62, 36, 0.42) 0%, rgba(70, 37, 22, 0) 58%)',
        }}
      />

      {/* Subtle architectural dark-cocoa tonal accent block behind right stage */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute right-0 top-0 bottom-0 w-[34%] bg-[#3D1F12]/45 pointer-events-none z-10"
      />

      <div className="relative z-30 max-w-[1380px] w-full mx-auto px-6 md:px-14 lg:px-16 py-24 grid grid-cols-1 lg:grid-cols-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 max-w-[440px]"
        >
          <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#D9B694] mb-4">
            70% Single-Origin Cacao
          </p>

          <h2 className="font-editorial-display text-[clamp(3.6rem,7.2vw,6.4rem)] text-[#F5ECDC] leading-[0.89] tracking-[-0.015em]">
            <span className="block">DARK AT</span>
            <span className="block">HEART.</span>
          </h2>

          <p className="mt-6 text-[14.5px] md:text-[15.5px] leading-[1.65] tracking-[0.01em] text-[#F5ECDC]/82 max-w-[340px]">
            Hand-tempered dark chocolate tablets with beveled edges and a velvet snap—settling
            directly onto warm brown-butter dough so every edge begins to glisten.
          </p>

          <div className="mt-8">
            <button
              type="button"
              onClick={() => scrollToSection('toasted-to-perfection')}
              className="inline-flex items-center justify-center rounded-full border border-[#F5ECDC]/50 text-[#F5ECDC] px-7 py-2.5 text-[12px] font-medium tracking-[0.06em] whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-[#F5ECDC] hover:text-[#331B10] hover:border-[#F5ECDC] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#F5ECDC]"
            >
              Learn More
            </button>
          </div>
        </motion.div>

        <div className="lg:col-span-7 min-h-[300px] lg:min-h-[520px] pointer-events-none" />
      </div>
    </section>
  );
}
