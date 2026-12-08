import type { Property, PropertySearchFilters } from '../types/realEstate';

export const DEFAULT_FILTERS: PropertySearchFilters = {
  query: '',
  category: 'all',
  propertyType: 'all',
  county: 'all',
  minPrice: '',
  maxPrice: '',
  minBedrooms: 0,
  minBathrooms: 0,
  availability: 'all',
};

export function filterProperties(
  properties: Property[],
  filters: PropertySearchFilters
): Property[] {
  const q = filters.query.trim().toLowerCase();
  const minP = filters.minPrice ? Number(filters.minPrice) : 0;
  const maxP = filters.maxPrice ? Number(filters.maxPrice) : Number.MAX_SAFE_INTEGER;

  return properties.filter((prop) => {
    if (filters.category !== 'all' && prop.category !== filters.category) return false;
    if (filters.propertyType !== 'all' && prop.propertyType !== filters.propertyType) return false;
    if (filters.county !== 'all' && prop.county.toLowerCase() !== filters.county.toLowerCase()) {
      return false;
    }
    if (filters.availability !== 'all' && prop.availability !== filters.availability) return false;
    if (prop.priceKes < minP || prop.priceKes > maxP) return false;
    if (filters.minBedrooms > 0 && prop.bedrooms < filters.minBedrooms) return false;
    if (filters.minBathrooms > 0 && prop.bathrooms < filters.minBathrooms) return false;

    if (q) {
      const haystack = [
        prop.title,
        prop.neighborhood,
        prop.county,
        prop.address,
        prop.propertyType,
        prop.referenceCode,
        prop.interiorDetails || '',
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}
