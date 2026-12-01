import { motion } from 'motion/react';
import { useSmoothScroll } from './SmoothScrollProvider';

export function MarshmallowSection() {
  const { scrollToSection } = useSmoothScroll();

  return (
    <section
      id="toasted-to-perfection"
      aria-label="Toasted to Perfection"
      className="relative min-h-screen w-full bg-[#CC803C] text-[#331B10] flex items-center overflow-hidden"
    >
      <div aria-hidden="true" className="editorial-grain absolute inset-0 opacity-[0.04] pointer-events-none z-0" />

      {/* Oversized tone-on-tone caramel geometric sculptural background shapes (Frame 00:02) */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        <div
          className="absolute right-[-6%] top-[-12%] w-[46vw] max-w-[660px] h-[52vh] bg-[#BE7331]/70"
          style={{ transform: 'skewX(-18deg)' }}
        />
        <div
          className="absolute right-[10%] bottom-[-8%] w-[36vw] max-w-[520px] h-[44vh] bg-[#D68E4A]/55"
          style={{ transform: 'skewX(-18deg)' }}
        />
        <div className="absolute left-[46%] bottom-0 w-[18vw] h-[34vh] bg-[#B66A29]/45" />
      </div>

      <div className="relative z-30 max-w-[1380px] w-full mx-auto px-6 md:px-14 lg:px-16 py-24 grid grid-cols-1 lg:grid-cols-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 max-w-[460px]"
        >
          <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#4E2A14] mb-4">
            Vanilla Bean Craft
          </p>

          <h2 className="font-editorial-display text-[clamp(3.3rem,6.4vw,5.6rem)] text-[#331B10] leading-[0.9] tracking-[-0.02em]">
            <span className="block">TOASTED TO</span>
            <span className="block">PERFECTION.</span>
          </h2>

          <p className="mt-6 text-[14.5px] md:text-[15.5px] leading-[1.6] text-[#3F2212] max-w-[345px]">
            Hand-whipped Madagascar vanilla bean marshmallow, kissed with open flame to form a
            delicate amber-caramel crust over a weightless molten center.
          </p>

          <div className="mt-8">
            <button
              type="button"
              onClick={() => scrollToSection('the-perfect-stack')}
              className="inline-flex items-center justify-center rounded-full bg-[#331B10] text-[#F5ECDC] px-7 py-2.5 text-[12px] font-medium tracking-[0.06em] whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-[#492716] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#331B10]"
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
