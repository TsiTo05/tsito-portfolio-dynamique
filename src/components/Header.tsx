import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  activeSection: string;
}

const NAV_ITEMS = [
  { id: 'accueil', label: 'Accueil', href: '#accueil' },
  { id: 'realisations', label: 'Réalisations', href: '#realisations' },
  { id: 'a-propos', label: 'À propos', href: '#a-propos' },
  { id: 'contact', label: 'Contact', href: '#contact' },
] as const;

export function Header({ activeSection }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-200 ${
        scrolled || mobileOpen
          ? 'bg-[#090909]/92 backdrop-blur-md border-b border-white/[0.08]'
          : 'bg-gradient-to-b from-[#090909]/95 via-[#090909]/60 to-transparent'
      }`}
    >
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand wordmark */}
        <a
          href="#accueil"
          className="font-display text-[22px] sm:text-[24px] font-bold tracking-[-0.05em] text-[#f5f5f5] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f04444]"
        >
          TsiTo Erneste<span className="text-[#f04444]">.</span>
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={`py-1 text-[13px] font-medium tracking-[0.04em] border-b-2 transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f04444] ${
                  isActive
                    ? 'text-[#f04444] border-[#f04444]'
                    : 'text-[#d4d4d4] border-transparent hover:text-[#f5f5f5] hover:border-white/30'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#contact"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#f04444] hover:bg-[#b92727] text-white text-[13px] font-semibold tracking-[0.02em] transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f04444]"
          >
            Me contacter
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-white/15 text-[#f5f5f5] hover:border-[#f04444] hover:text-[#f04444] transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Navigation mobile"
          className="md:hidden border-t border-white/[0.08] bg-[#090909] px-5 py-4 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={handleLinkClick}
                className={`py-3 px-2 text-[15px] font-medium border-b border-white/[0.06] last:border-b-0 transition-colors ${
                  isActive ? 'text-[#f04444]' : 'text-[#e5e5e5] hover:text-[#f04444]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
          <a
            href="#contact"
            onClick={handleLinkClick}
            className="mt-3 inline-flex items-center justify-center px-5 py-3 rounded-full bg-[#f04444] hover:bg-[#b92727] text-white text-[14px] font-semibold transition-colors"
          >
            Me contacter
          </a>
        </nav>
      )}
    </header>
  );
}
