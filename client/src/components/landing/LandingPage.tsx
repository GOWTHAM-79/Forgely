import React, { useState, useEffect, useRef } from 'react';
import './landing.css';

export const BRAND_NAME = 'Forgely';

const HERO_VIDEO_URL = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260818_072341_50851634-bbc3-4c33-9acc-7647d4db44aa.mp4';

const FAVICON_URI = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cg transform='rotate(-30 12 12)'%3E%3Ccircle cx='7.3' cy='3.2' r='1.45'/%3E%3Crect x='5.5' y='4.7' width='3.6' height='14.6' rx='1.8'/%3E%3Crect x='14.9' y='4.7' width='3.6' height='14.6' rx='1.8'/%3E%3Ccircle cx='16.7' cy='20.8' r='1.45'/%3E%3C/g%3E%3C/svg%3E";

export interface LandingPageProps {
  onEnterStudio: (action?: 'blueprints' | 'assembly' | 'library' | 'export' | 'demo') => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterStudio }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // 1. Manage document body lock, title, and favicon
  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Forgely — AI 3D CAD Studio';

    // Update favicon
    let faviconLink = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
    const prevFavicon = faviconLink ? faviconLink.href : '';
    if (faviconLink) {
      faviconLink.href = FAVICON_URI;
    }

    // Add isolated body lock class
    document.body.classList.add('vesper-body-lock');

    return () => {
      document.title = prevTitle;
      if (faviconLink && prevFavicon) {
        faviconLink.href = prevFavicon;
      }
      document.body.classList.remove('vesper-body-lock');
      document.body.classList.remove('menu-open');
    };
  }, []);

  // 2. Manage menu-open class on body for phone scrolling lock
  useEffect(() => {
    if (menuOpen) {
      document.body.classList.add('menu-open');
    } else {
      document.body.classList.remove('menu-open');
    }
  }, [menuOpen]);

  // 3. Close menu on Escape or window resize >= 901px
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 901) {
        setMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // 4. Entrance motion fallback with 2 requestAnimationFrames & animationend listeners
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const appearElements = root.querySelectorAll('.appear, .hero-photo');

    const handleAnimationEnd = (e: Event) => {
      const target = e.currentTarget as HTMLElement | null;
      if (target) {
        target.classList.add('is-in');
      }
    };

    appearElements.forEach((el) => {
      el.addEventListener('animationend', handleAnimationEnd, { once: true });
    });

    // Fallback: two requestAnimationFrames to test if CSS animation is running
    let raf1: number;
    let raf2: number;

    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        let hasRunning = false;
        appearElements.forEach((el) => {
          if ('getAnimations' in el) {
            const anims = (el as any).getAnimations();
            if (anims && anims.some((a: Animation) => a.playState === 'running' || a.playState === 'finished')) {
              hasRunning = true;
            }
          }
        });

        // If no animations are actively tracked or running, apply .is-in immediately
        if (!hasRunning) {
          appearElements.forEach((el) => el.classList.add('is-in'));
        }
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      appearElements.forEach((el) => {
        el.removeEventListener('animationend', handleAnimationEnd);
      });
    };
  }, []);

  const handleNavClick = (action: 'blueprints' | 'assembly' | 'library' | 'export') => {
    setMenuOpen(false);
    onEnterStudio(action);
  };

  return (
    <div className={`vesper ${menuOpen ? 'menu-active' : ''}`} ref={containerRef}>
      {/* Background grain texture */}
      <div className="grain" aria-hidden="true" />

      {/* Cinematic background video */}
      <div className="hero-photo">
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        >
          <source src={HERO_VIDEO_URL} type="video/mp4" />
        </video>
      </div>

      {/* Main layout */}
      <div className="page">
        {/* Mobile menu blur backdrop */}
        <div
          className="menu-backdrop"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />

        {/* 3-Column Header */}
        <header className="header" role="banner">
          {/* Left: Logo */}
          <div
            className="logo appear appear--scale"
            style={{ '--d': '0.08s' } as React.CSSProperties}
            onClick={() => onEnterStudio()}
            role="button"
            tabIndex={0}
            aria-label={BRAND_NAME}
            onKeyDown={(e) => e.key === 'Enter' && onEnterStudio()}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <g transform="rotate(-30 12 12)">
                <circle cx="7.3" cy="3.2" r="1.45" />
                <rect x="5.5" y="4.7" width="3.6" height="14.6" rx="1.8" />
                <rect x="14.9" y="4.7" width="3.6" height="14.6" rx="1.8" />
                <circle cx="16.7" cy="20.8" r="1.45" />
              </g>
            </svg>
            <span>
              Forgely
            </span>
          </div>

          {/* Center: Nav with liquid-metal pills */}
          <nav id="site-nav" aria-label="Primary">
            <button
              className="nav-pill appear appear--scale"
              style={{ '--d': '0.16s' } as React.CSSProperties}
              onClick={() => handleNavClick('blueprints')}
            >
              Blueprints
            </button>
            <button
              className="nav-pill appear appear--soft"
              style={{ '--d': '0.28s' } as React.CSSProperties}
              onClick={() => handleNavClick('assembly')}
            >
              Assembly
            </button>
            <button
              className="nav-pill appear appear--scale"
              style={{ '--d': '0.40s' } as React.CSSProperties}
              onClick={() => handleNavClick('library')}
            >
              Library
            </button>
            <button
              className="nav-pill appear appear--soft"
              style={{ '--d': '0.52s' } as React.CSSProperties}
              onClick={() => handleNavClick('export')}
            >
              Export
            </button>
          </nav>

          {/* Right: CTA & Phone Burger */}
          <div className="header-cta-wrapper">
            <button
              className="btn btn-solid appear appear--scale"
              style={{ '--d': '0.34s' } as React.CSSProperties}
              onClick={() => onEnterStudio()}
            >
              Start for Free
            </button>

            <button
              className="burger appear appear--scale"
              style={{ '--d': '0.34s' } as React.CSSProperties}
              onClick={() => setMenuOpen(!menuOpen)}
              aria-controls="site-nav"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            >
              <span className="burger-bar" />
              <span className="burger-bar" />
              <span className="burger-bar" />
            </button>
          </div>
        </header>

        {/* Hero Section — bottom-aligned */}
        <main className="hero" id="top">
          <div className="hero-copy">
            {/* Badge */}
            <div
              className="badge appear appear--pop"
              style={{ '--d': '0.22s' } as React.CSSProperties}
            >
              <span className="badge-star" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M12 2.6C12.55 2.6 12.88 3.15 13.08 4.7c.62 4.7 1.52 5.6 6.22 6.22 1.55.2 2.1.53 2.1 1.08s-.55.88-2.1 1.08c-4.7.62-5.6 1.52-6.22 6.22-.2 1.55-.53 2.1-1.08 2.1s-.88-.55-1.08-2.1c-.62-4.7-1.52-5.6-6.22-6.22C3.15 12.88 2.6 12.55 2.6 12s.55-.88 2.1-1.08c4.7-.62 5.6-1.52 6.22-6.22C11.12 3.15 11.45 2.6 12 2.6Z" />
                </svg>
              </span>
              <span>AI CAD Studio</span>
            </div>

            {/* H1 Headline */}
            <h1>
              <span
                className="headline-line appear appear--mask"
                style={{ '--d': '0.42s' } as React.CSSProperties}
              >
                Turn <em>prompts</em> into
              </span>
              <span
                className="headline-line appear appear--mask"
                style={{ '--d': '0.62s' } as React.CSSProperties}
              >
                3D assemblies.
              </span>
            </h1>

            {/* Lede */}
            <p
              className="lede appear appear--soft"
              style={{ '--d': '0.82s', animationDuration: '1.25s' } as React.CSSProperties}
            >
              Generate, explode, and export parametric 3D models with AI.
            </p>

            {/* Action Buttons */}
            <div className="hero-actions">
              <button
                className="btn btn-solid appear appear--btn"
                style={{ '--d': '0.96s' } as React.CSSProperties}
                onClick={() => onEnterStudio()}
              >
                Start for Free
              </button>
              <button
                className="btn btn-ghost appear appear--side"
                style={{ '--d': '1.10s' } as React.CSSProperties}
                onClick={() => onEnterStudio('demo')}
              >
                See it in action
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default LandingPage;
