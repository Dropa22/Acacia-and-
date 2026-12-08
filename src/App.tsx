import React, { useCallback, useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar, type AppRoute } from './components/Navbar';
import { RealEstateProvider } from './context/RealEstateContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AgentsPage } from './pages/AgentsPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { ListingsPage } from './pages/ListingsPage';
import { PropertyDetailsPage } from './pages/PropertyDetailsPage';
import { SearchPage } from './pages/SearchPage';
import { SubmitPropertyPage } from './pages/SubmitPropertyPage';
import type { PropertySearchFilters } from './types/realEstate';
import { DEFAULT_FILTERS } from './utils/propertyFilter';

function parseHashRoute(): AppRoute {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  if (raw.startsWith('/property/')) {
    return raw as AppRoute;
  }
  const known: AppRoute[] = [
    '/',
    '/listings',
    '/search',
    '/agents',
    '/about',
    '/contact',
    '/submit',
    '/admin',
  ];
  return known.includes(raw as AppRoute) ? (raw as AppRoute) : '/';
}

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Acacia & Stone Realty – Kenyan Luxury Real Estate & Homes',
  '/listings': 'Property Listings in Kenya | Acacia & Stone Realty',
  '/search': 'Interactive Map Property Search | Acacia & Stone Realty',
  '/agents': 'Licensed Kenyan Real Estate Advisors | Acacia & Stone Realty',
  '/about': 'About Our Practice | Acacia & Stone Realty',
  '/contact': 'Contact Nairobi Offices | Acacia & Stone Realty',
  '/submit': 'Submit a Property Mandate | Acacia & Stone Realty',
  '/admin': 'Admin Dashboard | Acacia & Stone Realty',
};

function RealEstateAppShell() {
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(() => parseHashRoute());
  const [filters, setFilters] = useState<PropertySearchFilters>(DEFAULT_FILTERS);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      setCurrentRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  useEffect(() => {
    const title =
      ROUTE_TITLES[currentRoute] ||
      'Property Details | Acacia & Stone Realty';
    document.title = title;
  }, [currentRoute]);

  const navigate = useCallback((path: AppRoute) => {
    window.location.hash = `#${path}`;
    setCurrentRoute(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const renderPage = () => {
    if (currentRoute.startsWith('/property/')) {
      const propertyId = currentRoute.replace('/property/', '');
      return <PropertyDetailsPage propertyId={propertyId} onNavigate={navigate} />;
    }

    switch (currentRoute) {
      case '/listings':
        return (
          <ListingsPage
            filters={filters}
            onFiltersChange={setFilters}
            onSelectProperty={(id) => navigate(`/property/${id}`)}
          />
        );
      case '/search':
        return (
          <SearchPage
            filters={filters}
            onFiltersChange={setFilters}
            onSelectProperty={(id) => navigate(`/property/${id}`)}
          />
        );
      case '/agents':
        return <AgentsPage onNavigate={navigate} />;
      case '/about':
        return <AboutPage onNavigate={navigate} />;
      case '/contact':
        return <ContactPage />;
      case '/submit':
        return <SubmitPropertyPage />;
      case '/admin':
        return <AdminDashboardPage />;
      case '/':
      default:
        return (
          <HomePage
            onNavigate={navigate}
            onQuickSearch={({ query, category, county }) => {
              setFilters({
                ...DEFAULT_FILTERS,
                query,
                category,
                county,
              });
              navigate('/search');
            }}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F8F6] text-[#14171A]">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar currentPath={currentRoute} onNavigate={navigate} />

      <main className="flex-1">{renderPage()}</main>

      <Footer onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <RealEstateProvider>
        <RealEstateAppShell />
      </RealEstateProvider>
    </ErrorBoundary>
  );
}
