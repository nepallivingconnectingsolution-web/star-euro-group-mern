import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import SiteLayout from '../layouts/SiteLayout';
import HomePage from '../pages/HomePage';
import AboutPage from '../pages/AboutPage';
import ServicesPage from '../pages/ServicesPage';
import JobsPage from '../pages/JobsPage';
import JobDetailPage from '../pages/JobDetailPage';
import LocationsPage from '../pages/LocationsPage';
import LocationDetailPage from '../pages/LocationDetailPage';
import ContactPage from '../pages/ContactPage';
import PrivacyPolicyPage from '../pages/PrivacyPolicyPage';
import NotFoundPage from '../pages/NotFoundPage';
import CountryGate from './CountryGate';
import { SITE_PAGES } from '../utils/country';

/* the page for a path inside a country (/greece/jobs) */
const PAGE_ELEMENTS = {
  '': <HomePage />,
  about: <AboutPage />,
  services: <ServicesPage />,
  jobs: <JobsPage />,
  'job-detail': <JobDetailPage />,
  locations: <LocationsPage />,
  'location-detail': <LocationDetailPage />,
  contact: <ContactPage />,
  'privacy-policy': <PrivacyPolicyPage />
};

/* /greece and /greece/<page>: only for countries that exist in the locations list */
function CountryRoute() {
  const { country, page = '' } = useParams();
  if (!SITE_PAGES.includes(page) && page !== '') return <NotFoundPage />;
  return <CountryGate country={country}>{PAGE_ELEMENTS[page]}</CountryGate>;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        {Object.entries(PAGE_ELEMENTS).map(([page, element]) => (
          <Route key={page || 'home'} path={page ? `/${page}` : '/'} element={element} />
        ))}
        <Route path="/index.html" element={<Navigate to="/" replace />} />
        <Route path="/:country" element={<CountryRoute />} />
        <Route path="/:country/:page" element={<CountryRoute />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
