import React, { useState } from 'react';
import { ArrowRight, MapPin, Search } from 'lucide-react';
import type { AppRoute } from '../components/Navbar';
import { PropertyCard } from '../components/PropertyCard';
import { SafeImage } from '../components/SafeImage';
import { useRealEstate } from '../context/RealEstateContext';
import { KENYA_COUNTIES } from '../data/kenyaLocations';
import type { PropertyCategory } from '../types/realEstate';

interface HomePageProps {
  onNavigate: (path: AppRoute) => void;
  onQuickSearch: (params: { query: string; category: 'all' | PropertyCategory; county: string }) => void;
}

export function HomePage({ onNavigate, onQuickSearch }: HomePageProps) {
  const { properties } = useRealEstate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState<'all' | PropertyCategory>('all');
  const [searchCounty, setSearchCounty] = useState('all');

  const featuredProperties = properties.filter((p) => p.featured).slice(0, 3);
  const displayProperties =
    featuredProperties.length > 0 ? featuredProperties : properties.slice(0, 3);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickSearch({
      query: searchQuery,
      category: searchCategory,
      county: searchCounty,
    });
  };

  return (
    <div>
      {/* Hero Split */}
      <section className="bg-white border-b border-[#E4E4E0]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium tracking-wider uppercase text-[#0F5132]">
                  Nairobi · Kenyan Coast · Rift Valley
                </p>
                <h1 className="mt-3 font-display text-[clamp(2.4rem,4.2vw,3.75rem)] font-semibold leading-[1.06] tracking-tight text-[#14171A] text-balance">
                  Verified Kenyan homes, documented with transparency.
                </h1>
                <p className="mt-5 text-base text-[#525860] leading-relaxed max-w-xl">
                  Explore freehold villas, landmark urban towers, and coastal estates across Karen,
                  Westlands, Upper Hill, Kilimani, Mombasa, Nanyuki, Naivasha, and Diani Beach—with
                  interior documentation and transparent KSh pricing.
                </p>
              </div>

              {/* Integrated Property Search Form */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-8 bg-[#F8F8F6] border border-[#E4E4E0] rounded-xl p-4 space-y-3"
              >
                <div className="inline-flex items-center gap-1 p-1 bg-white border border-[#E4E4E0] rounded-lg">
                  {(['all', 'sale', 'rent'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSearchCategory(cat)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        searchCategory === cat
                          ? 'bg-[#0F5132] text-white'
                          : 'text-[#525860] hover:text-[#14171A]'
                      }`}
                    >
                      {cat === 'all' ? 'All' : cat === 'sale' ? 'Buy' : 'Rent'}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-6 relative">
                    <Search className="w-4 h-4 text-[#525860] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Building, estate or city (e.g. Upper Hill, Nyali)"
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#E4E4E0] rounded-lg text-[#14171A] focus:outline-none focus:border-[#0F5132]"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <select
                      value={searchCounty}
                      onChange={(e) => setSearchCounty(e.target.value)}
                      aria-label="Filter by County"
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#E4E4E0] rounded-lg text-[#14171A] focus:outline-none focus:border-[#0F5132]"
                    >
                      <option value="all">All Counties</option>
                      {KENYA_COUNTIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <button
                      type="submit"
                      className="w-full h-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D25] transition-colors whitespace-nowrap"
                    >
                      Search
                    </button>
                  </div>
                </div>
              </form>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[320px] rounded-xl overflow-hidden border border-[#E4E4E0] bg-[#EFEFED]">
                <SafeImage
                  src="/src/assets/images/hero_karen_villa_1796735318448.jpg"
                  alt="Contemporary stone and glass villa beneath acacia trees in Karen, Nairobi"
                  className="w-full h-full lg:h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 text-white">
                  <div className="text-xs text-white/80">
                    Karen, Nairobi · Freehold 0.5-Acre Residence
                  </div>
                  <div className="mt-1 flex items-baseline justify-between gap-4">
                    <span className="font-display text-2xl font-semibold">
                      Acacia Ridge Villa
                    </span>
                    <span className="font-mono text-sm font-medium tabular-nums whitespace-nowrap">
                      KSh 165,100,000
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Credibility Strip */}
          <div className="mt-10 pt-8 border-t border-[#E4E4E0] grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="font-mono text-xl font-semibold text-[#14171A] tabular-nums">
                EARB Licensed
              </div>
              <p className="mt-1 text-xs text-[#525860]">
                Registered Kenyan brokerage &amp; property management
              </p>
            </div>
            <div>
              <div className="font-mono text-xl font-semibold text-[#14171A] tabular-nums">
                100% KSh Quoted
              </div>
              <p className="mt-1 text-xs text-[#525860]">
                Transparent local currency pricing with zero hidden fees
              </p>
            </div>
            <div>
              <div className="font-mono text-xl font-semibold text-[#14171A] tabular-nums">
                6 Counties
              </div>
              <p className="mt-1 text-xs text-[#525860]">
                Nairobi, Kwale, Mombasa, Laikipia, Nakuru &amp; Kiambu
              </p>
            </div>
            <div>
              <div className="font-mono text-xl font-semibold text-[#14171A] tabular-nums">
                Title Vetted
              </div>
              <p className="mt-1 text-xs text-[#525860]">
                Ardhi Sasa &amp; registry verification before listing
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Portfolio */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8">
          <div>
            <p className="text-xs font-medium tracking-wider uppercase text-[#0F5132]">
              Curated Portfolio
            </p>
            <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#14171A]">
              Featured Properties Across Kenya
            </h2>
          </div>
          <a
            href="#/listings"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/listings');
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F5132] hover:underline whitespace-nowrap shrink-0"
          >
            Explore all {properties.length} listings
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayProperties.map((prop) => (
            <PropertyCard
              key={prop.id}
              property={prop}
              onSelect={(id) => onNavigate(`/property/${id}`)}
            />
          ))}
        </div>
      </section>

      {/* Editorial Advisory Principles + Proof */}
      <section className="bg-white border-y border-[#E4E4E0]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium tracking-wider uppercase text-[#0F5132]">
                Transaction Credibility
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#14171A] text-balance">
                Why discerning buyers and landlords mandate Acacia &amp; Stone
              </h2>
              <p className="mt-4 text-sm text-[#525860] leading-relaxed">
                Kenyan property transactions demand verified ownership records, realistic market
                valuations, and disciplined legal coordination. We verify every mandate before it
                reaches the market.
              </p>

              <div className="mt-8 p-6 bg-[#F8F8F6] border border-[#E4E4E0] rounded-xl">
                <p className="text-sm text-[#14171A] leading-relaxed italic">
                  “Acacia &amp; Stone handled our Karen freehold acquisition and registry search
                  with complete clarity—every service charge, rates clearance, and valuation report
                  was documented upfront.”
                </p>
                <div className="mt-4 text-xs text-[#525860]">
                  <strong className="text-[#14171A]">Dr. Peter Kamau</strong> · Private Buyer,
                  Karen, Nairobi
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#E4E4E0] border-y border-[#E4E4E0]">
              <div className="py-6">
                <h3 className="text-lg font-semibold text-[#14171A]">
                  01. Verified Title &amp; Rates Due Diligence
                </h3>
                <p className="mt-2 text-sm text-[#525860] leading-relaxed">
                  Every listing undergoes official title search verification, land rent and county
                  rates review, and physical beacon confirmation prior to marketing.
                </p>
              </div>
              <div className="py-6">
                <h3 className="text-lg font-semibold text-[#14171A]">
                  02. Live Availability &amp; Honest KSh Pricing
                </h3>
                <p className="mt-2 text-sm text-[#525860] leading-relaxed">
                  Availability statuses (Available, Under Offer, Sold, Let) are maintained directly
                  by our advisory team—never stale or fabricated pricing.
                </p>
              </div>
              <div className="py-6">
                <h3 className="text-lg font-semibold text-[#14171A]">
                  03. Interactive Neighborhood Map Discovery
                </h3>
                <p className="mt-2 text-sm text-[#525860] leading-relaxed">
                  Inspect exact estate locations across Karen, Westlands, Runda, Kilimani, and the
                  Coast alongside commute corridors and nearby amenities.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('/search')}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F5132] hover:underline"
                >
                  <MapPin className="w-4 h-4" />
                  Open Map Search
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Owner Submission / Mandate CTA */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-[#14171A] text-white rounded-xl p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-wider uppercase text-[#9A7B3E]">
              For Property Owners &amp; Developers
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-balance">
              Selling or leasing a residential or commercial property in Kenya?
            </h2>
            <p className="mt-3 text-sm text-[#D1D5DB] leading-relaxed">
              Submit your property details for a confidential valuation and marketing proposal from
              our EARB-licensed advisors.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/submit')}
              className="px-5 py-3 text-sm font-semibold bg-[#0F5132] text-white rounded-lg hover:bg-[#0B3D25] transition-colors whitespace-nowrap"
            >
              Submit a Property
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/agents')}
              className="px-5 py-3 text-sm font-semibold border border-white/25 text-white rounded-lg hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              Meet Our Advisors
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
