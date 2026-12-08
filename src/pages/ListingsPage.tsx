import React, { useMemo, useState } from 'react';
import { PropertyCard } from '../components/PropertyCard';
import { PropertyFilterBar } from '../components/PropertyFilterBar';
import { useRealEstate } from '../context/RealEstateContext';
import type { PropertySearchFilters } from '../types/realEstate';
import { DEFAULT_FILTERS, filterProperties } from '../utils/propertyFilter';

interface ListingsPageProps {
  filters: PropertySearchFilters;
  onFiltersChange: (next: PropertySearchFilters) => void;
  onSelectProperty: (propertyId: string) => void;
}

type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'area_desc';

export function ListingsPage({
  filters,
  onFiltersChange,
  onSelectProperty,
}: ListingsPageProps) {
  const { properties, isLoadingData } = useRealEstate();
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filtered = useMemo(() => {
    const list = filterProperties(properties, filters);
    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.priceKes - b.priceKes;
      if (sortBy === 'price_desc') return b.priceKes - a.priceKes;
      if (sortBy === 'area_desc') return b.areaSqm - a.areaSqm;
      return Number(b.featured) - Number(a.featured);
    });
  }, [properties, filters, sortBy]);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8">
        <div>
          <p className="text-xs font-medium tracking-wider uppercase text-[#0F5132]">
            Kenyan Property Portfolio
          </p>
          <h1 className="mt-1.5 font-display text-4xl font-semibold text-[#14171A]">
            Verified Properties for Sale &amp; Rent
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="listings-sort" className="text-xs font-medium text-[#525860]">
            Sort by:
          </label>
          <select
            id="listings-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-3 py-2 text-xs font-medium bg-white border border-[#E4E4E0] rounded-lg text-[#14171A] focus:outline-none focus:border-[#0F5132]"
          >
            <option value="featured">Featured First</option>
            <option value="price_asc">Price: Low to High (KSh)</option>
            <option value="price_desc">Price: High to Low (KSh)</option>
            <option value="area_desc">Largest Floor Area</option>
          </select>
        </div>
      </div>

      <PropertyFilterBar
        filters={filters}
        onChange={onFiltersChange}
        onReset={() => onFiltersChange(DEFAULT_FILTERS)}
        resultCount={filtered.length}
      />

      {isLoadingData ? (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-[380px] bg-white border border-[#E4E4E0] rounded-xl animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 bg-white border border-[#E4E4E0] rounded-xl p-12 text-center">
          <h2 className="font-display text-2xl font-semibold text-[#14171A]">
            No matching properties found
          </h2>
          <p className="mt-2 text-sm text-[#525860]">
            Try broadening your KSh budget range, county selection, or bedroom count.
          </p>
          <button
            type="button"
            onClick={() => onFiltersChange(DEFAULT_FILTERS)}
            className="mt-5 px-4 py-2 text-sm font-medium text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D25]"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((prop) => (
            <PropertyCard key={prop.id} property={prop} onSelect={onSelectProperty} />
          ))}
        </div>
      )}
    </div>
  );
}
