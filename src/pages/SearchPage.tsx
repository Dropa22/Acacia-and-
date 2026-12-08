import React, { useMemo, useState } from 'react';
import { KenyaPropertyMap } from '../components/KenyaPropertyMap';
import { PropertyCard } from '../components/PropertyCard';
import { PropertyFilterBar } from '../components/PropertyFilterBar';
import { useRealEstate } from '../context/RealEstateContext';
import type { PropertySearchFilters } from '../types/realEstate';
import { DEFAULT_FILTERS, filterProperties } from '../utils/propertyFilter';

interface SearchPageProps {
  filters: PropertySearchFilters;
  onFiltersChange: (next: PropertySearchFilters) => void;
  onSelectProperty: (propertyId: string) => void;
}

export function SearchPage({
  filters,
  onFiltersChange,
  onSelectProperty,
}: SearchPageProps) {
  const { properties } = useRealEstate();
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);

  const filtered = useMemo(() => filterProperties(properties, filters), [properties, filters]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="pb-6">
        <p className="text-xs font-medium tracking-wider uppercase text-[#0F5132]">
          Interactive Location Discovery
        </p>
        <h1 className="mt-1 font-display text-4xl font-semibold text-[#14171A]">
          Search Kenyan Properties on the Map
        </h1>
      </div>

      <PropertyFilterBar
        filters={filters}
        onChange={onFiltersChange}
        onReset={() => {
          onFiltersChange(DEFAULT_FILTERS);
          setSelectedPinId(null);
        }}
        resultCount={filtered.length}
      />

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-4">
          {filtered.length === 0 ? (
            <div className="bg-white border border-[#E4E4E0] rounded-xl p-10 text-center">
              <p className="text-base font-semibold text-[#14171A]">No properties match</p>
              <p className="mt-1 text-sm text-[#525860]">
                Adjust your location, price range, or property type to view listings.
              </p>
              <button
                type="button"
                onClick={() => onFiltersChange(DEFAULT_FILTERS)}
                className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#0F5132] rounded-lg"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filtered.map((prop) => (
                <div
                  key={prop.id}
                  onMouseEnter={() => setSelectedPinId(prop.id)}
                >
                  <PropertyCard
                    property={prop}
                    highlighted={selectedPinId === prop.id}
                    onSelect={onSelectProperty}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 lg:sticky lg:top-20">
          <KenyaPropertyMap
            properties={filtered}
            selectedPropertyId={selectedPinId}
            onSelectProperty={setSelectedPinId}
            onOpenProperty={onSelectProperty}
            heightClass="h-[440px] lg:h-[620px]"
          />
          <p className="mt-2 text-xs text-[#525860]">
            Click any KSh price marker on the map to preview the property and open its full dossier.
          </p>
        </div>
      </div>
    </div>
  );
}
