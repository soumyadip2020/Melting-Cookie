import { motion } from 'motion/react';
import { useSmoothScroll } from './SmoothScrollProvider';

export function PerfectStackSection() {
  const { scrollToSection } = useSmoothScroll();

  return (
    <section
      id="the-perfect-stack"
      aria-label="The Perfect Stack"
      className="relative min-h-screen w-full bg-[#F5ECDC] text-[#331B10] flex items-center overflow-hidden"
    >
      <div aria-hidden="true" className="editorial-grain absolute inset-0 opacity-[0.045] pointer-events-none z-0" />

      {/* Oversized cream-toned architectural relief blocks behind the product stack (Frame 00:03) */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        <div className="absolute right-[4%] top-[12%] w-[44vw] max-w-[640px] h-[34vh] bg-[#EAE0CC]" />
        <div className="absolute right-[14%] bottom-[8%] w-[36vw] max-w-[540px] h-[38vh] bg-[#E3D6BE]/80" />
        <div className="absolute right-0 bottom-0 w-[20vw] h-[54vh] bg-[#DDD0B6]/60" />
      </div>

      <div className="relative z-30 max-w-[1380px] w-full mx-auto px-6 md:px-14 lg:px-16 py-24 grid grid-cols-1 lg:grid-cols-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 max-w-[440px]"
        >
          <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#8B6244] mb-4">
            The Perfect Ratio
          </p>

          <h2 className="font-editorial-display text-[clamp(3.8rem,7.8vw,6.8rem)] text-[#331B10] leading-[0.88] tracking-[-0.02em]">
            <span className="block">THE</span>
            <span className="block">PERFECT</span>
            <span className="block">STACK.</span>
          </h2>

          <p className="mt-6 text-[14.5px] md:text-[15.5px] leading-[1.6] text-[#5F4130] max-w-[335px]">
            Four calibrated layers aligned in warm suspension—crisp brown-butter cookie, dark
            cacao slab, toasted mallow cloud, and a golden sea-salt crown.
          </p>

          <div className="mt-8">
            <button
              type="button"
              onClick={() => scrollToSection('feel-the-melt')}
              className="inline-flex items-center justify-center rounded-full bg-[#331B10] text-[#F5ECDC] px-7 py-2.5 text-[12px] font-semibold tracking-[0.08em] uppercase whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-[#4A2817] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#331B10]"
            >
              Feel the Melt
            </button>
          </div>
        </motion.div>

        <div className="lg:col-span-7 min-h-[300px] lg:min-h-[520px] pointer-events-none" />
      </div>
    </section>
  );
}
