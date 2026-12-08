import React, { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  Edit3,
  ImagePlus,
  LogOut,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useRealEstate } from '../context/RealEstateContext';
import { findCoordinatesForArea, KENYA_COUNTIES, KENYA_LOCATIONS } from '../data/kenyaLocations';
import {
  deleteAgentFromFirestore,
  deletePropertyFromFirestore,
  fetchEnquiriesFromFirestore,
  fetchSubmissionsFromFirestore,
  saveAgentToFirestore,
  savePropertyToFirestore,
  seedInitialPortfolioToFirestore,
  updateEnquiryInFirestore,
  updatePropertyAvailabilityInFirestore,
  updateSubmissionInFirestore,
} from '../services/firestoreService';
import type {
  Agent,
  AvailabilityStatus,
  Enquiry,
  EnquiryStatus,
  Property,
  PropertyCategory,
  PropertySubmission,
  PropertyType,
  SubmissionStatus,
} from '../types/realEstate';
import { compressImageToDataUrl, formatKes } from '../utils/formatters';

type AdminTab = 'listings' | 'enquiries' | 'submissions' | 'agents';

const PRESET_PORTFOLIO_IMAGES: { label: string; url: string }[] = [
  { label: 'Karen Villa', url: '/src/assets/images/hero_karen_villa_1796735318448.jpg' },
  { label: 'Nairobi Tower', url: '/src/assets/images/building_88_nairobi_tower_1796736341689.jpg' },
  { label: 'Mombasa Marina', url: '/src/assets/images/building_english_point_mombasa_1796736341380.jpg' },
  { label: 'Highland Estate', url: '/src/assets/images/building_nanyuki_naivasha_estate_1796736341404.jpg' },
  { label: 'Living Lounge (Interior)', url: '/src/assets/images/interior_living_lounge_1796736343772.jpg' },
  { label: 'Chef Kitchen (Interior)', url: '/src/assets/images/interior_chef_kitchen_1796736342882.jpg' },
  { label: 'Master Suite (Interior)', url: '/src/assets/images/interior_master_suite_1796736342406.jpg' },
  { label: 'Sky Penthouse (Interior)', url: '/src/assets/images/listing_westlands_penthouse_1796735318000.jpg' },
  { label: 'Diani Oceanfront', url: '/src/assets/images/listing_diani_oceanfront_1796735317595.jpg' },
  { label: 'Runda Residence', url: '/src/assets/images/listing_runda_residence_1796735319695.jpg' },
  { label: 'Kilimani Apartments', url: '/src/assets/images/listing_kilimani_apartments_1796735318721.jpg' },
];

