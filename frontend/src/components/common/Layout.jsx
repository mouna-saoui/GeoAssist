import { useContext, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/authContext';

export default function Layout({ breadcrumb, children }) {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!user) return null;

  const isTech = user.role === 'technicien';

  const navItems = isTech
    ? [
        { to: '/tech/dashboard', icon: 'dashboard', label: 'Tableau de bord' },
        { to: '/tech/nearby', icon: 'travel_explore', label: 'À proximité' },
        { to: '/tech/missions', icon: 'engineering', label: 'Mes missions' },
      ]
    : [
        { to: '/client/dashboard', icon: 'dashboard', label: 'Tableau de bord' },
        { to: '/client/sites', icon: 'domain', label: 'Mes sites' },
        { to: '/client/report', icon: 'add_alert', label: 'Signaler une panne' },
        { to: '/client/interventions', icon: 'assignment', label: 'Mes interventions' },
      ];

  const initials = user.name
    ? user.name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'GA';

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen flex bg-background text-on-surface">
      {/* Backdrop mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-primary/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-[260px] shrink-0 min-h-screen bg-primary text-on-primary flex flex-col justify-between transform transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col gap-6 p-5">
          <div className="flex items-center justify-between">
            <Link
              to={isTech ? '/tech/dashboard' : '/client/dashboard'}
              className="flex items-center gap-3"
              onClick={() => setSidebarOpen(false)}
            >
              <div className="w-9 h-9 rounded bg-accent flex items-center justify-center text-on-primary shrink-0">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  location_on
                </span>
              </div>
              <div>
                <span className="font-headline text-title-lg text-on-primary block leading-tight">
                  GeoAssist
                </span>
                <span className="font-label text-label-sm text-primary-container">
                  {isTech ? 'Espace Technicien' : 'Espace Client'}
                </span>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden w-8 h-8 rounded flex items-center justify-center text-primary-container hover:bg-on-primary/10"
              aria-label="Fermer le menu"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          <nav aria-label="Navigation principale" className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded font-label text-label-lg transition-colors ${
                    isActive
                      ? 'bg-secondary text-on-secondary'
                      : 'text-primary-container hover:bg-on-primary/10 hover:text-on-primary'
                  }`
                }
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Profil & Déconnexion */}
        <div className="p-4 border-t border-on-primary/15 flex flex-col gap-3">
          <div className="flex items-center gap-3 px-2">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center font-title text-title-sm shrink-0 ${
                isTech ? 'bg-accent-dark text-on-primary' : 'bg-secondary text-on-secondary'
              }`}
            >
              {initials}
            </div>
            <div className="min-w-0">
              <p className="font-title text-title-sm text-on-primary truncate">{user.name}</p>
              <p className="font-body text-body-sm text-primary-container truncate">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2.5 px-3 py-2 rounded text-primary-container hover:bg-on-primary/10 hover:text-on-primary font-label text-label-md transition-colors w-full text-left"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              logout
            </span>
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Colonne principale */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-surface border-b border-outline-variant px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-9 h-9 rounded border border-outline-variant flex items-center justify-center text-on-surface hover:bg-surface-container"
              aria-label="Ouvrir le menu"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>
            <nav
              aria-label="Fil d'Ariane"
              className="flex items-center gap-1.5 font-body text-body-sm text-on-surface-variant min-w-0 truncate"
            >
              <span>{isTech ? 'Technicien' : 'Client'}</span>
              {breadcrumb && (
                <>
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    chevron_right
                  </span>
                  <span className="text-on-surface font-medium truncate">{breadcrumb}</span>
                </>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {isTech && (
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label text-label-md ${
                  user.availability
                    ? 'bg-accent-container text-on-accent-container'
                    : 'bg-surface-container text-on-surface-variant'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    user.availability ? 'bg-accent' : 'bg-outline'
                  }`}
                />
                <span>{user.availability ? 'Disponible' : 'Indisponible'}</span>
              </span>
            )}
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-outline-variant">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-label text-label-md ${
                  isTech ? 'bg-accent-dark text-on-primary' : 'bg-primary text-on-primary'
                }`}
              >
                {initials}
              </div>
              <span className="font-label text-label-md text-on-surface">{user.name}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
