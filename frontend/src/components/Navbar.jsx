import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import StanceSelector from './StanceSelector';
import BackendStatusCircle from './BackendStatusCircle';
import { useFileInspector } from '../context/FileInspectorContext';
import { useRecruiterMode } from '../context/RecruiterModeContext';

const LINKS = [
  { id: 'about',      label: 'About',      type: 'section' },
  { id: 'skills',     label: 'Skills',     type: 'section' },
  { id: 'projects',   label: 'Projects',   type: 'section' },
  { id: 'experience', label: 'Experience', type: 'section' },
  { id: 'blog',       label: 'Blog',       type: 'route', path: '/blog' },
  { id: 'github',     label: 'GitHub',     type: 'section' },
  { id: 'contact',    label: 'Contact',    type: 'section' },
];

export default function Navbar() {
  const { openFile } = useFileInspector();
  const { recruiterMode, toggleRecruiterMode } = useRecruiterMode();
  const navigate = useNavigate();
  const location = useLocation();

  const [active,   setActive]   = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const isScrolled = window.scrollY > 20;
          setScrolled(prev => (prev !== isScrolled ? isScrolled : prev));
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (location.pathname.startsWith('/blog')) {
      setActive('blog');
      return;
    }
    if (location.pathname.startsWith('/projects')) {
      setActive('projects');
      return;
    }
    if (location.pathname !== '/') {
      setActive('');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      { rootMargin: '-20% 0px -70% 0px', threshold: 0 }
    );

    LINKS.filter(l => l.type === 'section').forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [location.pathname, recruiterMode]);

  const handleNavClick = (link) => {
    setMenuOpen(false);
    if (link.type === 'route') {
      navigate(link.path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (location.pathname !== '/') {
      navigate(`/#${link.id}`);
      setTimeout(() => {
        document.getElementById(link.id)?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      document.getElementById(link.id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogoClick = () => {
    setMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openCommandPalette = () => {
    setMenuOpen(false);
    window.dispatchEvent(new Event('open-command-palette'));
  };

  return (
    <nav aria-label="Primary Navigation" style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, height: 64,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 clamp(14px, 3vw, 28px)',
      background: scrolled || location.pathname !== '/' ? 'rgba(8,3,6,0.92)' : 'transparent',
      backdropFilter: scrolled || location.pathname !== '/' ? 'blur(20px)' : 'none',
      borderBottom: scrolled || location.pathname !== '/' ? '1px solid var(--glass-border)' : '1px solid transparent',
      transition: 'all 0.3s',
    }}>
      {/* Logo */}
      <button onClick={handleLogoClick} aria-label="SVS Home"
        style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{
          fontWeight: 900, fontSize: '1.25rem', letterSpacing: '-0.04em',
          background: 'linear-gradient(135deg, var(--sakura), var(--crimson), var(--gold))',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>SVS.</span>
      </button>

      {/* Center / Desktop Navigation Links */}
      <div style={{ display: 'flex', gap: 2, alignItems: 'center' }} className="nav-desktop">
        {LINKS.map(l => (
          <button key={l.id} onClick={() => handleNavClick(l)}
            style={{
              position: 'relative', background: 'none', border: 'none', cursor: 'pointer',
              padding: '6px 12px', borderRadius: 10, fontSize: '0.82rem', fontWeight: 600,
              color: active === l.id ? 'var(--sakura)' : 'var(--text-muted)',
              transition: 'color 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--sakura)'}
            onMouseLeave={e => e.currentTarget.style.color = active === l.id ? 'var(--sakura)' : 'var(--text-muted)'}
          >
            {l.label}
            {active === l.id && (
              <motion.span layoutId="nav-pill" style={{
                position: 'absolute', inset: 0, borderRadius: 10,
                background: 'var(--tag-bg)', border: '1px solid var(--tag-border)', zIndex: -1,
              }} transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
            )}
          </button>
        ))}
      </div>

      {/* Right: Command Palette (⌘K) + Recruiter Mode + Cloud Status + Inspect Files + Stance */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          onClick={openCommandPalette}
          className="nav-cmd-btn"
          aria-label="Open Command Palette (Ctrl+K)"
          title="Quick Command Palette (Ctrl+K / ⌘K)"
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid var(--glass-border)',
            borderRadius: 50,
            padding: '4px 10px',
            color: 'var(--text-secondary)',
            fontSize: '0.72rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            transition: 'all 0.2s',
          }}
        >
          <span>🔍</span>
          <kbd style={{ fontFamily: 'monospace', fontSize: '0.68rem', color: 'var(--sakura)' }}>⌘K</kbd>
        </button>

        <button
          onClick={() => {
            toggleRecruiterMode();
            if (location.pathname !== '/') navigate('/');
          }}
          className="nav-desktop"
          aria-pressed={recruiterMode}
          title="Toggle Recruiter-Focused Executive Mode"
          style={{
            background: recruiterMode ? 'rgba(212, 175, 55, 0.2)' : 'rgba(255, 255, 255, 0.04)',
            border: recruiterMode ? '1px solid var(--gold)' : '1px solid var(--glass-border)',
            borderRadius: 50,
            padding: '4px 10px',
            color: recruiterMode ? 'var(--gold)' : 'var(--text-secondary)',
            fontSize: '0.72rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            transition: 'all 0.2s',
          }}
        >
          <span>💼</span>
          <span>{recruiterMode ? 'Recruiter: ON' : 'Recruiter'}</span>
        </button>

        <BackendStatusCircle />

        <button
          onClick={() => openFile('cv')}
          className="nav-inspect-btn"
          style={{
            background: 'rgba(255,183,197,0.12)',
            border: '1px solid var(--glass-border)',
            borderRadius: 50,
            padding: '4px 11px',
            color: 'var(--sakura)',
            fontSize: '0.74rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            transition: 'all 0.2s',
          }}
          title="Open Fullscreen File Inspector"
        >
          <span>📁</span>
          <span className="nav-inspect-label">Inspect Files</span>
        </button>

        <StanceSelector compact={false} />
      </div>

      {/* Mobile Hamburger */}
      <button onClick={() => setMenuOpen(o => !o)} className="nav-hamburger" aria-label="Toggle Menu"
        style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text)', fontSize: '1.4rem' }}>
        {menuOpen ? '✕' : '☰'}
      </button>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            style={{ position: 'absolute', top: 64, left: 0, right: 0, background: 'rgba(8,3,6,0.97)', backdropFilter: 'blur(20px)', borderBottom: '1px solid var(--glass-border)', padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {LINKS.map(l => (
              <button key={l.id} onClick={() => handleNavClick(l)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '10px 0', textAlign: 'left', fontSize: '1rem', fontWeight: 600, color: active === l.id ? 'var(--sakura)' : 'var(--text)' }}>
                {l.label}
              </button>
            ))}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingTop: 6 }}>
              <button
                onClick={openCommandPalette}
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: 8,
                  padding: '9px 12px',
                  color: 'var(--text)',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                🔍 Command Palette (⌘K)
              </button>
              <button
                onClick={() => {
                  toggleRecruiterMode();
                  setMenuOpen(false);
                  if (location.pathname !== '/') navigate('/');
                }}
                style={{
                  background: recruiterMode ? 'rgba(212,175,55,0.18)' : 'rgba(255,255,255,0.06)',
                  border: recruiterMode ? '1px solid var(--gold)' : '1px solid var(--glass-border)',
                  borderRadius: 8,
                  padding: '9px 12px',
                  color: recruiterMode ? 'var(--gold)' : 'var(--text)',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                💼 {recruiterMode ? 'Recruiter Mode: ON' : 'Recruiter Mode'}
              </button>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  openFile('cv');
                }}
                style={{
                  background: 'rgba(255,183,197,0.12)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: 8,
                  padding: '9px 12px',
                  color: 'var(--sakura)',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                📁 Inspect Files & CV
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media(max-width:1060px){
          .nav-desktop{display:none!important;}
          .nav-hamburger{display:flex!important;}
          .nav-inspect-label{display:none!important;}
        }
        @media(max-width:520px){
          .nav-inspect-btn{display:none!important;}
        }
      `}</style>
    </nav>
  );
}
