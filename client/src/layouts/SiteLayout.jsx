import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import SiteHeader from '../components/layout/SiteHeader';
import SiteFooter from '../components/layout/SiteFooter';
import FloatingButtons from '../components/layout/FloatingButtons';
import Preloader from '../components/layout/Preloader';
import PageExtraSections from '../components/common/PageExtraSections';
import { SiteProvider } from '../context/SiteContext';
import { useSmoothScroll } from '../hooks/useSmoothScroll';

/* the shell shared by every public page: header, the page, footer */
export default function SiteLayout() {
  const location = useLocation();
  useSmoothScroll();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <SiteProvider>
      <Preloader />
      <div className="inner">
        <SiteHeader />
        <main>
          <Outlet />
        </main>
        <PageExtraSections />
        <SiteFooter />
        <FloatingButtons />
      </div>
    </SiteProvider>
  );
}
