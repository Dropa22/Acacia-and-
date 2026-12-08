import React from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { KENYA_COUNTIES } from '../data/kenyaLocations';
import type { PropertyCategory, PropertySearchFilters, PropertyType } from '../types/realEstate';

interface PropertyFilterBarProps {
  filters: PropertySearchFilters;
  onChange: (next: PropertySearchFilters) => void;
  onReset: () => void;
  resultCount: number;
  compact?: boolean;
}

const PROPERTY_TYPES: ('all' | PropertyType)[] = [
  'all',
  'House',
  'Villa',
  'Apartment',
  'Townhouse',
  'Commercial',
  'Land',
];

export function PropertyFilterBar({
  filters,
  onChange,
  onReset,
  resultCount,
  compact = false,
}: PropertyFilterBarProps) {
  const update = <K extends keyof PropertySearchFilters>(
    key: K,
    value: PropertySearchFilters[K]
  ) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="bg-white border border-[#E4E4E0] rounded-xl p-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E4E4E0]">
        <div className="inline-flex items-center gap-1 p-1 bg-[#EFEFED] rounded-lg self-start">
          {(['all', 'sale', 'rent'] as ('all' | PropertyCategory)[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => update('category', cat)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filters.category === cat
                  ? 'bg-white text-[#14171A] shadow-sm'
                  : 'text-[#525860] hover:text-[#14171A]'
              }`}
            >
              {cat === 'all' ? 'All Listings' : cat === 'sale' ? 'For Sale' : 'For Rent'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 text-xs text-[#525860] tabular-nums">
          <span>
            Showing <strong className="text-[#14171A]">{resultCount}</strong>{' '}
            {resultCount === 1 ? 'property' : 'properties'}
          </span>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F5132] hover:underline whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Filters
          </button>
        </div>
      </div>

      <div className={`mt-4 grid grid-cols-1 sm:grid-cols-2 ${compact ? 'lg:grid-cols-4' : 'lg:grid-cols-6'} gap-3`}>
        <div className={compact ? 'lg:col-span-2' : 'lg:col-span-2'}>
          <label className="block text-xs font-medium text-[#525860] mb-1">
            Location or Keyword
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-[#525860] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filters.query}
              onChange={(e) => update('query', e.target.value)}
              placeholder="Karen, Westlands, Diani, Runda..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg text-[#14171A] placeholder:text-[#8A9099] focus:outline-none focus:border-[#0F5132]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#525860] mb-1">County</label>
          <select
            value={filters.county}
            onChange={(e) => update('county', e.target.value)}
            className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg text-[#14171A] focus:outline-none focus:border-[#0F5132]"
          >
            <option value="all">All Kenya</option>
            {KENYA_COUNTIES.map((county) => (
              <option key={county} value={county}>
                {county}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#525860] mb-1">Property Type</label>
          <select
            value={filters.propertyType}
            onChange={(e) => update('propertyType', e.target.value as 'all' | PropertyType)}
            className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg text-[#14171A] focus:outline-none focus:border-[#0F5132]"
          >
            {PROPERTY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t === 'all' ? 'All Types' : t}
              </option>
            ))}
          </select>
        </div>

        {!compact && (
          <>
            <div>
              <label className="block text-xs font-medium text-[#525860] mb-1">
                Min Price (KSh)
              </label>
              <input
                type="number"
                min={0}
                value={filters.minPrice}
                onChange={(e) => update('minPrice', e.target.value)}
                placeholder="e.g. 200000"
                className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg text-[#14171A] tabular-nums focus:outline-none focus:border-[#0F5132]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#525860] mb-1">
                Max Price (KSh)
              </label>
              <input
                type="number"
                min={0}
                value={filters.maxPrice}
                onChange={(e) => update('maxPrice', e.target.value)}
                placeholder="e.g. 150000000"
                className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg text-[#14171A] tabular-nums focus:outline-none focus:border-[#0F5132]"
              />
            </div>
          </>
        )}
      </div>

      {!compact && (
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#525860] mb-1">Min Bedrooms</label>
            <select
              value={filters.minBedrooms}
              onChange={(e) => update('minBedrooms', Number(e.target.value))}
              className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg text-[#14171A] focus:outline-none focus:border-[#0F5132]"
            >
              <option value={0}>Any Bedrooms</option>
              <option value={1}>1+ Bedrooms</option>
              <option value={2}>2+ Bedrooms</option>
              <option value={3}>3+ Bedrooms</option>
              <option value={4}>4+ Bedrooms</option>
              <option value={5}>5+ Bedrooms</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#525860] mb-1">Min Bathrooms</label>
            <select
              value={filters.minBathrooms}
              onChange={(e) => update('minBathrooms', Number(e.target.value))}
              className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg text-[#14171A] focus:outline-none focus:border-[#0F5132]"
            >
              <option value={0}>Any Bathrooms</option>
              <option value={1}>1+ Bathrooms</option>
              <option value={2}>2+ Bathrooms</option>
              <option value={3}>3+ Bathrooms</option>
              <option value={4}>4+ Bathrooms</option>
              <option value={5}>5+ Bathrooms</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#525860] mb-1">Availability</label>
            <select
              value={filters.availability}
              onChange={(e) =>
                update(
                  'availability',
                  e.target.value as PropertySearchFilters['availability']
                )
              }
              className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg text-[#14171A] focus:outline-none focus:border-[#0F5132]"
            >
              <option value="all">All Statuses</option>
              <option value="Available">Available</option>
              <option value="Under Offer">Under Offer</option>
              <option value="Sold">Sold</option>
              <option value="Let">Let</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
