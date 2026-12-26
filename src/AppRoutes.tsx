import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { scrollToTarget } from './hooks/useInteractions';
import App from './App';
import Book from './pages/Book';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import CaseStudy from './pages/CaseStudy';
import CaseStudies from './pages/CaseStudies';
import ServicePage from './pages/ServicePage';
import NotFound from './pages/NotFound';

export function ScrollToTop() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (hash) {
      const timer = window.setTimeout(() => {
        const element = document.getElementById(hash.replace('#', ''));
        if (element) {
          scrollToTarget(element);
        }
      }, 30);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash, key]);
  return null;
}

/** Shared route table used by both browser entry and build-time prerendering. */
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/services/saas-web-design" element={<ServicePage serviceKey="saas-web-design" />} />
      <Route path="/services/custom-web-apps" element={<ServicePage serviceKey="custom-web-apps" />} />
      <Route path="/book-a-call" element={<Book />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/case-studies/:id" element={<CaseStudy />} />
      <Route path="/case-studies" element={<CaseStudies />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
