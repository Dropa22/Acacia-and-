import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { KENYA_COUNTIES, KENYA_LOCATIONS } from '../data/kenyaLocations';
import { createPropertySubmissionInFirestore } from '../services/firestoreService';
import type { PropertyCategory, PropertyType } from '../types/realEstate';
import { isValidKenyanPhone } from '../utils/formatters';

export function SubmitPropertyPage() {
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PropertyCategory>('sale');
  const [propertyType, setPropertyType] = useState<PropertyType>('House');
  const [askingPriceKes, setAskingPriceKes] = useState('');
  const [county, setCounty] = useState('Nairobi');
  const [neighborhood, setNeighborhood] = useState('Karen');
  const [bedrooms, setBedrooms] = useState('4');
  const [bathrooms, setBathrooms] = useState('4');
  const [areaSqm, setAreaSqm] = useState('350');
  const [titleDeedReady, setTitleDeedReady] = useState(true);
  const [description, setDescription] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submissionId, setSubmissionId] = useState<string | null>(null);

  const selectedCountyData = KENYA_LOCATIONS.find((c) => c.county === county);

  const handleCountyChange = (nextCounty: string) => {
    setCounty(nextCounty);
    const match = KENYA_LOCATIONS.find((c) => c.county === nextCounty);
    if (match && match.neighborhoods[0]) {
      setNeighborhood(match.neighborhoods[0].name);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (ownerName.trim().length < 2) {
      setError('Please enter the property owner or representative name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ownerEmail.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!isValidKenyanPhone(ownerPhone.trim()) && ownerPhone.trim().length < 8) {
      setError('Please enter a valid Kenyan phone number (e.g. +254 722 000 000).');
      return;
    }
    if (title.trim().length < 5) {
      setError('Please enter a descriptive property title (at least 5 characters).');
      return;
    }
    if (!askingPriceKes || Number(askingPriceKes) <= 0) {
      setError('Please enter a valid asking price or monthly rent in KSh.');
      return;
    }
    if (description.trim().length < 20) {
      setError('Please provide at least 20 characters describing the property and amenities.');
      return;
    }

    setSubmitting(true);
    try {
      const id = await createPropertySubmissionInFirestore({
        ownerName: ownerName.trim(),
        ownerEmail: ownerEmail.trim(),
        ownerPhone: ownerPhone.trim(),
        title: title.trim(),
        category,
        propertyType,
        askingPriceKes: Number(askingPriceKes),
        county,
        neighborhood: neighborhood.trim(),
        bedrooms: Number(bedrooms) || 0,
        bathrooms: Number(bathrooms) || 0,
        areaSqm: Math.max(1, Number(areaSqm) || 100),
        description: description.trim(),
        titleDeedReady,
      });
      setSubmissionId(id);
    } catch (err) {
      console.error(err);
      setError('Unable to submit property right now. Please try again shortly.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submissionId) {
    return (
      <div className="max-w-[760px] mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-[#E4E4E0] rounded-xl p-8">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-[#0F5132] shrink-0 mt-0.5" />
            <div>
              <h1 className="font-display text-3xl font-semibold text-[#14171A]">
                Property Mandate Submitted
              </h1>
              <p className="mt-2 text-sm text-[#525860] leading-relaxed">
                Your submission reference is{' '}
                <span className="font-mono font-semibold text-[#14171A]">{submissionId}</span>. Our
                acquisitions team will review your title readiness and contact you within 24 hours
                to arrange an inspection and photography session.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmissionId(null);
                  setTitle('');
                  setAskingPriceKes('');
                  setDescription('');
                }}
                className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D25]"
              >
                Submit Another Property
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="pb-8">
        <p className="text-xs font-medium tracking-wider uppercase text-[#0F5132]">
          Owner &amp; Developer Intake
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-[#14171A]">
          Submit a Property for Listing
        </h1>
        <p className="mt-3 text-sm text-[#525860] leading-relaxed max-w-2xl">
          Share your property specifications and KSh valuation expectations. Every submitted mandate
          is verified by an EARB-licensed advisor before publication.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E4E4E0] rounded-xl p-6 sm:p-8 space-y-6"
      >
        {error && (
          <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
            {error}
          </div>
        )}

        <div>
          <h2 className="text-base font-semibold text-[#14171A] pb-3 border-b border-[#E4E4E0]">
            01. Owner / Mandate Contact
          </h2>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#525860] mb-1">Full Name</label>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="e.g. Grace Muthoni"
                className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg focus:outline-none focus:border-[#0F5132]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#525860] mb-1">Email</label>
              <input
                type="email"
                required
                value={ownerEmail}
                onChange={(e) => setOwnerEmail(e.target.value)}
                placeholder="owner@domain.co.ke"
                className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg focus:outline-none focus:border-[#0F5132]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#525860] mb-1">
                Phone (+254)
              </label>
              <input
                type="tel"
                required
                value={ownerPhone}
                onChange={(e) => setOwnerPhone(e.target.value)}
                placeholder="+254 722 000 000"
                className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg tabular-nums focus:outline-none focus:border-[#0F5132]"
              />
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-base font-semibold text-[#14171A] pb-3 border-b border-[#E4E4E0]">
            02. Property Location &amp; Valuation
          </h2>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#525860] mb-1">
                Property Headline
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. 4-Bedroom Contemporary Villa off Hardy Road, Karen"
                className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg focus:outline-none focus:border-[#0F5132]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#525860] mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PropertyCategory)}
                className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg focus:outline-none focus:border-[#0F5132]"
              >
                <option value="sale">For Sale</option>
                <option value="rent">For Rent (Monthly)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#525860] mb-1">
                Property Type
              </label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value as PropertyType)}
                className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg focus:outline-none focus:border-[#0F5132]"
              >
                <option value="House">House</option>
                <option value="Villa">Villa</option>
                <option value="Apartment">Apartment</option>
                <option value="Townhouse">Townhouse</option>
                <option value="Commercial">Commercial</option>
                <option value="Land">Land</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#525860] mb-1">County</label>
              <select
                value={county}
                onChange={(e) => handleCountyChange(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg focus:outline-none focus:border-[#0F5132]"
              >
                {KENYA_COUNTIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#525860] mb-1">
                Neighborhood / Estate
              </label>
              <input
                type="text"
                list="kenya-neighborhoods"
                required
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg focus:outline-none focus:border-[#0F5132]"
              />
              <datalist id="kenya-neighborhoods">
                {selectedCountyData?.neighborhoods.map((n) => (
                  <option key={n.name} value={n.name} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#525860] mb-1">
                {category === 'sale' ? 'Asking Price (KSh)' : 'Monthly Rent (KSh)'}
              </label>
              <input
                type="number"
                required
                min={1}
                value={askingPriceKes}
                onChange={(e) => setAskingPriceKes(e.target.value)}
                placeholder={category === 'sale' ? 'e.g. 85000000' : 'e.g. 320000'}
                className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg tabular-nums focus:outline-none focus:border-[#0F5132]"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-medium text-[#525860] mb-1">Beds</label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  className="w-full px-2.5 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg tabular-nums focus:outline-none focus:border-[#0F5132]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#525860] mb-1">Baths</label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={bathrooms}
                  onChange={(e) => setBathrooms(e.target.value)}
                  className="w-full px-2.5 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg tabular-nums focus:outline-none focus:border-[#0F5132]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#525860] mb-1">Area (m²)</label>
                <input
                  type="number"
                  min={1}
                  value={areaSqm}
                  onChange={(e) => setAreaSqm(e.target.value)}
                  className="w-full px-2.5 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg tabular-nums focus:outline-none focus:border-[#0F5132]"
                />
              </div>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#525860] mb-1">
            Property Description &amp; Notable Features
          </label>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Include tenure (Freehold / Leasehold), borehole or solar utilities, DSQ availability, and any tenancy details..."
            className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg focus:outline-none focus:border-[#0F5132]"
          />
        </div>

        <label className="flex items-center gap-2.5 text-sm text-[#14171A] cursor-pointer">
          <input
            type="checkbox"
            checked={titleDeedReady}
            onChange={(e) => setTitleDeedReady(e.target.checked)}
            className="w-4 h-4 accent-[#0F5132]"
          />
          <span>Official Title Deed / Leasehold Certificate is available for verification</span>
        </label>

        <div className="pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 text-sm font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D25] disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Submitting Mandate...' : 'Submit Property for Review'}
          </button>
        </div>
      </form>
    </div>
  );
}
