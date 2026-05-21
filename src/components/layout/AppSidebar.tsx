import { LayoutDashboard, Search, Share2, SendHorizonal, Settings, BarChart2, CalendarDays, Building2, LogOut } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import { useAuthContext } from '@/context/AuthContext';
import { useCurrentUser } from '@/hooks/useCurrentUser';

const navItems = [
  { title: 'Dashboard',   url: '/',            icon: LayoutDashboard },
  { title: 'Entreprises', url: '/companies',   icon: Building2       },
  { title: 'Prospection', url: '/prospecting', icon: Search          },
  { title: 'Réseau',      url: '/network',     icon: Share2          },
  { title: 'Outreach',    url: '/outreach',    icon: SendHorizonal   },
  { title: 'Analytiques', url: '/analytics',   icon: BarChart2       },
  { title: 'Calendrier',  url: '/calendar',    icon: CalendarDays    },
  { title: 'Paramètres',  url: '/settings',    icon: Settings        },
];

export function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { email, logout } = useAuthContext();
  const currentUser = useCurrentUser();
  const displayName = `${currentUser.firstName} ${currentUser.lastName}`;
  const initials = currentUser.initials || (email ? email.slice(0, 2).toUpperCase() : '?');

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <>
      <style>{`
        .nav-item { transition: background 0.12s, color 0.12s; }
        .nav-item:hover:not(.nav-active) { background: var(--bg3) !important; color: var(--tx) !important; }
      `}</style>

      <aside
        className="w-[220px] shrink-0 flex flex-col h-screen sticky top-0"
        style={{ background: 'var(--bg2)', borderRight: '1px solid var(--brd)' }}
      >
        {/* Logo */}
        <div className="px-4 py-5 flex items-center gap-3" style={{ borderBottom: '1px solid var(--brd)' }}>
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: 'var(--brand)' }}
          >
            <span className="text-white text-[13px] font-bold leading-none select-none">R</span>
          </div>
          <div>
            <p className="text-[13px] font-semibold leading-tight" style={{ color: 'var(--tx)', letterSpacing: '-0.2px' }}>Responsage</p>
            <p className="text-[11px] font-mono leading-tight" style={{ color: 'var(--tx3)' }}>Prospector</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-3 overflow-y-auto">
          <p className="px-2 mb-2 text-[10px] font-mono uppercase tracking-[0.8px]" style={{ color: 'var(--tx3)' }}>
            Navigation
          </p>
          <div className="flex flex-col gap-0.5">
            {navItems.map((item) => {
              const isActive = item.url === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.url);
              return (
                <NavLink
                  key={item.title}
                  to={item.url}
                  end={item.url === '/'}
                  className={`nav-item${isActive ? ' nav-active' : ''} flex items-center gap-2.5 px-[10px] py-2 rounded-lg text-[13px]`}
                  style={isActive ? {
                    background: 'color-mix(in srgb, var(--brand) 12%, transparent)',
                    color: 'var(--brand)',
                    fontWeight: 500,
                  } : {
                    color: 'var(--tx2)',
                    fontWeight: 400,
                  }}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span>{item.title}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* Footer */}
        <div className="px-4 py-4" style={{ borderTop: '1px solid var(--brd)' }}>
          <div className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0"
              style={{ background: 'color-mix(in srgb, var(--brand) 12%, transparent)', color: 'var(--brand)' }}
            >
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-medium truncate" style={{ color: 'var(--tx)' }}>
                {displayName}
              </p>
              <p className="text-[10px] font-mono truncate" style={{ color: 'var(--tx3)' }}>{email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="shrink-0 p-1 rounded-[6px] transition-all"
              style={{ color: 'var(--tx3)' }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'color-mix(in srgb, var(--c-red) 10%, transparent)';
                e.currentTarget.style.color = 'var(--c-red)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = 'var(--tx3)';
              }}
              title="Se déconnecter"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
