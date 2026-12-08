import React from 'react';
import type { AppRoute } from './Navbar';

interface FooterProps {
  onNavigate: (path: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const link = (label: string, path: AppRoute) => (
    <a
      href={`#${path}`}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(path);
      }}
      className="text-sm text-[#D1D5DB] hover:text-white transition-colors whitespace-nowrap"
    >
      {label}
    </a>
  );

  return (
    <footer className="bg-[#14171A] text-white border-t border-[#272B30]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-1">
            <div className="font-display text-2xl font-semibold tracking-tight text-white">
              Acacia &amp; Stone
            </div>
            <p className="mt-3 text-sm text-[#9CA3AF] leading-relaxed">
              Licensed Kenyan residential, coastal, and commercial property advisory. Regulated by
              the Estate Agents Registration Board (EARB).
            </p>
            <p className="mt-4 text-xs text-[#9CA3AF]">
              Riverside Drive, Westlands · Nairobi, Kenya
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#9CA3AF]">
              Discover
            </h3>
            <ul className="mt-4 space-y-2.5">
              <li>{link('All Properties', '/listings')}</li>
              <li>{link('Interactive Map Search', '/search')}</li>
              <li>{link('Submit a Property', '/submit')}</li>
              <li>{link('About Our Practice', '/about')}</li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#9CA3AF]">
              Advisory &amp; Operations
            </h3>
            <ul className="mt-4 space-y-2.5">
              <li>{link('Licensed Advisors', '/agents')}</li>
              <li>{link('Schedule a Consultation', '/contact')}</li>
              <li>{link('Admin Dashboard', '/admin')}</li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#9CA3AF]">
              Direct Desk
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#D1D5DB] tabular-nums">
              <li>+254 722 482 100</li>
              <li>advisory@acaciaandstone.co.ke</li>
              <li>Mon – Sat: 8:30 AM – 5:30 PM EAT</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#9CA3AF]">
          <p>© {new Date().getFullYear()} Acacia &amp; Stone Realty Ltd. All rights reserved.</p>
          <p>Prices quoted in Kenyan Shillings (KSh) · Verified Title Documentation</p>
        </div>
      </div>
    </footer>
  );
}
