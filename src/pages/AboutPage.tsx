import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { AppRoute } from '../components/Navbar';
import { SafeImage } from '../components/SafeImage';

interface AboutPageProps {
  onNavigate: (path: AppRoute) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div>
      <section className="bg-white border-b border-[#E4E4E0]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium tracking-wider uppercase text-[#0F5132]">
                Our Practice
              </p>
              <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#14171A] leading-tight text-balance">
                Built to bring institutional clarity to Kenyan real estate.
              </h1>
              <p className="mt-5 text-base text-[#525860] leading-relaxed">
                Acacia &amp; Stone Realty was established in Nairobi to solve the two hardest
                problems in Kenyan property transactions: unverified title provenance and opaque
                asking prices. Every residence, commercial floor, and coastal estate in our
                portfolio undergoes document verification before it is presented to buyers or
                tenants.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/listings')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D25] transition-colors"
                >
                  View Portfolio
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="px-5 py-2.5 text-sm font-semibold text-[#14171A] border border-[#E4E4E0] rounded-lg hover:bg-[#EFEFED] transition-colors"
                >
                  Speak With Us
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[300px] rounded-xl overflow-hidden border border-[#E4E4E0]">
                <SafeImage
                  src="/src/assets/images/listing_westlands_penthouse_1796735318000.jpg"
                  alt="Modern Nairobi penthouse interior overlooking Westlands skyline"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <h2 className="font-display text-3xl font-semibold text-[#14171A]">
              How We Verify Every Mandate
            </h2>
            <p className="mt-3 text-sm text-[#525860] leading-relaxed">
              From Ardhi Sasa title searches to county rates clearance and diplomatic lease
              compliance, our team coordinates with Kenyan conveyancing advocates at every step.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#E4E4E0] border-y border-[#E4E4E0]">
            <div className="py-6">
              <h3 className="text-lg font-semibold text-[#14171A]">
                01. Official Registry &amp; Freehold / Leasehold Verification
              </h3>
              <p className="mt-2 text-sm text-[#525860] leading-relaxed">
                Prior to marketing, we confirm registered ownership, remaining leasehold tenure (for
                urban sectional and 99-year titles), and absence of encumbrances or caveats.
              </p>
            </div>
            <div className="py-6">
              <h3 className="text-lg font-semibold text-[#14171A]">
                02. Realistic KSh Market Comps &amp; Service Charge Transparency
              </h3>
              <p className="mt-2 text-sm text-[#525860] leading-relaxed">
                All asking prices and monthly rentals are quoted clearly in Kenyan Shillings (KSh),
                accompanied by itemized service charge, borehole, and backup power disclosures.
              </p>
            </div>
            <div className="py-6">
              <h3 className="text-lg font-semibold text-[#14171A]">
                03. Nairobi, Coastal &amp; Highland Coverage
              </h3>
              <p className="mt-2 text-sm text-[#525860] leading-relaxed">
                Dedicated desks serve Karen, Westlands, Runda, Kilimani, Lavington, and Gigiri in
                Nairobi, alongside Diani Beach, Nyali, Nanyuki, Naivasha, and Tigoni.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
