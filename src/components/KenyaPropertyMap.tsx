import React, { useCallback, useEffect, useState } from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  APIProvider,
  CollisionBehavior,
  InfoWindow,
  Map as GoogleMap,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';
import { MapPin } from 'lucide-react';
import type { Property } from '../types/realEstate';
import { formatKes } from '../utils/formatters';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

type MarkerInstance = NonNullable<ReturnType<typeof useAdvancedMarkerRef>[1]>;

interface PropertyMarkerProps {
  property: Property;
  isSelected: boolean;
  onSelectMarker: (property: Property, marker: MarkerInstance) => void;
}

function PropertyMarker({ property, isSelected, onSelectMarker }: PropertyMarkerProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  const handleClick = useCallback(() => {
    if (marker) {
      onSelectMarker(property, marker);
    }
  }, [marker, onSelectMarker, property]);

  return (
    <AdvancedMarker
      ref={markerRef}
      position={{ lat: property.lat, lng: property.lng }}
      title={`${property.title} — ${formatKes(property.priceKes, property.pricePeriod)}`}
      zIndex={isSelected ? 1000 : 10}
      collisionBehavior={CollisionBehavior.OPTIONAL_AND_HIDES_LOWER_PRIORITY}
      onClick={handleClick}
    >
      <div
        className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold shadow-sm border transition-transform cursor-pointer whitespace-nowrap ${
          isSelected
            ? 'bg-[#0F5132] text-white border-[#0F5132] scale-105'
            : 'bg-white text-[#14171A] border-[#E4E4E0] hover:border-[#0F5132]'
        }`}
      >
        {property.pricePeriod === 'month'
          ? `KSh ${Math.round(property.priceKes / 1000)}K/mo`
          : `KSh ${(property.priceKes / 1000000).toFixed(1)}M`}
      </div>
    </AdvancedMarker>
  );
}

function MapViewportSync({
  properties,
  selectedPropertyId,
}: {
  properties: Property[];
  selectedPropertyId?: string | null;
}) {
  const map = useMap();
  const keysSignature = properties.map((p) => `${p.id}:${p.lat},${p.lng}`).join('|');

  useEffect(() => {
    if (!map || properties.length === 0) return;
    if (selectedPropertyId) {
      const target = properties.find((p) => p.id === selectedPropertyId);
      if (target) {
        map.panTo({ lat: target.lat, lng: target.lng });
        if ((map.getZoom() ?? 10) < 13) {
          map.setZoom(13);
        }
        return;
      }
    }

    if (properties.length === 1) {
      map.setCenter({ lat: properties[0].lat, lng: properties[0].lng });
      map.setZoom(14);
      return;
    }

    const lats = properties.map((p) => p.lat);
    const lngs = properties.map((p) => p.lng);
    map.fitBounds(
      {
        north: Math.max(...lats),
        south: Math.min(...lats),
        east: Math.max(...lngs),
        west: Math.min(...lngs),
      },
      { top: 48, right: 48, bottom: 48, left: 48 }
    );
  }, [map, keysSignature, selectedPropertyId, properties]);

  return null;
}

function MapCanvas({
  properties,
  selectedPropertyId,
  onSelectProperty,
  onOpenProperty,
}: {
  properties: Property[];
  selectedPropertyId?: string | null;
  onSelectProperty?: (propertyId: string) => void;
  onOpenProperty: (propertyId: string) => void;
}) {
  const status = useApiLoadingStatus();
  const [activeProperty, setActiveProperty] = useState<Property | null>(null);
  const [activeMarker, setActiveMarker] = useState<MarkerInstance | null>(null);

  const handleSelectMarker = useCallback(
    (property: Property, marker: MarkerInstance) => {
      setActiveProperty(property);
      setActiveMarker(marker);
      onSelectProperty?.(property.id);
    },
    [onSelectProperty]
  );

  const handleCloseInfo = useCallback(() => {
    setActiveProperty(null);
    setActiveMarker(null);
  }, []);

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="w-full h-full min-h-[380px] bg-[#EFEFED] border border-[#E4E4E0] rounded-xl flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-8 h-8 text-[#0F5132] mb-2" strokeWidth={1.5} />
        <p className="text-sm font-semibold text-[#14171A]">
          Interactive map unavailable right now
        </p>
        <p className="mt-1 text-xs text-[#525860] max-w-sm">
          Check network access or Maps API quota. All property coordinates remain listed below.
        </p>
      </div>
    );
  }

  const defaultCenter =
    properties.length > 0
      ? { lat: properties[0].lat, lng: properties[0].lng }
      : { lat: -1.2864, lng: 36.8172 };

  return (
    <div className="relative w-full h-full min-h-[380px] rounded-xl overflow-hidden border border-[#E4E4E0]">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={defaultCenter}
        defaultZoom={properties.length === 1 ? 14 : 11}
        gestureHandling="greedy"
        disableDefaultUI={false}
        streetViewControl={false}
        mapTypeControl={false}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%', minHeight: '380px' }}
      >
        <MapViewportSync properties={properties} selectedPropertyId={selectedPropertyId} />

        {properties.map((prop) => (
          <PropertyMarker
            key={prop.id}
            property={prop}
            isSelected={prop.id === selectedPropertyId || prop.id === activeProperty?.id}
            onSelectMarker={handleSelectMarker}
          />
        ))}

        {activeProperty && activeMarker && (
          <InfoWindow anchor={activeMarker} maxWidth={260} onCloseClick={handleCloseInfo}>
            <div className="p-1 text-[#14171A] font-sans">
              <div className="text-[11px] font-medium text-[#525860]">
                {activeProperty.neighborhood}, {activeProperty.county}
              </div>
              <div className="mt-0.5 text-sm font-semibold leading-snug">
                {activeProperty.title}
              </div>
              <div className="mt-1 font-mono text-xs font-semibold text-[#0F5132]">
                {formatKes(activeProperty.priceKes, activeProperty.pricePeriod)}
              </div>
              <button
                type="button"
                onClick={() => onOpenProperty(activeProperty.id)}
                className="mt-2 text-xs font-semibold text-[#0F5132] underline hover:text-[#0B3D25]"
              >
                View full property
              </button>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
}

interface KenyaPropertyMapProps {
  properties: Property[];
  selectedPropertyId?: string | null;
  onSelectProperty?: (propertyId: string) => void;
  onOpenProperty: (propertyId: string) => void;
  heightClass?: string;
}

export function KenyaPropertyMap({
  properties,
  selectedPropertyId,
  onSelectProperty,
  onOpenProperty,
  heightClass = 'h-[460px]',
}: KenyaPropertyMapProps) {
  if (!MAPS_API_KEY) {
    return (
      <div
        className={`w-full ${heightClass} bg-[#EFEFED] border border-[#E4E4E0] rounded-xl flex flex-col items-center justify-center p-6 text-center`}
      >
        <MapPin className="w-8 h-8 text-[#0F5132] mb-2" strokeWidth={1.5} />
        <p className="text-sm font-semibold text-[#14171A]">Google Maps API key not configured</p>
        <p className="mt-1 text-xs text-[#525860] max-w-md">
          Set VITE_GOOGLE_MAPS_API_KEY to enable interactive Nairobi and Kenya property mapping.
        </p>
      </div>
    );
  }

  return (
    <div className={`w-full ${heightClass}`}>
      <APIProvider apiKey={MAPS_API_KEY} libraries={['marker']} language="en" region="KE">
        <MapCanvas
          properties={properties}
          selectedPropertyId={selectedPropertyId}
          onSelectProperty={onSelectProperty}
          onOpenProperty={onOpenProperty}
        />
      </APIProvider>
    </div>
  );
}
