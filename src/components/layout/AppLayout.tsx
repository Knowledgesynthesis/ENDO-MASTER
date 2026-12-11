import { Suspense, useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { BookOpen, Brain, Calculator, GraduationCap, Home, Layers, ListChecks, Menu, Monitor, Moon, Settings, Stethoscope, Sun, X } from 'lucide-react';
import { MODULE_GROUPS, MODULES } from '../../data/modules';
import { QUESTIONS } from '../../data/questions';
import { FLASHCARDS } from '../../data/flashcards';
import { moduleMastery } from '../../lib/mastery';
import { applyTheme, useApp, type Theme } from '../../store/useApp';
import { cx } from '../ui/primitives';

const PRACTICE = [
  { to: '/cases', label: 'Clinical cases', icon: Stethoscope },
  { to: '/quiz', label: 'Question bank', icon: ListChecks },
  { to: '/flashcards', label: 'Flashcards', icon: Layers },
  { to: '/tools', label: 'Calculators', icon: Calculator },
  { to: '/references', label: 'Evidence', icon: BookOpen },
];

function useThemeSync() {
  const theme = useApp((s) => s.theme);
  useEffect(() => {
    applyTheme(theme);
    if (theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const on = () => applyTheme('system');
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [theme]);
}

/** Scroll to top on navigation, or to the #hash target once the (lazy) page has rendered it. */
function useScrollRestoration() {
  const { pathname, hash } = useLocation();
  const setLastPath = useApp((s) => s.setLastPath);
  useEffect(() => {
    if (MODULES.some((m) => m.path === pathname)) setLastPath(pathname);
  }, [pathname, setLastPath]);
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0 });
      return;
    }
    let tries = 0;
    let raf = 0;
    const id = decodeURIComponent(hash.slice(1));
    const go = () => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ block: 'start' });
      else if (tries++ < 60) raf = requestAnimationFrame(go);
    };
    go();
    return () => cancelAnimationFrame(raf);
  }, [pathname, hash]);
}

function ThemeSwitch() {
  const theme = useApp((s) => s.theme);
  const setTheme = useApp((s) => s.setTheme);
  const next: Record<Theme, Theme> = { light: 'dark', dark: 'system', system: 'light' };
  const Icon = theme === 'light' ? Sun : theme === 'dark' ? Moon : Monitor;
  return (
    <button type="button" className="btn-ghost !px-2.5" onClick={() => setTheme(next[theme])} aria-label={`Theme: ${theme}. Switch to ${next[theme]}`} title={`Theme: ${theme}`}>
      <Icon className="h-5 w-5" aria-hidden />
    </button>
  );
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const sections = useApp((s) => s.sections);
  const quiz = useApp((s) => s.quiz);
  const cards = useApp((s) => s.cards);
  const mastery = useMemo(() => Object.fromEntries(MODULES.map((m) => [m.id, moduleMastery(m.id, { sections, quiz, cards }, QUESTIONS, FLASHCARDS).overall])), [sections, quiz, cards]);
  const linkCls = ({ isActive }: { isActive: boolean }) =>
    cx(
      'group flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm transition-colors',
      isActive ? 'bg-brand-50 font-semibold text-brand-800 dark:bg-brand-950/60 dark:text-brand-200' : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70',
    );
  return (
    <nav aria-label="Main" className="space-y-6 text-sm">
      <NavLink to="/" end className={linkCls} onClick={onNavigate}>
        <Home className="h-4 w-4" aria-hidden /> Dashboard
      </NavLink>
      {MODULE_GROUPS.map((g) => (
        <div key={g}>
          <div className="mb-1.5 px-2.5 text-[0.7rem] font-semibold tracking-wider text-slate-500 uppercase">{g}</div>
          <ul className="space-y-0.5">
            {MODULES.filter((m) => m.group === g).map((m) => (
              <li key={m.id}>
                <NavLink to={m.path} className={linkCls} onClick={onNavigate}>
                  <span className="min-w-0 flex-1 truncate">{m.short}</span>
                  <span className="h-1.5 w-10 shrink-0 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800" title={`${Math.round(mastery[m.id] * 100)}% mastered`}>
                    <span className="block h-full rounded-full bg-brand-500 transition-all" style={{ width: `${Math.round(mastery[m.id] * 100)}%` }} />
                  </span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div>
        <div className="mb-1.5 px-2.5 text-[0.7rem] font-semibold tracking-wider text-slate-500 uppercase">Practise</div>
        <ul className="space-y-0.5">
          {PRACTICE.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink to={to} className={linkCls} onClick={onNavigate}>
                <Icon className="h-4 w-4" aria-hidden /> {label}
              </NavLink>
            </li>
          ))}
          <li>
            <NavLink to="/about" className={linkCls} onClick={onNavigate}>
              <Settings className="h-4 w-4" aria-hidden /> About & progress
            </NavLink>
          </li>
        </ul>
      </div>
    </nav>
  );
}

function PageFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center" role="status" aria-live="polite">
      <Brain className="h-8 w-8 animate-pulse text-brand-500" aria-hidden />
      <span className="sr-only">Loading…</span>
    </div>
  );
}

export function AppLayout() {
  useThemeSync();
  useScrollRestoration();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="min-h-dvh">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:shadow">
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur dark:border-slate-800 dark:bg-slate-950/85">
        <div className="mx-auto flex h-14 max-w-[90rem] items-center gap-3 px-4">
          <button type="button" className="btn-ghost !px-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}>
            <Menu className="h-5 w-5" aria-hidden />
          </button>
          <Link to="/" className="flex items-center gap-2 font-extrabold tracking-tight text-slate-900 dark:text-white">
            <img src="/favicon.svg" alt="" className="h-7 w-7" width={28} height={28} />
            <span>
              Endo<span className="text-brand-600 dark:text-brand-400">Master</span>
            </span>
          </Link>
          <div className="ml-auto flex items-center gap-1">
            <Link to="/quiz" className="btn-ghost hidden !px-3 sm:inline-flex">
              <GraduationCap className="h-4 w-4" aria-hidden /> Practise
            </Link>
            <ThemeSwitch />
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" className="absolute inset-0 bg-slate-950/50" onClick={() => setOpen(false)} aria-label="Close menu" />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] overflow-y-auto bg-white p-4 shadow-xl dark:bg-slate-950">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-bold">Menu</span>
              <button type="button" className="btn-ghost !px-2" onClick={() => setOpen(false)} aria-label="Close menu">
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <Sidebar onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <div className="mx-auto flex max-w-[90rem] gap-8 px-4">
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-14 max-h-[calc(100dvh-3.5rem)] overflow-y-auto py-6 pr-2">
            <Sidebar />
          </div>
        </aside>
        <main id="main" className="min-w-0 flex-1 py-8">
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
          <footer className="mt-16 border-t border-slate-200 pt-6 pb-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            For education. Verify doses and thresholds against current guidelines and your local protocols. ·{' '}
            <Link to="/references" className="underline underline-offset-2">
              Sources
            </Link>
          </footer>
        </main>
      </div>
    </div>
  );
}
