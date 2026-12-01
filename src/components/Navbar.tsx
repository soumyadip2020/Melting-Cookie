import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useSmoothScroll, type SectionId } from './SmoothScrollProvider';

interface NavbarProps {
  onOpenAuth: () => void;
  memberEmail: string | null;
}

const NAV_ITEMS: { label: string; target: SectionId }[] = [
  { label: 'Flavors', target: 'dark-at-heart' },
  { label: 'Craft', target: 'toasted-to-perfection' },
  { label: 'Ingredients', target: 'the-perfect-stack' },
  { label: 'Story', target: 'impossible-to-resist' },
];

export function Navbar({ onOpenAuth, memberEmail }: NavbarProps) {
  const { scrollToSection } = useSmoothScroll();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (target: SectionId) => {
    setMobileMenuOpen(false);
    scrollToSection(target);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#F5ECDC]/95 border-b border-[#331B10]/12">
      <div className="max-w-[1380px] mx-auto h-[66px] px-6 md:px-10 flex items-center justify-between gap-8">
        {/* Zone 1: MELT CLUB stacked editorial wordmark */}
        <a
          href="#made-to-melt"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('made-to-melt');
          }}
          aria-label="MELT CLUB — Back to top"
          className="inline-flex flex-col items-start leading-none whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#331B10]"
        >
          <span className="font-editorial-display text-[22px] tracking-[0.06em] text-[#2E1A11]">
            MELT
          </span>
          <span className="text-[8.5px] font-semibold tracking-[0.38em] uppercase text-[#5C3B28] pl-[1px] mt-[2px]">
            CLUB
          </span>
        </a>

        {/* Zone 2: Minimal centered navigation links with editorial '/' separators */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-3.5 text-[13px] font-medium text-[#46291A]"
        >
          {NAV_ITEMS.map((item, idx) => (
            <div key={item.label} className="flex items-center gap-3.5">
              <a
                href={`#${item.target}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.target);
                }}
                className="relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 hover:text-[#2E1A11] after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-0 after:bg-[#331B10] after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#331B10]"
              >
                {item.label}
              </a>
              {idx < NAV_ITEMS.length - 1 && (
                <span aria-hidden="true" className="text-[#331B10]/28 select-none text-xs">
                  /
                </span>
              )}
            </div>
          ))}
        </nav>

        {/* Zone 3: Single dark espresso rounded CTA button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAuth}
            className="hidden sm:inline-flex items-center justify-center rounded-full bg-[#331B10] text-[#F5ECDC] px-5 py-2 text-[12px] font-medium tracking-[0.02em] whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-[#4A2817] hover:-translate-y-[1px] active:translate-y-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#331B10]"
          >
            {memberEmail ? 'Member Club' : 'Sign In Now'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#331B10]/20 text-[#331B10] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#F5ECDC] border-b border-[#331B10]/15 px-6 py-5 flex flex-col gap-4">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.label}
              href={`#${item.target}`}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(item.target);
              }}
              className="text-base font-medium text-[#331B10] py-1"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenAuth();
            }}
            className="mt-1 inline-flex items-center justify-center rounded-full bg-[#331B10] text-[#F5ECDC] px-5 py-2.5 text-sm font-medium cursor-pointer"
          >
            {memberEmail ? 'Member Club' : 'Sign In Now'}
          </button>
        </div>
      )}
    </header>
  );
}
