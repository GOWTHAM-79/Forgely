import { useState, useEffect, lazy, Suspense } from 'react';
import LandingPage, { BRAND_NAME } from './components/landing/LandingPage';

const Studio = lazy(() => import('./components/studio/Studio'));

const SESSION_STORAGE_KEY = 'forgely_has_entered_studio';

export default function App() {
  const [view, setView] = useState<'landing' | 'studio'>(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash;
      const hasEntered = sessionStorage.getItem(SESSION_STORAGE_KEY) === 'true';
      if (hash === '#studio' || hasEntered) {
        return 'studio';
      }
    }
    return 'landing';
  });

  const [initialAction, setInitialAction] = useState<'blueprints' | 'assembly' | 'library' | 'export' | 'demo' | null>(null);

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#studio') {
        setView('studio');
        sessionStorage.setItem(SESSION_STORAGE_KEY, 'true');
      } else if (!window.location.hash || window.location.hash === '#') {
        if (sessionStorage.getItem(SESSION_STORAGE_KEY) !== 'true') {
          setView('landing');
        }
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleEnterStudio = (action?: 'blueprints' | 'assembly' | 'library' | 'export' | 'demo') => {
    if (action) {
      setInitialAction(action);
    }
    sessionStorage.setItem(SESSION_STORAGE_KEY, 'true');
    window.location.hash = 'studio';
    setView('studio');
  };

  const handleBackToLanding = () => {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    history.replaceState(null, '', window.location.pathname);
    setInitialAction(null);
    setView('landing');
  };

  if (view === 'studio') {
    return (
      <Suspense
        fallback={
          <div
            style={{
              height: '100vh',
              width: '100vw',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#0a0e1a',
              color: '#f0f2f8',
              fontFamily: 'Inter, sans-serif',
              gap: '16px',
            }}
          >
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                border: '3px solid rgba(99, 102, 241, 0.2)',
                borderTopColor: '#6366f1',
                animation: 'spin 0.8s linear infinite',
              }}
            />
            <div style={{ fontSize: '14px', letterSpacing: '0.02em', opacity: 0.85 }}>
              Loading Forgely Studio...
            </div>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        }
      >
        <Studio
          onBackToLanding={handleBackToLanding}
          initialAction={initialAction}
          brandName={BRAND_NAME}
        />
      </Suspense>
    );
  }

  return <LandingPage onEnterStudio={handleEnterStudio} />;
}
