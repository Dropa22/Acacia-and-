import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type AppRoute =
  | '/'
  | '/listings'
  | '/search'
  | '/agents'
  | '/about'
  | '/contact'
  | '/submit'
  | '/admin'
  | `/property/${string}`;

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: AppRoute) => void;
}

const NAV_LINKS: { label: string; path: AppRoute }[] = [
  { label: 'Listings', path: '/listings' },
  { label: 'Search', path: '/search' },
  { label: 'Agents', path: '/agents' },
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
];

export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (path: AppRoute) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E4E4E0]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark (Single Text Element) */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('/');
          }}
          className="font-display text-2xl font-semibold tracking-tight text-[#14171A] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5132] rounded"
        >
          Acacia &amp; Stone
        </a>

        {/* Zone 2: 5 Single-Line Text Navigation Links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => {
            const isActive =
              currentPath === item.path ||
              (item.path === '/listings' && currentPath.startsWith('/property/'));
            return (
              <a
                key={item.path}
                href={`#${item.path}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.path);
                }}
                className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b-2 ${
                  isActive
                    ? 'text-[#0F5132] border-[#0F5132]'
                    : 'text-[#525860] border-transparent hover:text-[#14171A] hover:border-[#E4E4E0]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Drawer Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('/submit')}
            className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D25] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2"
          >
            Submit Property
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E4E4E0] text-[#14171A] hover:bg-[#EFEFED] transition-colors"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-[#E4E4E0] px-4 py-4 space-y-1">
          {NAV_LINKS.map((item) => (
            <a
              key={item.path}
              href={`#${item.path}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.path);
              }}
              className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                currentPath === item.path
                  ? 'bg-[#0F5132]/10 text-[#0F5132]'
                  : 'text-[#14171A] hover:bg-[#EFEFED]'
              }`}
            >
              {item.label}
            </a>
          ))}
          <a
            href="#/admin"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('/admin');
            }}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[#525860] hover:bg-[#EFEFED]"
          >
            Admin Dashboard
          </a>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleLinkClick('/submit')}
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D25]"
            >
              Submit Property
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
