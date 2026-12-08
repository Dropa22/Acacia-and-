export type PropertyCategory = 'sale' | 'rent';

export type PropertyType =
  | 'House'
  | 'Apartment'
  | 'Villa'
  | 'Townhouse'
  | 'Commercial'
  | 'Land';

export type AvailabilityStatus = 'Available' | 'Under Offer' | 'Sold' | 'Let';

export type PricePeriod = 'total' | 'month';

export type EnquiryStatus = 'New' | 'Contacted' | 'Viewing Scheduled' | 'Closed';

export type SubmissionStatus = 'Pending Review' | 'Approved' | 'Archived';

export interface Agent {
  id: string;
  name: string;
  role: string;
  specialty: string;
  bio: string;
  phone: string;
  whatsapp: string;
  email: string;
  officeLocation: string;
  earbLicense: string;
  photoUrl: string;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Property {
  id: string;
  title: string;
  slug: string;
  category: PropertyCategory;
  propertyType: PropertyType;
  availability: AvailabilityStatus;
  priceKes: number;
  pricePeriod: PricePeriod;
  county: string;
  neighborhood: string;
  address: string;
  lat: number;
  lng: number;
  bedrooms: number;
  bathrooms: number;
  areaSqm: number;
  landSizeAcres: number;
  description: string;
  interiorDetails?: string;
  features: string[];
  images: string[];
  agentId: string;
  featured: boolean;
  referenceCode: string;
  ownerUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Enquiry {
  id: string;
  enquiryType: 'property' | 'general';
  propertyId: string;
  propertyTitle: string;
  fullName: string;
  email: string;
  phone: string;
  preferredDate: string;
  message: string;
  status: EnquiryStatus;
  assignedAgentId: string;
  adminNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PropertySubmission {
  id: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  title: string;
  category: PropertyCategory;
  propertyType: PropertyType;
  askingPriceKes: number;
  county: string;
  neighborhood: string;
  bedrooms: number;
  bathrooms: number;
  areaSqm: number;
  description: string;
  titleDeedReady: boolean;
  status: SubmissionStatus;
  adminNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PropertySearchFilters {
  query: string;
  category: 'all' | PropertyCategory;
  propertyType: 'all' | PropertyType;
  county: string;
  minPrice: string;
  maxPrice: string;
  minBedrooms: number;
  minBathrooms: number;
  availability: 'all' | AvailabilityStatus;
}
