import { useState, useEffect, createContext, useContext, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { StanceProvider, useStance } from './context/StanceContext';
import { FileInspectorProvider } from './context/FileInspectorContext';
import { BackendStatusProvider } from './context/BackendStatusContext';
import { RecruiterModeProvider, useRecruiterMode } from './context/RecruiterModeContext';
import SakuraScene from './three/SakuraScene';
import GlobalBrush from './components/GlobalBrush';
import ScrollGlitter from './components/ScrollGlitter';
import TsushimaLeftHUD from './components/TsushimaLeftHUD';
import TsushimaRightHUD from './components/TsushimaRightHUD';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Experience from './components/Experience';
import Education from './components/Education';
import BlogPreview from './components/BlogPreview';
import GitHubStats from './components/GitHubStats';
import Resume from './components/Resume';
import Contact from './components/Contact';
import Footer from './components/Footer';
import ChatBot from './components/ChatBot';
import FileInspectorModal from './components/FileInspectorModal';
import LiveAtsAuditModal from './components/LiveAtsAuditModal';
import CertificateModal from './components/CertificateModal';
import CommandPalette from './components/CommandPalette';
import PwaUpdatePrompt from './components/PwaUpdatePrompt';
import RecruiterView from './components/RecruiterView';
import useDocumentMeta from './hooks/useDocumentMeta';
import { trackEvent } from './services/analytics';
import API from './services/api';

const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'));
const BlogListPage = lazy(() => import('./pages/BlogListPage'));
const BlogDetailPage = lazy(() => import('./pages/BlogDetailPage'));
const AnalyticsDashboardPage = lazy(() => import('./pages/AnalyticsDashboardPage'));

export const ThemeContext = createContext({ dark: true, toggle: () => {} });
export const useTheme = () => useContext(ThemeContext);

// ── Cinematic 3-Realm Stance Background Cross-Fader ──
function TsushimaBackground() {
  const { stanceId } = useStance();
  const isWater = stanceId === 'water';
  const isMoon = stanceId === 'moon';
  const isStoneOrWind = !isWater && !isMoon;

  return (
    <div aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: -2, pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: "url('/samurai-bg.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center 30%',
          backgroundRepeat: 'no-repeat',
          opacity: isStoneOrWind ? 1 : 0,
          transition: 'opacity 0.8s ease-in-out',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: "url('/temple-shrine-bg.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center center',
          backgroundRepeat: 'no-repeat',
          opacity: isWater ? 1 : 0,
          transition: 'opacity 0.8s ease-in-out',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: "url('/moon-torii-bg.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center center',
          backgroundRepeat: 'no-repeat',
          opacity: isMoon ? 1 : 0,
          transition: 'opacity 0.8s ease-in-out',
        }}
      />
    </div>
  );
}

function HomePage() {
  const { recruiterMode } = useRecruiterMode();
  const location = useLocation();

  useDocumentMeta({
    title: '',
    description:
      'Production portfolio of SVS Sujal — Full-Stack Software Engineer specializing in React, Django, FastAPI, LLM Agents, pgvector, Computer Vision, AWS CloudWatch, and DevOps.',
    path: '/',
  });

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.slice(1);
      setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    }
  }, [location.hash]);

  if (recruiterMode) {
    return (
      <>
        <RecruiterView />
        <Contact />
      </>
    );
  }

  return (
    <main id="main-content" style={{ position: 'relative', zIndex: 10, paddingTop: 64 }}>
      <Hero />
      <About />
      <Skills />
      <Projects />
      <Experience />
      <Education />
      <BlogPreview />
      <GitHubStats />
      <Resume />
      <Contact />
    </main>
  );
}

function RouteFallback() {
  return (
    <div className="section" style={{ paddingTop: 120, minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="glass-card-sm" style={{ padding: '16px 24px', color: 'var(--sakura)', fontWeight: 700 }}>
        Loading Samurai Module...
      </div>
    </div>
  );
}

function MainApp() {
  const { stance } = useStance();
  const location = useLocation();

  useEffect(() => {
    trackEvent('page_view', { path: location.pathname || '/' });
  }, [location.pathname]);

  return (
    <>
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      {/* ── Cinematic 3-Realm Cross-Fading Backgrounds ── */}
      <TsushimaBackground />

      {/* Atmospheric Dark Gradient Overlay */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: -1,
          background:
            'radial-gradient(ellipse at center, rgba(12,4,8,0.22) 0%, rgba(8,3,6,0.68) 70%, rgba(5,2,4,0.88) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Real-time 3D WebGL Floating Leaves & Stance Physics */}
      <SakuraScene />

      {/* Stance-Aware Calligraphic Sumi-e Brush Hover Engine */}
      <GlobalBrush strokeColor={stance.primary} secondaryColor={stance.secondary} />

      {/* Scroll-Triggered Glittering Momiji Particle Trail */}
      <ScrollGlitter />

      {/* ── Left & Right Side Interactive HUDs ── */}
      <TsushimaLeftHUD />
      <TsushimaRightHUD />

      <Navbar />

      <div style={{ position: 'relative', zIndex: 10 }}>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />
            <Route path="/blog" element={<BlogListPage />} />
            <Route path="/blog/:slug" element={<BlogDetailPage />} />
            <Route path="/analytics" element={<AnalyticsDashboardPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </Suspense>
      </div>

      <Footer />
      <ChatBot />

      {/* ── Global Command Palette (Ctrl+K / Cmd+K) ── */}
      <CommandPalette />

      {/* ── PWA Install & Update Notification ── */}
      <PwaUpdatePrompt />

      {/* ── Global Fullscreen File Inspector Popup with OS Window Controls ── */}
      <FileInspectorModal />

      {/* ── Real-Time Neural ATS Compliance & Verification Modal ── */}
      <LiveAtsAuditModal />

      {/* ── Interactive Certificate Viewer & Cryptographic QR Verification Modal ── */}
      <CertificateModal />
    </>
  );
}

export default function App() {
  const [dark, setDark] = useState(() => localStorage.getItem('portfolio-theme') !== 'light');

  useEffect(() => {
    document.body.classList.toggle('dark', dark);
    localStorage.setItem('portfolio-theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    API.post('track/').catch(() => {});
  }, []);

  return (
    <BrowserRouter>
      <BackendStatusProvider>
        <RecruiterModeProvider>
          <StanceProvider>
            <FileInspectorProvider>
              <ThemeContext.Provider value={{ dark, toggle: () => setDark((d) => !d) }}>
                <MainApp />
              </ThemeContext.Provider>
            </FileInspectorProvider>
          </StanceProvider>
        </RecruiterModeProvider>
      </BackendStatusProvider>
    </BrowserRouter>
  );
}
