import { motion } from 'motion/react';
import { useSmoothScroll } from './SmoothScrollProvider';

export function FinalAssemblySection() {
  const { scrollToSection } = useSmoothScroll();

  return (
    <section
      id="feel-the-melt"
      aria-label="Feel the Melt"
      className="relative min-h-[114vh] w-full bg-[#462516] text-[#F5ECDC] flex flex-col justify-between overflow-hidden"
    >
      <div aria-hidden="true" className="editorial-grain absolute inset-0 opacity-[0.05] pointer-events-none z-0" />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(circle at 68% 44%, rgba(124, 68, 38, 0.44) 0%, rgba(70, 37, 22, 0) 56%)',
        }}
      />

      {/* Main content row */}
      <div className="relative z-30 flex-1 flex items-center">
        <div className="max-w-[1380px] w-full mx-auto px-6 md:px-14 lg:px-16 py-24 grid grid-cols-1 lg:grid-cols-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 max-w-[440px]"
          >
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#D9B694] mb-4">
              Warm Compression
            </p>

            <h2 className="font-editorial-display text-[clamp(3.8rem,7.8vw,6.8rem)] text-[#F5ECDC] leading-[0.88] tracking-[-0.015em]">
              <span className="block">FEEL THE</span>
              <span className="block">MELT.</span>
            </h2>

            <p className="mt-6 text-[14.5px] md:text-[15.5px] leading-[1.65] tracking-[0.01em] text-[#F5ECDC]/82 max-w-[345px]">
              As the warm top cookie presses down, toasted marshmallow yields into soft molten
              ribbons—fusing crisp dough and dark cacao into one decadent bite.
            </p>

            <div className="mt-8">
              <button
                type="button"
                onClick={() => scrollToSection('impossible-to-resist')}
                className="inline-flex items-center justify-center rounded-full border border-[#F5ECDC]/50 text-[#F5ECDC] px-7 py-2.5 text-[12px] font-medium tracking-[0.06em] whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-[#F5ECDC] hover:text-[#331B10] hover:border-[#F5ECDC] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#F5ECDC]"
              >
                Learn More
              </button>
            </div>
          </motion.div>

          <div className="lg:col-span-7 min-h-[300px] lg:min-h-[480px] pointer-events-none" />
        </div>
      </div>

      {/* Organic chocolate & caramel transitional ribbon banner: ONE BITE. PURE MELT. */}
      <div className="relative z-10 w-full pt-8">
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 150"
          preserveAspectRatio="none"
          className="block w-full h-[76px] md:h-[108px]"
        >
          {/* Caramel molten wave layer */}
          <path
            d="M0,48 C220,108 420,4 720,56 C1020,108 1240,18 1440,62 L1440,150 L0,150 Z"
            fill="#CC803C"
          />
          {/* Deep espresso-chocolate organic ribbon */}
          <path
            d="M0,78 C280,126 510,34 810,82 C1080,124 1280,58 1440,86 L1440,150 L0,150 Z"
            fill="#331B10"
          />
        </svg>

        <div className="bg-[#331B10] py-5 md:py-6 px-6 border-y border-[#F5ECDC]/10">
          <div className="max-w-[1380px] mx-auto flex items-center justify-between gap-6">
            <span className="hidden sm:block h-[1px] flex-1 bg-[#CC803C]/45" aria-hidden="true" />
            <p className="font-editorial-display text-[clamp(1.5rem,3vw,2.35rem)] tracking-[0.14em] text-[#F5ECDC] text-center whitespace-nowrap">
              ONE BITE. PURE MELT.
            </p>
            <span className="hidden sm:block h-[1px] flex-1 bg-[#CC803C]/45" aria-hidden="true" />
          </div>
        </div>

        {/* Smooth organic transition curve into Section 06 warm cream */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 70"
          preserveAspectRatio="none"
          className="block w-full h-[36px] md:h-[52px] bg-[#331B10]"
        >
          <path
            d="M0,0 C360,64 1040,64 1440,6 L1440,70 L0,70 Z"
            fill="#F5ECDC"
          />
        </svg>
      </div>
    </section>
  );
}
