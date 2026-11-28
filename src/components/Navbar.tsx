import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NAV_LINKS } from '../data/portfolioData';

interface NavbarProps {
  onNavigate: (href: string) => void;
}

export function Navbar({ onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    onNavigate(href);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'border-b border-[#ff3a3a]/20 bg-[#060203]/85 backdrop-blur-md'
          : 'border-b border-transparent bg-[#060203]/65 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-5 sm:px-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('#top');
          }}
          className="font-display inline-flex shrink-0 items-center text-xl font-extrabold tracking-tight text-[#f7f4f4] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff3b3b]"
        >
          DHANUSH
          <span
            aria-hidden="true"
            className="ml-0.5 inline-block h-2 w-2 rounded-full bg-[#ff3b3b] shadow-[0_0_12px_#ff3b3b]"
          />
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(link.href);
              }}
              className="relative shrink-0 py-1 text-sm font-medium text-[#b7a9aa] whitespace-nowrap transition-colors duration-200 hover:text-[#f7f4f4] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#ff3b3b] after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff3b3b]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('#contact');
            }}
            className="hidden shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#e51d25] to-[#ff3b3b] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(229,29,37,0.45)] whitespace-nowrap transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_32px_rgba(255,59,59,0.68)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff3b3b] sm:inline-flex"
          >
            Let&apos;s Talk
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#ff3a3a]/25 bg-[#14080a]/80 text-[#f7f4f4] transition-colors hover:border-[#ff3b3b]/60 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff3b3b] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[#ff3a3a]/20 bg-[#0b0305]/96 px-5 pb-6 pt-4 backdrop-blur-xl lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.href);
                }}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-[#e6dbdc] transition-colors hover:bg-[#e51d25]/15 hover:text-white"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('#contact');
              }}
              className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-full bg-gradient-to-r from-[#e51d25] to-[#ff3b3b] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(229,29,37,0.45)]"
            >
              Let&apos;s Talk
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
