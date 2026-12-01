import { motion } from 'motion/react';
import { useSmoothScroll } from './SmoothScrollProvider';

export function HeroSection() {
  const { scrollToSection } = useSmoothScroll();

  return (
    <section
      id="made-to-melt"
      aria-label="Made to Melt"
      className="relative min-h-screen w-full bg-[#F5ECDC] text-[#331B10] flex items-center overflow-hidden pt-[66px]"
    >
      {/* Subtle vintage editorial paper texture */}
      <div aria-hidden="true" className="editorial-grain absolute inset-0 opacity-[0.045] pointer-events-none z-0" />

      {/* Warm subtle studio vignette behind the right product stage */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(circle at 72% 52%, rgba(255, 250, 240, 0.72) 0%, rgba(245, 236, 220, 0) 56%)',
        }}
      />

      <div className="relative z-30 max-w-[1380px] w-full mx-auto px-6 md:px-14 lg:px-16 py-16 md:py-20 grid grid-cols-1 lg:grid-cols-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 max-w-[440px]"
        >
          <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#8B6244] mb-4">
            Melt Editorial
          </p>

          <h1 className="font-editorial-display text-[clamp(4.1rem,8.4vw,7.4rem)] text-[#331B10] leading-[0.88] tracking-[-0.025em]">
            <span className="block">MADE</span>
            <span className="block">TO</span>
            <span className="block">MELT.</span>
          </h1>

          <p className="mt-6 text-[14.5px] md:text-[15.5px] leading-[1.6] text-[#5F4130] max-w-[335px]">
            Warm brown-butter dough baked to golden-crisp edges, folded with molten pools of
            single-origin dark chocolate.
          </p>

          <div className="mt-8">
            <button
              type="button"
              onClick={() => scrollToSection('dark-at-heart')}
              className="inline-flex items-center justify-center rounded-full bg-[#331B10] text-[#F5ECDC] px-7 py-3 text-[12px] font-semibold tracking-[0.09em] uppercase whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-[#4B2918] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#331B10]"
            >
              Read More
            </button>
          </div>
        </motion.div>

        {/* Right spacer reserved cleanly for the persistent 3D WebGL hero cookie */}
        <div className="lg:col-span-7 min-h-[300px] lg:min-h-[520px] pointer-events-none" />
      </div>
    </section>
  );
}
