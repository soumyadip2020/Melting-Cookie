import { ChevronRight, ChevronUp, MessageSquare } from 'lucide-react';
import { SECTION_IDS, useSmoothScroll } from './SmoothScrollProvider';

const SECTION_LABELS = [
  'Made to Melt',
  'Dark at Heart',
  'Toasted to Perfection',
  'The Perfect Stack',
  'Feel the Melt',
  'Impossible to Resist',
];

interface SectionNavigationProps {
  onOpenConcierge: () => void;
}

export function SectionNavigation({ onOpenConcierge }: SectionNavigationProps) {
  const { activeSection, isDarkSection, scrollToSection } = useSmoothScroll();

  const isLast = activeSection === SECTION_IDS.length - 1;
  const handleNext = () => {
    scrollToSection(isLast ? 0 : activeSection + 1);
  };

  return (
    <>
      {/* Bottom-center editorial pagination dots matching reference frames */}
      <nav
        aria-label="Section progress"
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2.5"
      >
        {SECTION_IDS.map((id, idx) => {
          const active = idx === activeSection;
          return (
            <button
              key={id}
              type="button"
              onClick={() => scrollToSection(idx)}
              aria-label={`Jump to section ${idx + 1}: ${SECTION_LABELS[idx]}`}
              aria-current={active ? 'step' : undefined}
              className="group p-1.5 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#331B10]"
            >
              <span
                className={`block rounded-full transition-all duration-200 ${
                  active
                    ? isDarkSection
                      ? 'w-2.5 h-2.5 bg-[#F5ECDC]'
                      : 'w-2.5 h-2.5 bg-[#331B10]'
                    : isDarkSection
                      ? 'w-2 h-2 border border-[#F5ECDC]/55 bg-transparent group-hover:bg-[#F5ECDC]/45'
                      : 'w-2 h-2 border border-[#331B10]/45 bg-transparent group-hover:bg-[#331B10]/35'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* Right-edge circular section advance control (Frames 00:01 - 00:05) */}
      <button
        type="button"
        onClick={handleNext}
        aria-label={isLast ? 'Return to top section' : `Next section: ${SECTION_LABELS[activeSection + 1]}`}
        className={`hidden md:flex fixed right-6 lg:right-8 top-1/2 -translate-y-1/2 z-40 w-10 h-10 rounded-full items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer shadow-md focus-visible:outline-2 focus-visible:outline-offset-3 ${
          isDarkSection
            ? 'bg-[#F5ECDC] text-[#331B10] hover:bg-[#FFF8EC] focus-visible:outline-[#F5ECDC]'
            : 'bg-[#331B10] text-[#F5ECDC] hover:bg-[#4B2918] focus-visible:outline-[#331B10]'
        }`}
      >
        {isLast ? (
          <ChevronUp className="w-4 h-4 stroke-[2.25]" />
        ) : (
          <ChevronRight className="w-4 h-4 stroke-[2.25] translate-x-[0.5px]" />
        )}
      </button>

      {/* Bottom-right floating circular concierge / tasting box button (visible across all 6 frames) */}
      <button
        type="button"
        onClick={onOpenConcierge}
        aria-label="Open MELT CLUB tasting box and concierge"
        className={`fixed right-5 bottom-5 md:right-7 md:bottom-6 z-40 w-11 h-11 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer shadow-lg focus-visible:outline-2 focus-visible:outline-offset-3 ${
          isDarkSection
            ? 'bg-[#F5ECDC] text-[#331B10] hover:bg-[#FFF8EC] focus-visible:outline-[#F5ECDC]'
            : 'bg-[#331B10] text-[#F5ECDC] hover:bg-[#4B2918] focus-visible:outline-[#331B10]'
        }`}
      >
        <MessageSquare className="w-[18px] h-[18px] stroke-[2]" />
      </button>
    </>
  );
}
