import { StrictMode, Suspense, lazy, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { scrollToTarget } from './hooks/useInteractions'
import './index.css'
import App from './App.tsx'

const Book = lazy(() => import('./pages/Book'))
const Privacy = lazy(() => import('./pages/Privacy'))
const Terms = lazy(() => import('./pages/Terms'))
const NotFound = lazy(() => import('./pages/NotFound'))
const CaseStudy = lazy(() => import('./pages/CaseStudy'))
const CaseStudies = lazy(() => import('./pages/CaseStudies'))

function ScrollToTop() {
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

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ScrollToTop />
        <Suspense fallback={<div className="min-h-[100dvh] bg-surface" />}>
          <Routes>
            <Route path="/" element={<App />} />
            <Route path="/book-a-call" element={<Book />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/case-studies/:id" element={<CaseStudy />} />
            <Route path="/case-studies" element={<CaseStudies />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </MotionConfig>
  </StrictMode>,
)
