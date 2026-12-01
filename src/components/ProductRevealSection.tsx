import { motion } from 'motion/react';
import { useSmoothScroll } from './SmoothScrollProvider';

interface ProductRevealSectionProps {
  onOpenOrder: () => void;
}

export function ProductRevealSection({ onOpenOrder }: ProductRevealSectionProps) {
  const { scrollToSection } = useSmoothScroll();

  return (
    <section
      id="impossible-to-resist"
      aria-label="Impossible to Resist"
      className="relative min-h-screen w-full bg-[#F5ECDC] text-[#331B10] flex flex-col justify-between overflow-hidden"
    >
      <div aria-hidden="true" className="editorial-grain absolute inset-0 opacity-[0.045] pointer-events-none z-0" />

      {/* Subtle studio tabletop horizon shading beneath the plated hero dessert */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[36%] pointer-events-none z-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(232,219,196,0) 0%, rgba(220,203,174,0.46) 100%)',
        }}
      />

      {/* Decorative curved arc typography matching Frame 00:05 */}
      <div
        aria-hidden="true"
        className="hidden md:block absolute right-[7%] lg:right-[11%] top-[24%] w-[300px] lg:w-[370px] h-[300px] lg:h-[370px] pointer-events-none z-10"
      >
        <svg viewBox="0 0 360 360" className="w-full h-full overflow-visible">
          <defs>
            <path
              id="melt-reveal-arc"
              d="M 180,30 A 150,150 0 0,1 330,180"
              fill="none"
            />
          </defs>
          <text
            fill="#331B10"
            fillOpacity="0.72"
            fontSize="11.5"
            fontWeight="600"
            letterSpacing="4.6"
            fontFamily="DM Sans, sans-serif"
          >
            <textPath href="#melt-reveal-arc" startOffset="6%">
              PREMIUM BAKING · FRESHLY MADE
            </textPath>
          </text>
        </svg>
      </div>

      {/* Main editorial reveal content */}
      <div className="relative z-30 flex-1 flex items-center">
        <div className="max-w-[1380px] w-full mx-auto px-6 md:px-14 lg:px-16 pt-20 pb-12 grid grid-cols-1 lg:grid-cols-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 max-w-[440px]"
          >
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#8B6244] mb-4">
              Daily Small-Batch Drop
            </p>

            <h2 className="font-editorial-display text-[clamp(3.4rem,6.6vw,5.8rem)] text-[#331B10] leading-[0.89] tracking-[-0.02em]">
              <span className="block">IMPOSSIBLE</span>
              <span className="block">TO RESIST.</span>
            </h2>

            <p className="mt-6 text-[14.5px] md:text-[15.5px] leading-[1.6] text-[#5F4130] max-w-[330px]">
              Baked fresh each morning in small numbered runs and sealed warm for peak melt.
              Reserve your tasting box before today&apos;s batch closes.
            </p>

            <div className="mt-8 flex items-center gap-4">
              <button
                type="button"
                onClick={onOpenOrder}
                className="inline-flex items-center justify-center rounded-full bg-[#331B10] text-[#F5ECDC] px-7 py-3 text-[12px] font-semibold tracking-[0.09em] uppercase whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-[#4A2817] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#331B10]"
              >
                Reserve Box
              </button>
            </div>
          </motion.div>

          <div className="lg:col-span-7 min-h-[340px] lg:min-h-[540px] pointer-events-none" />
        </div>
      </div>

      {/* Quiet minimal editorial footer */}
      <footer className="relative z-30 border-t border-[#331B10]/10 bg-[#EFE3CE]/65">
        <div className="max-w-[1380px] mx-auto px-6 md:px-14 lg:px-16 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-[#5F4130]">
          <div className="flex items-center gap-3">
            <span className="font-editorial-display text-sm tracking-[0.08em] text-[#331B10]">
              MELT CLUB
            </span>
            <span aria-hidden="true" className="text-[#331B10]/30">
              ·
            </span>
            <span>Small-Batch Artisanal S&apos;mores Bakery</span>
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => scrollToSection('made-to-melt')}
              className="hover:text-[#331B10] transition-colors cursor-pointer"
            >
              Back to Top
            </button>
            <span aria-hidden="true" className="text-[#331B10]/30">
              /
            </span>
            <button
              type="button"
              onClick={onOpenOrder}
              className="hover:text-[#331B10] transition-colors cursor-pointer"
            >
              Tasting Boxes
            </button>
            <span aria-hidden="true" className="text-[#331B10]/30">
              /
            </span>
            <span>© {new Date().getFullYear()} MELT CLUB</span>
          </div>
        </div>
      </footer>
    </section>
  );
}