export function AdminDashboardPage() {
  const {
    properties,
    agents,
    isUsingStarterCatalog,
    authReady,
    user,
    isAdmin,
    refreshCatalog,
    signInWithGoogle,
    signOutUser,
  } = useRealEstate();

  const [activeTab, setActiveTab] = useState<AdminTab>('listings');
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [submissions, setSubmissions] = useState<PropertySubmission[]>([]);
  const [loadingAdminLists, setLoadingAdminLists] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  // Property Modal State
  const [editingProperty, setEditingProperty] = useState<Partial<Property> | null>(null);
  const [isNewProperty, setIsNewProperty] = useState(false);
  const [featuresText, setFeaturesText] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [savingProperty, setSavingProperty] = useState(false);

  // Agent Modal State
  const [editingAgent, setEditingAgent] = useState<Partial<Agent> | null>(null);
  const [isNewAgent, setIsNewAgent] = useState(false);
  const [savingAgent, setSavingAgent] = useState(false);

  const loadAdminRecords = useCallback(async () => {
    if (!authReady || !user || !isAdmin) return;
    setLoadingAdminLists(true);
    try {
      const [enqList, subList] = await Promise.all([
        fetchEnquiriesFromFirestore(),
        fetchSubmissionsFromFirestore(),
      ]);
      setEnquiries(enqList);
      setSubmissions(subList);
    } catch (err) {
      console.error(err);
      setErrorMessage('Failed to load private enquiries or submissions.');
    } finally {
      setLoadingAdminLists(false);
    }
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      void loadAdminRecords();
    }
  }, [isAdmin, loadAdminRecords]);

  const handleSeedPortfolio = async () => {
    if (!user) return;
    setSeeding(true);
    setErrorMessage(null);
    try {
      await seedInitialPortfolioToFirestore(user.uid);
      await refreshCatalog();
      setStatusMessage('Full Kenyan portfolio (15 listings and 3 advisors) synced to Firestore.');
    } catch (err) {
      console.error(err);
      setErrorMessage('Failed to publish starter portfolio. Verify admin permissions.');
    } finally {
      setSeeding(false);
    }
  };

  const openNewPropertyModal = (prefill?: Partial<Property>) => {
    const defaultAgentId = agents[0]?.id || 'agent-wanjiku-mwangi';
    const defaultCounty = prefill?.county || 'Nairobi';
    const defaultNeighborhood = prefill?.neighborhood || 'Karen';
    const coords = findCoordinatesForArea(defaultCounty, defaultNeighborhood);
    setIsNewProperty(true);
    setFeaturesText(
      (prefill?.features || ['Freehold / Leasehold Verified', 'Borehole Supply', 'Backup Power']).join(
        ', '
      )
    );
    setEditingProperty({
      title: prefill?.title || '',
      category: prefill?.category || 'sale',
      propertyType: prefill?.propertyType || 'House',
      availability: prefill?.availability || 'Available',
      priceKes: prefill?.priceKes || 45000000,
      pricePeriod: prefill?.category === 'rent' ? 'month' : 'total',
      county: defaultCounty,
      neighborhood: defaultNeighborhood,
      address: prefill?.address || `${defaultNeighborhood}, ${defaultCounty}`,
      lat: prefill?.lat ?? coords.lat,
      lng: prefill?.lng ?? coords.lng,
      bedrooms: prefill?.bedrooms ?? 4,
      bathrooms: prefill?.bathrooms ?? 4,
      areaSqm: prefill?.areaSqm ?? 320,
      landSizeAcres: prefill?.landSizeAcres ?? 0.25,
      description: prefill?.description || '',
      interiorDetails: prefill?.interiorDetails || '',
      images: prefill?.images || [PRESET_PORTFOLIO_IMAGES[0].url, PRESET_PORTFOLIO_IMAGES[4].url],
      agentId: prefill?.agentId || defaultAgentId,
      featured: prefill?.featured ?? false,
      referenceCode: prefill?.referenceCode || `AS-KE-${Math.floor(100 + Math.random() * 900)}`,
    });
  };

  const openEditPropertyModal = (prop: Property) => {
    setIsNewProperty(false);
    setFeaturesText(prop.features.join(', '));
    setEditingProperty({ ...prop });
  };

  const handlePropertyImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !editingProperty) return;
    setErrorMessage(null);
    const currentImages = [...(editingProperty.images || [])];
    for (const file of Array.from(files)) {
      if (currentImages.length >= 6) break;
      try {
        const compressed = await compressImageToDataUrl(file);
        currentImages.push(compressed);
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Image upload failed.');
      }
    }
    setEditingProperty({ ...editingProperty, images: currentImages });
    e.target.value = '';
  };

  const handleSaveProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProperty || !user) return;
    if (isUsingStarterCatalog && isNewProperty) {
      // Ensure agents exist in Firestore if starter catalog wasn't seeded yet
      await seedInitialPortfolioToFirestore(user.uid);
    }

    if (!editingProperty.title || editingProperty.title.trim().length < 5) {
      setErrorMessage('Property title must be at least 5 characters.');
      return;
    }
    if (!editingProperty.description || editingProperty.description.trim().length < 20) {
      setErrorMessage('Property description must be at least 20 characters.');
      return;
    }
    if (!editingProperty.images || editingProperty.images.length === 0) {
      setErrorMessage('Please include at least 1 property image.');
      return;
    }

    setSavingProperty(true);
    setErrorMessage(null);
    try {
      const features = featuresText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 20);

      await savePropertyToFirestore(
        {
          id: editingProperty.id,
          title: editingProperty.title,
          slug: editingProperty.slug || editingProperty.title,
          category: (editingProperty.category || 'sale') as PropertyCategory,
          propertyType: (editingProperty.propertyType || 'House') as PropertyType,
          availability: (editingProperty.availability || 'Available') as AvailabilityStatus,
          priceKes: Number(editingProperty.priceKes || 1),
          pricePeriod: editingProperty.category === 'rent' ? 'month' : 'total',
          county: editingProperty.county || 'Nairobi',
          neighborhood: editingProperty.neighborhood || 'Karen',
          address: editingProperty.address || 'Nairobi, Kenya',
          lat: Number(editingProperty.lat ?? -1.2864),
          lng: Number(editingProperty.lng ?? 36.8172),
          bedrooms: Number(editingProperty.bedrooms ?? 0),
          bathrooms: Number(editingProperty.bathrooms ?? 0),
          areaSqm: Number(editingProperty.areaSqm ?? 100),
          landSizeAcres: Number(editingProperty.landSizeAcres ?? 0),
          description: editingProperty.description,
          interiorDetails: editingProperty.interiorDetails || '',
          features,
          images: editingProperty.images,
          agentId: editingProperty.agentId || agents[0]?.id || 'agent-wanjiku-mwangi',
          featured: Boolean(editingProperty.featured),
          referenceCode: editingProperty.referenceCode || 'AS-KE-100',
        },
        user.uid,
        isNewProperty
      );

      setEditingProperty(null);
      await refreshCatalog();
      setStatusMessage(
        isNewProperty ? 'New property listing published.' : 'Property listing updated.'
      );
    } catch (err) {
      console.error(err);
      setErrorMessage('Failed to save property listing. Check all required fields.');
    } finally {
      setSavingProperty(false);
    }
  };

  const handleAvailabilityChange = async (propId: string, nextStatus: AvailabilityStatus) => {
    if (!user) return;
    setErrorMessage(null);
    try {
      if (isUsingStarterCatalog) {
        await seedInitialPortfolioToFirestore(user.uid);
      }
      await updatePropertyAvailabilityInFirestore(propId, nextStatus);
      await refreshCatalog();
      setStatusMessage(`Availability updated to ${nextStatus}.`);
    } catch (err) {
      console.error(err);
      setErrorMessage('Unable to update availability status.');
    }
  };

  const handleDeleteProperty = async (propId: string) => {
    if (!user || isUsingStarterCatalog) return;
    try {
      await deletePropertyFromFirestore(propId);
      await refreshCatalog();
      setStatusMessage('Property listing removed.');
    } catch (err) {
      console.error(err);
      setErrorMessage('Unable to delete property listing.');
    }
  };

  const handleSaveAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAgent || !user) return;
    if (isUsingStarterCatalog) {
      await seedInitialPortfolioToFirestore(user.uid);
    }
    setSavingAgent(true);
    setErrorMessage(null);
    try {
      await saveAgentToFirestore(
        {
          id: editingAgent.id,
          name: editingAgent.name || '',
          role: editingAgent.role || 'Property Advisor',
          specialty: editingAgent.specialty || 'Nairobi Residential',
          bio: editingAgent.bio || 'Licensed Kenyan real estate advisor.',
          phone: editingAgent.phone || '+254 722 000 000',
          whatsapp: editingAgent.whatsapp || '254722000000',
          email: editingAgent.email || 'advisor@acaciaandstone.co.ke',
          officeLocation: editingAgent.officeLocation || 'Westlands, Nairobi',
          earbLicense: editingAgent.earbLicense || 'EARB/A/2000',
          photoUrl: editingAgent.photoUrl || 'monogram:AS:#0F5132',
          active: editingAgent.active ?? true,
        },
        isNewAgent
      );
      setEditingAgent(null);
      await refreshCatalog();
      setStatusMessage(isNewAgent ? 'Advisor profile added.' : 'Advisor profile updated.');
    } catch (err) {
      console.error(err);
      setErrorMessage('Failed to save advisor profile. Verify all fields.');
    } finally {
      setSavingAgent(false);
    }
  };

  const handleAgentPortraitUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingAgent) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 640, 0.78);
      setEditingAgent({ ...editingAgent, photoUrl: dataUrl });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Portrait upload failed.');
    }
    e.target.value = '';
  };

  if (!authReady) {
    return (
      <div className="max-w-[900px] mx-auto px-4 py-20 text-center text-sm text-[#525860]">
        Verifying agency session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-[540px] mx-auto px-4 py-20">
        <div className="bg-white border border-[#E4E4E0] rounded-xl p-8 text-center">
          <ShieldCheck className="w-10 h-10 text-[#0F5132] mx-auto" strokeWidth={1.5} />
          <h1 className="mt-4 font-display text-3xl font-semibold text-[#14171A]">
            Agency Admin Dashboard
          </h1>
          <p className="mt-2 text-sm text-[#525860] leading-relaxed">
            Sign in with your authorized Acacia &amp; Stone Google account to add or edit listings,
            upload property images, manage client enquiries, and update advisor profiles.
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="mt-6 w-full py-3 px-5 text-sm font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D25] transition-colors"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-[560px] mx-auto px-4 py-20">
        <div className="bg-white border border-[#E4E4E0] rounded-xl p-8 text-center">
          <h1 className="font-display text-3xl font-semibold text-[#14171A]">
            Restricted Agency Access
          </h1>
          <p className="mt-2 text-sm text-[#525860] leading-relaxed">
            Signed in as <strong className="text-[#14171A]">{user.email}</strong>. This account
            does not have administrator privileges for Acacia &amp; Stone Realty.
          </p>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="mt-6 px-5 py-2.5 text-sm font-semibold border border-[#E4E4E0] text-[#14171A] rounded-lg hover:bg-[#EFEFED]"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Top Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#E4E4E0]">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#0F5132]">
            Operations Console
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#14171A]">
            Listings, Enquiries &amp; Advisor Management
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleSeedPortfolio}
            disabled={seeding}
            className="px-4 py-2 text-xs font-semibold bg-[#9A7B3E] text-white rounded-lg hover:opacity-90 disabled:opacity-60 whitespace-nowrap"
          >
            {seeding
              ? 'Syncing...'
              : isUsingStarterCatalog
              ? 'Publish Portfolio (15 Listings)'
              : 'Sync Curated Buildings & +100k Pricing'}
          </button>
          <span className="text-xs text-[#525860]">{user.email}</span>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#E4E4E0] bg-white rounded-lg text-[#14171A] hover:bg-[#EFEFED] whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Feedback Banners */}
      {statusMessage && (
        <div className="mt-4 p-3.5 rounded-lg bg-[#0F5132]/10 border border-[#0F5132]/25 text-xs text-[#0F5132] flex items-center justify-between">
          <span>{statusMessage}</span>
          <button type="button" onClick={() => setStatusMessage(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {errorMessage && (
        <div className="mt-4 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-center justify-between">
          <span>{errorMessage}</span>
          <button type="button" onClick={() => setErrorMessage(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* KPI Row */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E4E4E0] rounded-xl p-5">
          <div className="text-xs text-[#525860]">Portfolio Listings</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#14171A] tabular-nums">
            {properties.length}
          </div>
        </div>
        <div className="bg-white border border-[#E4E4E0] rounded-xl p-5">
          <div className="text-xs text-[#525860]">New Enquiries</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#0F5132] tabular-nums">
            {enquiries.filter((e) => e.status === 'New').length}
          </div>
        </div>
        <div className="bg-white border border-[#E4E4E0] rounded-xl p-5">
          <div className="text-xs text-[#525860]">Owner Submissions</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#14171A] tabular-nums">
            {submissions.length}
          </div>
        </div>
        <div className="bg-white border border-[#E4E4E0] rounded-xl p-5">
          <div className="text-xs text-[#525860]">Active Advisors</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#14171A] tabular-nums">
            {agents.filter((a) => a.active).length}
          </div>
        </div>
      </div>

      {/* Segmented Navigation Tabs */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-[#EFEFED] rounded-lg">
          {(
            [
              { id: 'listings', label: 'Listings' },
              { id: 'enquiries', label: `Enquiries (${enquiries.length})` },
              { id: 'submissions', label: `Owner Submissions (${submissions.length})` },
              { id: 'agents', label: 'Advisors' },
            ] as { id: AdminTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                activeTab === t.id
                  ? 'bg-white text-[#14171A] shadow-sm'
                  : 'text-[#525860] hover:text-[#14171A]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === 'listings' && (
          <button
            type="button"
            onClick={() => openNewPropertyModal()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D25] whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add Listing
          </button>
        )}

        {activeTab === 'agents' && (
          <button
            type="button"
            onClick={() => {
              setIsNewAgent(true);
              setEditingAgent({
                name: '',
                role: 'Property Advisor',
                specialty: '',
                bio: '',
                phone: '+254 722 ',
                whatsapp: '254722',
                email: '',
                officeLocation: 'Westlands, Nairobi',
                earbLicense: 'EARB/A/',
                photoUrl: 'monogram:AS:#0F5132',
                active: true,
              });
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D25] whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add Advisor
          </button>
        )}
      </div>

      {/* TAB 1: LISTINGS TABLE */}
      {activeTab === 'listings' && (
        <div className="mt-5 bg-white border border-[#E4E4E0] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E4E4E0] text-xs font-semibold text-[#525860] bg-[#F8F8F6]">
                <th className="py-3 px-4">Ref</th>
                <th className="py-3 px-4">Property</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right">Price (KSh)</th>
                <th className="py-3 px-4">Availability</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E0] text-sm">
              {properties.map((prop) => (
                <tr key={prop.id} className="hover:bg-[#F8F8F6]/70">
                  <td className="py-3 px-4 font-mono text-xs text-[#525860] whitespace-nowrap">
                    {prop.referenceCode}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <SafeImage
                        src={prop.images[0] || ''}
                        alt={prop.title}
                        className="w-12 h-9 rounded object-cover shrink-0 border border-[#E4E4E0]"
                      />
                      <div className="min-w-0">
                        <div className="font-medium text-[#14171A] truncate max-w-[260px]">
                          {prop.title}
                        </div>
                        <div className="text-xs text-[#525860] tabular-nums">
                          {prop.bedrooms} bd · {prop.bathrooms} ba · {prop.areaSqm} m²
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#525860] whitespace-nowrap">
                    {prop.neighborhood}, {prop.county}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#14171A] whitespace-nowrap">
                    {prop.category === 'sale' ? 'Sale' : 'Rent'} · {prop.propertyType}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs font-semibold text-[#0F5132] tabular-nums whitespace-nowrap">
                    {formatKes(prop.priceKes, prop.pricePeriod)}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={prop.availability}
                      onChange={(e) =>
                        void handleAvailabilityChange(
                          prop.id,
                          e.target.value as AvailabilityStatus
                        )
                      }
                      aria-label={`Availability for ${prop.title}`}
                      className="px-2.5 py-1 text-xs font-medium bg-[#F8F8F6] border border-[#E4E4E0] rounded-md text-[#14171A]"
                    >
                      <option value="Available">Available</option>
                      <option value="Under Offer">Under Offer</option>
                      <option value="Sold">Sold</option>
                      <option value="Let">Let</option>
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditPropertyModal(prop)}
                        className="p-1.5 text-[#525860] hover:text-[#0F5132] rounded"
                        aria-label={`Edit ${prop.title}`}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      {!isUsingStarterCatalog && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteProperty(prop.id)}
                          className="p-1.5 text-[#525860] hover:text-red-700 rounded"
                          aria-label={`Delete ${prop.title}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: ENQUIRIES */}
      {activeTab === 'enquiries' && (
        <div className="mt-5 space-y-4">
          {loadingAdminLists ? (
            <div className="bg-white border border-[#E4E4E0] rounded-xl p-8 text-sm text-[#525860]">
              Loading customer enquiries...
            </div>
          ) : enquiries.length === 0 ? (
            <div className="bg-white border border-[#E4E4E0] rounded-xl p-10 text-center text-sm text-[#525860]">
              No enquiries logged yet. Customer viewing requests and contact messages appear here.
            </div>
          ) : (
            enquiries.map((enq) => (
              <EnquiryAdminRow
                key={enq.id}
                enquiry={enq}
                agents={agents}
                onSave={async (updates) => {
                  await updateEnquiryInFirestore(enq.id, updates);
                  await loadAdminRecords();
                  setStatusMessage(`Enquiry ${enq.id} updated.`);
                }}
              />
            ))
          )}
        </div>
      )}

      {/* TAB 3: SUBMISSIONS */}
      {activeTab === 'submissions' && (
        <div className="mt-5 space-y-4">
          {submissions.length === 0 ? (
            <div className="bg-white border border-[#E4E4E0] rounded-xl p-10 text-center text-sm text-[#525860]">
              No owner property submissions received yet.
            </div>
          ) : (
            submissions.map((sub) => (
              <SubmissionAdminRow
                key={sub.id}
                submission={sub}
                onPromote={() =>
                  openNewPropertyModal({
                    title: sub.title,
                    category: sub.category,
                    propertyType: sub.propertyType,
                    priceKes: sub.askingPriceKes,
                    county: sub.county,
                    neighborhood: sub.neighborhood,
                    bedrooms: sub.bedrooms,
                    bathrooms: sub.bathrooms,
                    areaSqm: sub.areaSqm,
                    description: sub.description,
                  })
                }
                onSave={async (updates) => {
                  await updateSubmissionInFirestore(sub.id, updates);
                  await loadAdminRecords();
                  setStatusMessage(`Submission ${sub.id} updated.`);
                }}
              />
            ))
          )}
        </div>
      )}

      {/* TAB 4: ADVISORS */}
      {activeTab === 'agents' && (
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {agents.map((agent) => (
            <div
              key={agent.id}
              className="bg-white border border-[#E4E4E0] rounded-xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-4">
                  <SafeImage
                    src={agent.photoUrl}
                    alt={agent.name}
                    className="w-16 h-16 rounded-full object-cover border border-[#E4E4E0] shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-[#14171A] truncate">
                      {agent.name}
                    </h3>
                    <p className="text-xs text-[#0F5132] truncate">{agent.role}</p>
                    <p className="text-xs font-mono text-[#525860]">
                      {agent.earbLicense} · {agent.active ? 'Active' : 'Inactive'}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-xs text-[#525860] line-clamp-3">{agent.bio}</p>
                <div className="mt-3 text-xs text-[#14171A] tabular-nums">
                  {agent.phone} · {agent.email}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E4E4E0] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsNewAgent(false);
                    setEditingAgent({ ...agent });
                  }}
                  className="px-3 py-1.5 text-xs font-medium border border-[#E4E4E0] rounded-lg hover:bg-[#EFEFED]"
                >
                  Edit
                </button>
                {!isUsingStarterCatalog && (
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteAgentFromFirestore(agent.id);
                      await refreshCatalog();
                      setStatusMessage('Advisor removed.');
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-red-700 border border-red-200 rounded-lg hover:bg-red-50"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADD / EDIT PROPERTY MODAL */}
      {editingProperty && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl border border-[#E4E4E0] max-w-3xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-[#E4E4E0]">
              <h2 className="font-display text-2xl font-semibold text-[#14171A]">
                {isNewProperty ? 'Add Property Listing' : 'Edit Property Listing'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingProperty(null)}
                className="p-1.5 rounded hover:bg-[#EFEFED]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProperty} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#525860] mb-1">
                    Property Title
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProperty.title || ''}
                    onChange={(e) =>
                      setEditingProperty({ ...editingProperty, title: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1">Category</label>
                  <select
                    value={editingProperty.category || 'sale'}
                    onChange={(e) =>
                      setEditingProperty({
                        ...editingProperty,
                        category: e.target.value as PropertyCategory,
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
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
                    value={editingProperty.propertyType || 'House'}
                    onChange={(e) =>
                      setEditingProperty({
                        ...editingProperty,
                        propertyType: e.target.value as PropertyType,
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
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
                  <label className="block text-xs font-medium text-[#525860] mb-1">
                    Price (KSh)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={editingProperty.priceKes || ''}
                    onChange={(e) =>
                      setEditingProperty({
                        ...editingProperty,
                        priceKes: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1">
                    Availability
                  </label>
                  <select
                    value={editingProperty.availability || 'Available'}
                    onChange={(e) =>
                      setEditingProperty({
                        ...editingProperty,
                        availability: e.target.value as AvailabilityStatus,
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
                  >
                    <option value="Available">Available</option>
                    <option value="Under Offer">Under Offer</option>
                    <option value="Sold">Sold</option>
                    <option value="Let">Let</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1">County</label>
                  <select
                    value={editingProperty.county || 'Nairobi'}
                    onChange={(e) => {
                      const nextCounty = e.target.value;
                      const match = KENYA_LOCATIONS.find((c) => c.county === nextCounty);
                      const firstArea = match?.neighborhoods[0];
                      setEditingProperty({
                        ...editingProperty,
                        county: nextCounty,
                        neighborhood: firstArea?.name || editingProperty.neighborhood,
                        lat: firstArea?.lat ?? editingProperty.lat,
                        lng: firstArea?.lng ?? editingProperty.lng,
                      });
                    }}
                    className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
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
                    Neighborhood
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProperty.neighborhood || ''}
                    onChange={(e) => {
                      const nextArea = e.target.value;
                      const coords = findCoordinatesForArea(
                        editingProperty.county || 'Nairobi',
                        nextArea
                      );
                      setEditingProperty({
                        ...editingProperty,
                        neighborhood: nextArea,
                        lat: coords.lat,
                        lng: coords.lng,
                      });
                    }}
                    className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#525860] mb-1">
                    Street / Estate Address
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProperty.address || ''}
                    onChange={(e) =>
                      setEditingProperty({ ...editingProperty, address: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-[#525860] mb-1">
                      Latitude
                    </label>
                    <input
                      type="number"
                      step="0.0001"
                      value={editingProperty.lat ?? -1.2864}
                      onChange={(e) =>
                        setEditingProperty({ ...editingProperty, lat: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#525860] mb-1">
                      Longitude
                    </label>
                    <input
                      type="number"
                      step="0.0001"
                      value={editingProperty.lng ?? 36.8172}
                      onChange={(e) =>
                        setEditingProperty({ ...editingProperty, lng: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg font-mono tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-[#525860] mb-1">Beds</label>
                    <input
                      type="number"
                      min={0}
                      value={editingProperty.bedrooms ?? 0}
                      onChange={(e) =>
                        setEditingProperty({
                          ...editingProperty,
                          bedrooms: Number(e.target.value),
                        })
                      }
                      className="w-full px-2 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#525860] mb-1">Baths</label>
                    <input
                      type="number"
                      min={0}
                      value={editingProperty.bathrooms ?? 0}
                      onChange={(e) =>
                        setEditingProperty({
                          ...editingProperty,
                          bathrooms: Number(e.target.value),
                        })
                      }
                      className="w-full px-2 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#525860] mb-1">
                      Area m²
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={editingProperty.areaSqm ?? 100}
                      onChange={(e) =>
                        setEditingProperty({
                          ...editingProperty,
                          areaSqm: Number(e.target.value),
                        })
                      }
                      className="w-full px-2 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#525860] mb-1">Acres</label>
                    <input
                      type="number"
                      step="0.01"
                      min={0}
                      value={editingProperty.landSizeAcres ?? 0}
                      onChange={(e) =>
                        setEditingProperty({
                          ...editingProperty,
                          landSizeAcres: Number(e.target.value),
                        })
                      }
                      className="w-full px-2 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1">
                    Assigned Advisor
                  </label>
                  <select
                    value={editingProperty.agentId || agents[0]?.id || ''}
                    onChange={(e) =>
                      setEditingProperty({ ...editingProperty, agentId: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
                  >
                    {agents.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.earbLicense})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1">
                    Reference Code
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProperty.referenceCode || ''}
                    onChange={(e) =>
                      setEditingProperty({ ...editingProperty, referenceCode: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#525860] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={editingProperty.description || ''}
                  onChange={(e) =>
                    setEditingProperty({ ...editingProperty, description: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#525860] mb-1">
                  Interior Details &amp; Finishes
                </label>
                <textarea
                  rows={2}
                  value={editingProperty.interiorDetails || ''}
                  onChange={(e) =>
                    setEditingProperty({ ...editingProperty, interiorDetails: e.target.value })
                  }
                  placeholder="Flooring, cabinetry, kitchen island surfaces, ceiling height, and suite bathrooms..."
                  className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#525860] mb-1">
                  Features (comma-separated)
                </label>
                <input
                  type="text"
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                  placeholder="Freehold Title, Borehole, Solar Water Heating, 2-Room DSQ"
                  className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
                />
              </div>

              {/* Property Image Uploads */}
              <div className="pt-2 border-t border-[#E4E4E0]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <label className="text-xs font-semibold text-[#14171A]">
                    Property Gallery (Max 6 Photos)
                  </label>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F5132] bg-[#0F5132]/10 rounded-lg cursor-pointer hover:bg-[#0F5132]/15">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Photos
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handlePropertyImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="Or paste an image URL..."
                    className="flex-1 px-3 py-1.5 text-xs bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        imageUrlInput.trim() &&
                        (editingProperty.images?.length || 0) < 6
                      ) {
                        setEditingProperty({
                          ...editingProperty,
                          images: [...(editingProperty.images || []), imageUrlInput.trim()],
                        });
                        setImageUrlInput('');
                      }
                    }}
                    className="px-3 py-1.5 text-xs font-medium border border-[#E4E4E0] rounded-lg hover:bg-[#EFEFED]"
                  >
                    Add URL
                  </button>
                </div>

                <div className="mb-3 flex flex-wrap gap-1.5">
                  {PRESET_PORTFOLIO_IMAGES.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      disabled={(editingProperty.images?.length || 0) >= 6}
                      onClick={() => {
                        if ((editingProperty.images?.length || 0) >= 6) return;
                        setEditingProperty({
                          ...editingProperty,
                          images: [...(editingProperty.images || []), preset.url],
                        });
                      }}
                      className="px-2 py-1 text-[11px] font-medium bg-[#F8F8F6] border border-[#E4E4E0] rounded hover:border-[#0F5132] disabled:opacity-50"
                    >
                      + {preset.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                  {(editingProperty.images || []).map((img, i) => (
                    <div
                      key={`${img.slice(0, 24)}-${i}`}
                      className="relative aspect-[4/3] rounded-lg overflow-hidden border border-[#E4E4E0] bg-[#EFEFED]"
                    >
                      <SafeImage src={img} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => {
                          const next = (editingProperty.images || []).filter((_, idx) => idx !== i);
                          setEditingProperty({ ...editingProperty, images: next });
                        }}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center"
                        aria-label="Remove photo"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {(editingProperty.images?.length || 0) === 0 && (
                    <div className="col-span-3 flex items-center gap-2 text-xs text-[#525860]">
                      <ImagePlus className="w-4 h-4" />
                      Upload at least one image
                    </div>
                  )}
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-[#14171A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingProperty.featured)}
                  onChange={(e) =>
                    setEditingProperty({ ...editingProperty, featured: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#0F5132]"
                />
                <span>Feature on Homepage</span>
              </label>

              <div className="pt-4 border-t border-[#E4E4E0] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingProperty(null)}
                  className="px-4 py-2 text-sm font-medium border border-[#E4E4E0] rounded-lg hover:bg-[#EFEFED]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProperty}
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D25] disabled:opacity-60"
                >
                  {savingProperty ? 'Saving...' : 'Save Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD / EDIT AGENT MODAL */}
      {editingAgent && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl border border-[#E4E4E0] max-w-xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E4E4E0]">
              <h2 className="font-display text-2xl font-semibold text-[#14171A]">
                {isNewAgent ? 'Add Licensed Advisor' : 'Edit Advisor Profile'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingAgent(null)}
                className="p-1.5 rounded hover:bg-[#EFEFED]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAgent} className="mt-5 space-y-4">
              <div className="flex items-center gap-4">
                <SafeImage
                  src={editingAgent.photoUrl || 'monogram:AS:#0F5132'}
                  alt="Advisor Portrait Preview"
                  className="w-16 h-16 rounded-full object-cover border border-[#E4E4E0] shrink-0"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0F5132] bg-[#0F5132]/10 rounded-lg cursor-pointer hover:bg-[#0F5132]/15">
                  <Upload className="w-3.5 h-3.5" />
                  Upload Portrait
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAgentPortraitUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editingAgent.name || ''}
                    onChange={(e) => setEditingAgent({ ...editingAgent, name: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1">Role</label>
                  <input
                    type="text"
                    required
                    value={editingAgent.role || ''}
                    onChange={(e) => setEditingAgent({ ...editingAgent, role: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1">
                    EARB License
                  </label>
                  <input
                    type="text"
                    required
                    value={editingAgent.earbLicense || ''}
                    onChange={(e) =>
                      setEditingAgent({ ...editingAgent, earbLicense: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1">
                    Office Location
                  </label>
                  <input
                    type="text"
                    required
                    value={editingAgent.officeLocation || ''}
                    onChange={(e) =>
                      setEditingAgent({ ...editingAgent, officeLocation: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1">
                    Phone (+254)
                  </label>
                  <input
                    type="text"
                    required
                    value={editingAgent.phone || ''}
                    onChange={(e) => setEditingAgent({ ...editingAgent, phone: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1">
                    WhatsApp (254...)
                  </label>
                  <input
                    type="text"
                    required
                    value={editingAgent.whatsapp || ''}
                    onChange={(e) =>
                      setEditingAgent({ ...editingAgent, whatsapp: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg tabular-nums"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#525860] mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={editingAgent.email || ''}
                    onChange={(e) => setEditingAgent({ ...editingAgent, email: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#525860] mb-1">
                    Specialty Corridors
                  </label>
                  <input
                    type="text"
                    required
                    value={editingAgent.specialty || ''}
                    onChange={(e) =>
                      setEditingAgent({ ...editingAgent, specialty: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#525860] mb-1">Bio</label>
                  <textarea
                    rows={3}
                    required
                    value={editingAgent.bio || ''}
                    onChange={(e) => setEditingAgent({ ...editingAgent, bio: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-[#14171A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingAgent.active ?? true}
                  onChange={(e) =>
                    setEditingAgent({ ...editingAgent, active: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#0F5132]"
                />
                <span>Active on Public Directory</span>
              </label>

              <div className="pt-3 border-t border-[#E4E4E0] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingAgent(null)}
                  className="px-4 py-2 text-sm font-medium border border-[#E4E4E0] rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingAgent}
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D25]"
                >
                  {savingAgent ? 'Saving...' : 'Save Advisor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function EnquiryAdminRow({
  enquiry,
  agents,
  onSave,
}: {
  enquiry: Enquiry;
  agents: Agent[];
  onSave: (updates: {
    status: EnquiryStatus;
    assignedAgentId: string;
    adminNotes: string;
  }) => Promise<void>;
}) {
  const [status, setStatus] = useState<EnquiryStatus>(enquiry.status);
  const [assignedAgentId, setAssignedAgentId] = useState(enquiry.assignedAgentId);
  const [adminNotes, setAdminNotes] = useState(enquiry.adminNotes);
  const [saving, setSaving] = useState(false);

  return (
    <div className="bg-white border border-[#E4E4E0] rounded-xl p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E4E4E0]">
        <div>
          <div className="text-xs text-[#525860]">
            {enquiry.enquiryType === 'property' ? enquiry.propertyTitle : 'General Advisory'} ·{' '}
            <span className="font-mono">{enquiry.id}</span>
          </div>
          <h3 className="text-base font-semibold text-[#14171A] mt-0.5">
            {enquiry.fullName} · <span className="font-mono text-xs">{enquiry.phone}</span> ·{' '}
            <span className="text-xs font-normal text-[#525860]">{enquiry.email}</span>
          </h3>
        </div>
        {enquiry.preferredDate && (
          <div className="text-xs font-mono text-[#0F5132] tabular-nums">
            Viewing Date: {enquiry.preferredDate}
          </div>
        )}
      </div>

      <p className="text-sm text-[#525860] leading-relaxed">{enquiry.message}</p>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
        <div className="sm:col-span-3">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as EnquiryStatus)}
            className="w-full px-3 py-2 text-xs bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
          >
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Viewing Scheduled">Viewing Scheduled</option>
            <option value="Closed">Closed</option>
          </select>
        </div>
        <div className="sm:col-span-3">
          <select
            value={assignedAgentId}
            onChange={(e) => setAssignedAgentId(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
          >
            <option value="">Unassigned</option>
            {agents.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-4">
          <input
            type="text"
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            placeholder="Internal follow-up notes..."
            className="w-full px-3 py-2 text-xs bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="button"
            disabled={saving}
            onClick={async () => {
              setSaving(true);
              try {
                await onSave({ status, assignedAgentId, adminNotes });
              } finally {
                setSaving(false);
              }
            }}
            className="w-full py-2 px-3 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D25]"
          >
            {saving ? 'Saving...' : 'Update'}
          </button>
        </div>
      </div>
    </div>
  );
}

function SubmissionAdminRow({
  submission,
  onPromote,
  onSave,
}: {
  submission: PropertySubmission;
  onPromote: () => void;
  onSave: (updates: { status: SubmissionStatus; adminNotes: string }) => Promise<void>;
}) {
  const [status, setStatus] = useState<SubmissionStatus>(submission.status);
  const [adminNotes, setAdminNotes] = useState(submission.adminNotes);
  const [saving, setSaving] = useState(false);

  return (
    <div className="bg-white border border-[#E4E4E0] rounded-xl p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E4E4E0]">
        <div>
          <div className="text-xs text-[#525860]">
            {submission.category === 'sale' ? 'For Sale' : 'For Rent'} · {submission.propertyType} ·{' '}
            {submission.neighborhood}, {submission.county}
          </div>
          <h3 className="text-base font-semibold text-[#14171A] mt-0.5">{submission.title}</h3>
          <div className="text-xs text-[#525860] mt-0.5">
            Owner: <strong className="text-[#14171A]">{submission.ownerName}</strong> ·{' '}
            {submission.ownerPhone} · {submission.ownerEmail}
          </div>
        </div>

        <div className="text-right">
          <div className="font-mono text-sm font-semibold text-[#0F5132] tabular-nums">
            {formatKes(
              submission.askingPriceKes,
              submission.category === 'rent' ? 'month' : 'total'
            )}
          </div>
          <div className="text-xs text-[#525860]">
            Title Deed Ready: {submission.titleDeedReady ? 'Yes' : 'Pending'}
          </div>
        </div>
      </div>

      <p className="text-sm text-[#525860] leading-relaxed">{submission.description}</p>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
        <div className="sm:col-span-3">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as SubmissionStatus)}
            className="w-full px-3 py-2 text-xs bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
          >
            <option value="Pending Review">Pending Review</option>
            <option value="Approved">Approved</option>
            <option value="Archived">Archived</option>
          </select>
        </div>
        <div className="sm:col-span-5">
          <input
            type="text"
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            placeholder="Due diligence / inspection notes..."
            className="w-full px-3 py-2 text-xs bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="button"
            disabled={saving}
            onClick={async () => {
              setSaving(true);
              try {
                await onSave({ status, adminNotes });
              } finally {
                setSaving(false);
              }
            }}
            className="w-full py-2 px-3 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D25]"
          >
            {saving ? 'Saving...' : 'Save Status'}
          </button>
        </div>
        <div className="sm:col-span-2">
          <button
            type="button"
            onClick={onPromote}
            className="w-full inline-flex items-center justify-center gap-1 py-2 px-3 text-xs font-semibold border border-[#0F5132] text-[#0F5132] rounded-lg hover:bg-[#0F5132]/10 whitespace-nowrap"
          >
            <Building2 className="w-3.5 h-3.5" />
            Create Listing
          </button>
        </div>
      </div>
    </div>
  );
}
