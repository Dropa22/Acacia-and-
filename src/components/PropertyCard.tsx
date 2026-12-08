import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Property } from '../types/realEstate';
import { formatKes } from '../utils/formatters';
import { SafeImage } from './SafeImage';

interface PropertyCardProps {
  property: Property;
  onSelect: (propertyId: string) => void;
  highlighted?: boolean;
}

export function PropertyCard({ property, onSelect, highlighted = false }: PropertyCardProps) {
  const statusTextClass =
    property.availability === 'Available'
      ? 'text-[#0F5132]'
      : property.availability === 'Under Offer'
      ? 'text-[#9A7B3E]'
      : 'text-[#525860]';

  return (
    <article
      className={`group bg-white rounded-xl overflow-hidden border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md flex flex-col ${
        highlighted ? 'border-[#0F5132] ring-1 ring-[#0F5132]/20' : 'border-[#E4E4E0]'
      }`}
    >
      <a
        href={`#/property/${property.id}`}
        onClick={(e) => {
          e.preventDefault();
          onSelect(property.id);
        }}
        className="block relative aspect-[4/3] bg-[#EFEFED] overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5132]"
      >
        <SafeImage
          src={property.images[0] || ''}
          alt={`${property.title} in ${property.neighborhood}, ${property.county}`}
          fallbackTitle={property.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </a>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-[#525860]">
            <span className="font-medium text-[#14171A]">
              {property.category === 'sale' ? 'For Sale' : 'For Rent'}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {property.neighborhood}, {property.county}
            </span>
            <span aria-hidden="true">·</span>
            <span className={`font-medium ${statusTextClass}`}>{property.availability}</span>
          </div>

          <h3 className="mt-2 text-lg font-semibold text-[#14171A] leading-snug line-clamp-2">
            <a
              href={`#/property/${property.id}`}
              onClick={(e) => {
                e.preventDefault();
                onSelect(property.id);
              }}
              className="hover:text-[#0F5132] transition-colors"
            >
              {property.title}
            </a>
          </h3>

          <div className="mt-2 font-mono text-base font-medium text-[#0F5132] tabular-nums">
            {formatKes(property.priceKes, property.pricePeriod)}
          </div>
        </div>

        <div className="mt-5 pt-3.5 border-t border-[#E4E4E0] flex items-center justify-between gap-3">
          <div className="text-xs text-[#525860] tabular-nums truncate">
            {property.propertyType === 'Land' ? (
              <span>{property.landSizeAcres} Acres</span>
            ) : (
              <span>
                {property.bedrooms} Beds · {property.bathrooms} Baths · {property.areaSqm} sq.m.
                {property.images.length > 1 ? ` · ${property.images.length} Photos` : ''}
              </span>
            )}
          </div>

          <a
            href={`#/property/${property.id}`}
            onClick={(e) => {
              e.preventDefault();
              onSelect(property.id);
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#14171A] hover:text-[#0F5132] whitespace-nowrap shrink-0"
            aria-label={`View details for ${property.title}`}
          >
            View
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </article>
  );
}
