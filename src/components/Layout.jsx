import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Compass,
  Flame,
  Home,
  Info,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldPlus,
  Shuffle,
  Bookmark,
  Clock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const NAV = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/explore?sort=mostViewed', label: 'Trending Memes', icon: Flame },
  { to: '/categories', label: 'Categories', icon: Layers },
  { to: '/collections', label: 'Collections', icon: Bookmark },
  { to: '/explore?sort=newest', label: 'Recently Added', icon: Clock },
  { to: '/random', label: 'Random Meme', icon: Shuffle },
  { to: '/about', label: 'About the Archive', icon: Info },
];

function isActive(to, pathname, search) {
  const [path, query] = to.split('?');
  if (path === '/') return pathname === '/';
  if (pathname !== path) return false;
  if (!query) return true;
  const sort = new URLSearchParams(query).get('sort');
  if (!sort) return true;
  return new URLSearchParams(search).get('sort') === sort;
}

export default function Layout() {
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem('ul_sidebar') === 'compact'
  );
  const { token } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    localStorage.setItem('ul_sidebar', collapsed ? 'compact' : 'wide');
  }, [collapsed]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  return (
    <div className="min-h-screen">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-lime focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink"
      >
        Skip to content
      </a>

      <aside
        className={`fixed left-0 top-0 z-40 hidden h-screen flex-col border-r border-line bg-ink/95 backdrop-blur-xl transition-all duration-300 lg:flex ${
          collapsed ? 'w-[88px]' : 'w-[264px]'
        }`}
      >
        <div className={`flex h-16 items-center ${collapsed ? 'justify-center px-3' : 'px-5'}`}>
          <Link to="/" className="flex items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-lime text-sm font-black text-ink">
              UL
            </span>
            {!collapsed && (
              <span className="leading-tight">
                <span className="block font-display text-[15px] font-bold tracking-tight">Urban Legends</span>
                <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-muted">PH Archive</span>
              </span>
            )}
          </Link>
        </div>

        <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3">
          {NAV.map(({ to, label, icon: Icon, end }) => {
            const active = isActive(to, location.pathname, location.search);
            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                title={label}
                className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                  collapsed ? 'justify-center' : ''
                } ${active ? 'bg-lime/10 text-lime' : 'text-muted hover:bg-white/5 hover:text-bone'}`}
              >
                <Icon size={18} className="shrink-0" strokeWidth={active ? 2.4 : 2} />
                {!collapsed && <span className="truncate">{label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-line p-3">
          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-muted transition-colors hover:bg-white/5 hover:text-bone"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            {!collapsed && <span>{collapsed ? 'Expand' : 'Collapse'}</span>}
          </button>
          <button
            type="button"
            onClick={() => navigate(token ? '/admin' : '/admin/login')}
            className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-muted transition-colors hover:bg-white/5 hover:text-bone"
          >
            <ShieldPlus size={16} />
            {!collapsed && <span>{token ? 'Archive Admin' : 'Admin Login'}</span>}
          </button>
        </div>
      </aside>

      <div className={`transition-[padding] duration-300 ${collapsed ? 'lg:pl-[88px]' : 'lg:pl-[264px]'}`}>
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-ink/85 px-4 backdrop-blur-xl sm:px-6 lg:hidden">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-lime text-xs font-black text-ink">UL</span>
            <span className="font-display text-sm font-bold tracking-tight">Urban Legends PH</span>
          </Link>
          <button
            type="button"
            onClick={() => navigate(token ? '/admin' : '/admin/login')}
            className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted hover:text-lime"
            aria-label="Archive admin"
          >
            <ShieldPlus size={17} />
          </button>
        </header>

        <main id="main-content" className="pb-24 lg:pb-12">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      <nav className="fixed bottom-0 left-0 z-40 flex w-full justify-around border-t border-line bg-ink/95 px-2 py-2 backdrop-blur-xl lg:hidden">
        {[
          { to: '/', label: 'Home', icon: Home, end: true },
          { to: '/explore', label: 'Explore', icon: Compass },
          { to: '/collections', label: 'Collections', icon: Bookmark },
          { to: '/random', label: 'Random', icon: Shuffle },
          { to: token ? '/admin' : '/admin/login', label: 'Admin', icon: ShieldPlus },
        ].map(({ to, label, icon: Icon, end }) => {
          const active = isActive(to, location.pathname, location.search);
          return (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={`flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[10px] font-medium ${
                active ? 'text-lime' : 'text-muted'
              }`}
            >
              <Icon size={19} strokeWidth={active ? 2.4 : 2} />
              {label}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}