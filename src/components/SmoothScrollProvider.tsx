import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const SECTION_IDS = [
  'made-to-melt',
  'dark-at-heart',
  'toasted-to-perfection',
  'the-perfect-stack',
  'feel-the-melt',
  'impossible-to-resist',
] as const;

export type SectionId = (typeof SECTION_IDS)[number];

interface SmoothScrollContextValue {
  scrollProgressRef: MutableRefObject<number>;
  activeSection: number;
  isDarkSection: boolean;
  reducedMotion: boolean;
  scrollToSection: (target: number | SectionId) => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue | null>(null);

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const scrollProgressRef = useRef<number>(0);
  const lenisRef = useRef<Lenis | null>(null);
  const [activeSection, setActiveSection] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const computeProgress = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        scrollProgressRef.current = 0;
        return 0;
      }
      const p = Math.min(1, Math.max(0, window.scrollY / docHeight));
      scrollProgressRef.current = p;

      const idx = Math.min(
        SECTION_IDS.length - 1,
        Math.max(0, Math.round(p * (SECTION_IDS.length - 1)))
      );
      setActiveSection((prev) => (prev === idx ? prev : idx));
      return p;
    };

    computeProgress();

    // Initialize Lenis smooth scroll synchronized with GSAP ScrollTrigger
    let lenis: Lenis | null = null;
    let rafCallback: ((time: number) => void) | null = null;

    if (!reducedMotion) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.4,
      });
      lenisRef.current = lenis;

      lenis.on('scroll', () => {
        computeProgress();
        ScrollTrigger.update();
      });

      rafCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    }

    const onNativeScroll = () => {
      computeProgress();
    };
    const onResize = () => {
      computeProgress();
      ScrollTrigger.refresh();
    };

    window.addEventListener('scroll', onNativeScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', onNativeScroll);
      window.removeEventListener('resize', onResize);
      if (rafCallback) {
        gsap.ticker.remove(rafCallback);
      }
      if (lenis) {
        lenis.destroy();
        lenisRef.current = null;
      }
    };
  }, [reducedMotion]);

  const scrollToSection = useCallback(
    (target: number | SectionId) => {
      const id = typeof target === 'number' ? SECTION_IDS[target] : target;
      const el = document.getElementById(id);
      if (!el) return;

      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(el, { offset: 0, duration: 1.25 });
      } else {
        el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    },
    [reducedMotion]
  );

  // Dark chocolate sections are index 1 ("DARK AT HEART.") and index 4 ("FEEL THE MELT.")
  const isDarkSection = activeSection === 1 || activeSection === 4;

  const value = useMemo(
    () => ({
      scrollProgressRef,
      activeSection,
      isDarkSection,
      reducedMotion,
      scrollToSection,
    }),
    [activeSection, isDarkSection, reducedMotion, scrollToSection]
  );

  return (
    <SmoothScrollContext.Provider value={value}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

export function useSmoothScroll() {
  const ctx = useContext(SmoothScrollContext);
  if (!ctx) {
    throw new Error('useSmoothScroll must be used within SmoothScrollProvider');
  }
  return ctx;
}
