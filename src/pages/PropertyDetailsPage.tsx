import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm';
import { KenyaPropertyMap } from '../components/KenyaPropertyMap';
import type { AppRoute } from '../components/Navbar';
import { SafeImage } from '../components/SafeImage';
import { useRealEstate } from '../context/RealEstateContext';
import { buildWhatsAppUrl, formatKes } from '../utils/formatters';

interface PropertyDetailsPageProps {
  propertyId: string;
  onNavigate: (path: AppRoute) => void;
}

export function PropertyDetailsPage({ propertyId, onNavigate }: PropertyDetailsPageProps) {
  const { properties, agents } = useRealEstate();
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const property = properties.find((p) => p.id === propertyId);

  if (!property) {
    return (
      <div className="max-w-[900px] mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#14171A]">
          Property Listing Not Found
        </h1>
        <p className="mt-2 text-sm text-[#525860]">
          This listing may have been archived or removed by our advisory team.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/listings')}
          className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D25]"
        >
          Return to All Listings
        </button>
      </div>
    );
  }

  const assignedAgent =
    agents.find((a) => a.id === property.agentId) || agents[0] || null;
  const images = property.images.length > 0 ? property.images : [''];
  const currentIdx = Math.min(activeImageIdx, images.length - 1);

  const statusColor =
    property.availability === 'Available'
      ? 'text-[#0F5132]'
      : property.availability === 'Under Offer'
      ? 'text-[#9A7B3E]'
      : 'text-[#525860]';

  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${property.lat},${property.lng}`;

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-4 pb-6">
        <button
          type="button"
          onClick={() => onNavigate('/listings')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#525860] hover:text-[#14171A]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Listings
        </button>
        <span className="font-mono text-xs text-[#525860] tabular-nums">
          Ref: {property.referenceCode}
        </span>
      </div>

      {/* Image Gallery */}
      <div id="property-gallery" className="space-y-3 scroll-mt-24">
        <div className="relative aspect-[16/9] max-h-[540px] w-full bg-[#EFEFED] rounded-xl overflow-hidden border border-[#E4E4E0]">
          <SafeImage
            src={images[currentIdx]}
            alt={`${property.title} — photo ${currentIdx + 1}`}
            fallbackTitle={property.title}
            className="w-full h-full object-cover"
          />

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length)
                }
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-[#14171A] flex items-center justify-center shadow-sm hover:bg-white transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveImageIdx((prev) => (prev + 1) % images.length)}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-[#14171A] flex items-center justify-center shadow-sm hover:bg-white transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <div className="absolute bottom-3 right-3 px-3 py-1 rounded-md bg-black/70 text-white text-xs font-mono tabular-nums">
                {currentIdx + 1} / {images.length}
              </div>
            </>
          )}
        </div>

        {images.length > 1 && (
          <div className="flex items-center gap-3 overflow-x-auto pb-1">
            {images.map((img, idx) => (
              <button
                key={`${img.slice(0, 32)}-${idx}`}
                type="button"
                onClick={() => setActiveImageIdx(idx)}
                className={`relative w-24 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-opacity ${
                  idx === currentIdx
                    ? 'border-[#0F5132] opacity-100'
                    : 'border-transparent opacity-65 hover:opacity-100'
                }`}
              >
                <SafeImage
                  src={img}
                  alt={`${property.title} thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Content Split */}
      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-8 space-y-10">
          {/* Header & Price */}
          <div className="pb-8 border-b border-[#E4E4E0]">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#525860]">
              <span className="font-semibold text-[#14171A]">
                {property.category === 'sale' ? 'For Sale' : 'For Rent'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{property.propertyType}</span>
              <span aria-hidden="true">·</span>
              <span>
                {property.neighborhood}, {property.county}
              </span>
              <span aria-hidden="true">·</span>
              <span className={`font-semibold ${statusColor}`}>{property.availability}</span>
            </div>

            <h1 className="mt-2.5 font-display text-3xl sm:text-4xl font-semibold text-[#14171A] leading-tight">
              {property.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-4">
              <div className="font-mono text-2xl font-semibold text-[#0F5132] tabular-nums">
                {formatKes(property.priceKes, property.pricePeriod)}
              </div>
              <div className="inline-flex items-center gap-1.5 text-sm text-[#525860]">
                <MapPin className="w-4 h-4 text-[#0F5132]" />
                {property.address}
              </div>
            </div>

            {/* Key Architectural Specs */}
            <div className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-[#E4E4E0]">
              <div>
                <div className="text-xs text-[#525860]">Bedrooms</div>
                <div className="mt-1 font-mono text-lg font-semibold text-[#14171A] tabular-nums">
                  {property.bedrooms}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#525860]">Bathrooms</div>
                <div className="mt-1 font-mono text-lg font-semibold text-[#14171A] tabular-nums">
                  {property.bathrooms}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#525860]">Internal Area</div>
                <div className="mt-1 font-mono text-lg font-semibold text-[#14171A] tabular-nums">
                  {property.areaSqm} sq.m.
                </div>
              </div>
              <div>
                <div className="text-xs text-[#525860]">Plot Size</div>
                <div className="mt-1 font-mono text-lg font-semibold text-[#14171A] tabular-nums">
                  {property.landSizeAcres > 0 ? `${property.landSizeAcres} Acres` : 'Sectional'}
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#14171A]">
              Property Overview
            </h2>
            <p className="mt-3 text-base text-[#525860] leading-relaxed whitespace-pre-line">
              {property.description}
            </p>
          </div>

          {/* Interior Architecture & Finishes */}
          {(property.interiorDetails || images.length > 1) && (
            <div className="pt-8 border-t border-[#E4E4E0]">
              <h2 className="font-display text-2xl font-semibold text-[#14171A]">
                Interior Architecture &amp; Finishes
              </h2>
              {property.interiorDetails && (
                <p className="mt-3 text-base text-[#525860] leading-relaxed whitespace-pre-line">
                  {property.interiorDetails}
                </p>
              )}

              {images.length > 1 && (
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {images.slice(1, 4).map((img, idx) => {
                    const galleryIdx = idx + 1;
                    const roomLabel =
                      idx === 0
                        ? 'Living & Reception'
                        : idx === 1
                        ? 'Kitchen & Dining'
                        : 'Primary Bedroom Suite';
                    return (
                      <button
                        key={`${img.slice(0, 28)}-interior-${idx}`}
                        type="button"
                        onClick={() => {
                          setActiveImageIdx(galleryIdx);
                          document
                            .getElementById('property-gallery')
                            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                        className="group text-left bg-white border border-[#E4E4E0] rounded-xl overflow-hidden hover:border-[#0F5132] transition-colors"
                      >
                        <div className="aspect-[4/3] bg-[#EFEFED] overflow-hidden">
                          <SafeImage
                            src={img}
                            alt={`${property.title} — ${roomLabel}`}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </div>
                        <div className="px-3.5 py-2.5 text-xs font-medium text-[#14171A]">
                          {roomLabel}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Features */}
          {property.features.length > 0 && (
            <div className="pt-8 border-t border-[#E4E4E0]">
              <h2 className="font-display text-2xl font-semibold text-[#14171A]">
                Key Specifications &amp; Amenities
              </h2>
              <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {property.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm text-[#14171A]">
                    <Check className="w-4 h-4 text-[#0F5132] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Location Map */}
          <div className="pt-8 border-t border-[#E4E4E0]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#14171A]">
                  Location &amp; Surrounding Area
                </h2>
                <p className="text-sm text-[#525860]">
                  {property.address} ({property.lat.toFixed(4)}, {property.lng.toFixed(4)})
                </p>
              </div>
              <a
                href={mapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F5132] hover:underline"
              >
                Open in Google Maps
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <KenyaPropertyMap
              properties={[property]}
              selectedPropertyId={property.id}
              onOpenProperty={() => {}}
              heightClass="h-[360px]"
            />
          </div>
        </div>

        {/* Sticky Advisor & Lead Enquiry Column */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-6">
          {assignedAgent && (
            <div className="bg-white border border-[#E4E4E0] rounded-xl p-6">
              <div className="text-xs font-medium uppercase tracking-wider text-[#525860]">
                Mandated Advisor
              </div>
              <div className="mt-4 flex items-center gap-4">
                <SafeImage
                  src={assignedAgent.photoUrl}
                  alt={assignedAgent.name}
                  className="w-16 h-16 rounded-full object-cover shrink-0 border border-[#E4E4E0]"
                />
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-[#14171A] truncate">
                    {assignedAgent.name}
                  </h3>
                  <p className="text-xs text-[#525860] truncate">{assignedAgent.role}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#0F5132]">
                    {assignedAgent.earbLicense}
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E4E4E0] flex flex-col gap-2.5 text-xs">
                <a
                  href={`tel:${assignedAgent.phone.replace(/\s/g, '')}`}
                  className="inline-flex items-center gap-2 text-[#14171A] hover:text-[#0F5132] font-medium tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5 text-[#0F5132]" />
                  {assignedAgent.phone}
                </a>
                <a
                  href={buildWhatsAppUrl(
                    assignedAgent.whatsapp,
                    `Hello ${assignedAgent.name}, I would like more information on ${property.title} (Ref: ${property.referenceCode}).`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#0F5132] font-semibold hover:underline"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp {assignedAgent.name}
                </a>
              </div>
            </div>
          )}

          <EnquiryForm
            enquiryType="property"
            propertyId={property.id}
            propertyTitle={property.title}
            agentName={assignedAgent?.name}
            agentWhatsapp={assignedAgent?.whatsapp}
          />
        </aside>
      </div>
    </div>
  );
}
