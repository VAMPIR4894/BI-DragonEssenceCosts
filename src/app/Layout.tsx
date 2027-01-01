import { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { HOME_ICON, PAGES } from './pages';
import { MenuIcon } from '../shared/icons';
import { useSharedPreview } from '../shared/usePersistentState';

const COLORS = ['#a259f7', '#c084fc', '#7c3aed', '#d8b4fe', '#9333ea'];

function Particles() {
  const dots = useMemo(() => {
    const n = window.innerWidth < 600 ? 40 : 80;
    return Array.from({ length: n }, (_, i) => {
      const w = 2 + Math.random() * 3;
      return { key: i, style: { left: Math.random() * 100 + '%', top: Math.random() * 100 + '%', width: w + 'px', height: w + 'px', background: COLORS[i % COLORS.length], opacity: 0.1 + Math.random() * 0.35, animationDelay: Math.random() * 8 + 's', animationDuration: 6 + Math.random() * 8 + 's' } };
    });
  }, []);
  return <div id="bg-particles">{dots.map((d) => <i key={d.key} style={d.style} />)}</div>;
}

// macOS-style dock: icons grow near the cursor
function Dock() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const dock = ref.current;
    if (!dock || window.innerWidth <= 700 || !window.matchMedia('(hover: hover)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const SIZE = 44, MAG = 68, DIST = 140;
    const icons = Array.from(dock.querySelectorAll<HTMLElement>('.dock-icon'));
    const cur = icons.map(() => SIZE);
    let mouseX = Infinity, running = false, raf = 0;
    const set = (i: number, px: number) => { icons[i].style.width = px + 'px'; icons[i].style.height = px + 'px'; (icons[i].firstElementChild as HTMLElement).style.fontSize = px * 0.5 + 'px'; };
    icons.forEach((_, i) => set(i, SIZE));
    const tick = () => {
      let moving = false;
      icons.forEach((el, i) => {
        const b = el.getBoundingClientRect(), d = mouseX - (b.left + b.width / 2);
        const target = Math.abs(d) < DIST ? SIZE + (MAG - SIZE) * (1 - Math.abs(d) / DIST) : SIZE;
        cur[i] += (target - cur[i]) * 0.25;
        if (Math.abs(target - cur[i]) > 0.3) moving = true; else cur[i] = target;
        set(i, cur[i]);
      });
      if (moving) raf = requestAnimationFrame(tick); else running = false;
    };
    const kick = () => { if (!running) { running = true; raf = requestAnimationFrame(tick); } };
    const move = (e: MouseEvent) => { mouseX = e.clientX; kick(); };
    const leave = () => { mouseX = Infinity; kick(); };
    dock.addEventListener('mousemove', move); dock.addEventListener('mouseleave', leave);
    return () => { dock.removeEventListener('mousemove', move); dock.removeEventListener('mouseleave', leave); cancelAnimationFrame(raf); };
  }, []);

  // On phones the dock is a drawer: it closes on navigation, Escape or a swipe back.
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    let x = 0, y = 0;
    const start = (e: TouchEvent) => { x = e.touches[0].clientX; y = e.touches[0].clientY; };
    const end = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;
      if (dx > 0 && x < 40) setOpen(true); else if (dx < 0) setOpen(false);
    };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('touchstart', start, { passive: true });
    window.addEventListener('touchend', end, { passive: true });
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('touchstart', start); window.removeEventListener('touchend', end); window.removeEventListener('keydown', key); };
  }, []);

  return (
    <>
    <button type="button" className="dock-handle" aria-label="Open menu" aria-controls="dock" aria-expanded={open} onClick={() => setOpen(true)}>{MenuIcon}</button>
    {open && <div className="dock-backdrop" onClick={() => setOpen(false)} />}
    <nav id="dock" className={open ? 'dock open' : 'dock'} aria-label="Calculators" ref={ref} onClick={(e) => { if ((e.target as Element).closest('a')) setOpen(false); }}>
      <NavLink className="dock-icon" to="/" end aria-label="Home"><span className="ico">{HOME_ICON}</span><span className="tip">Home</span><span className="lbl" aria-hidden="true">Home</span></NavLink>
      {PAGES.map((p) => p.ported
        ? <NavLink key={p.to} className="dock-icon" to={p.to} aria-label={p.label}><span className="ico">{p.icon}</span><span className="tip">{p.label}</span><span className="lbl" aria-hidden="true">{p.short}</span></NavLink>
        : <a key={p.to} className="dock-icon" href={p.to} aria-label={p.label}><span className="ico">{p.icon}</span><span className="tip">{p.label}</span><span className="lbl" aria-hidden="true">{p.short}</span></a>)}
    </nav>
    </>
  );
}

// Light trail that follows the cursor (the existing glowcursor.js, served from /public)
function useGlowCursor() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || document.querySelector('script[src="/glowcursor.js"]')) return;
    const s = document.createElement('script');
    s.src = '/glowcursor.js';
    s.onload = () => {
      const g = (window as unknown as { GlowCursor?: (o: object) => void }).GlowCursor;
      g?.({ color: '#a259f7', secondaryColor: '#6d28d9', intensity: 1.3, trailWidth: 3, linger: 1.4, glow: 1.2, hotspot: 0.8, clickBurst: true, quality: 'low', maxDevicePixelRatio: 1, theme: 'dark' });
    };
    document.body.appendChild(s);
  }, []);
}

function SharedBanner() {
  const p = useSharedPreview();
  if (!p) return null;
  return (
    <div className="shared-banner" role="region" aria-label="Shared numbers">
      <p><b>You're viewing shared numbers.</b> Your own progress on this page is unchanged.</p>
      <button type="button" onClick={p.discard}>Back to mine</button>
      <button type="button" className="secondary" onClick={p.keep}>Replace mine with these</button>
    </div>
  );
}

export default function Layout() {
  useGlowCursor();
  return (
    <>
      <Particles />
      <SharedBanner />
      <Outlet />
      <Dock />
      <div className="credit"><div className="credit-text"><span>🧛</span><span>VAMPIR</span></div></div>
    </>
  );
}
