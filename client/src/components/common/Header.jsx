import { Bell, WifiOff, Plus } from 'lucide-react';
import { usePwa } from '../../hooks/usePwa.js';
import { APP_CONFIG } from '../../lib/constants.js';

export function Header({
  vehicle,
  activeAlertsCount = 0,
  onOpenAlerts,
  currentTab,
  setTab,
  onQuickAdd,
}) {
  const { isOnline } = usePwa();

  // Simple, clean navigation - 4 primary destinations
  const navLinks = [
    { id: 'home', label: 'Dashboard' },
    { id: 'cockpit', label: 'Cockpit' },
    { id: 'maintenance', label: 'Garage' },
    { id: 'menu', label: 'Menu' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-carbon-950/95 backdrop-blur-xl border-b border-carbon-800/80 transition-all w-full max-w-full overflow-hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4 w-full min-w-0">
        {/* Brand & Vehicle Plate */}
        <div
          onClick={() => setTab('home')}
          className="flex items-center gap-2.5 cursor-pointer group shrink-0 min-w-0"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-amber-600 via-amber-500 to-amber-400 p-0.5 shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform overflow-hidden flex items-center justify-center shrink-0">
            <svg
              viewBox="0 0 128 128"
              className="w-full h-full rounded-[10px]"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect width="128" height="128" rx="10" fill="#090a0f" />
              <polygon points="36,98 47,30 61,30 50,98" fill="#f59e0b" />
              <path
                d="M 58 30 L 86 30 C 104 30 112 42 106 58 C 100 73 88 78 70 78 L 54 78 L 57 63 L 69 63 C 80 63 87 59 90 50 C 92 42 88 44 78 44 L 56 44 Z"
                fill="#fbbf24"
              />
              <polygon points="62,84 92,84 87,94 60,94" fill="#ef4444" />
            </svg>
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-display font-black text-base sm:text-lg tracking-wider text-zinc-100 group-hover:text-amber-400 transition-colors uppercase truncate">
              {APP_CONFIG.name}
            </span>
            {vehicle?.registrationNumber && (
              <span className="hidden sm:inline-block text-[11px] font-mono uppercase bg-carbon-850 px-2 py-0.5 rounded-md text-amber-400 border border-amber-500/30 font-bold tracking-widest shadow-sm shrink-0">
                {vehicle.registrationNumber}
              </span>
            )}
          </div>
        </div>

        {/* Clean, Simple Navbar (Just 4 primary links for tablet/desktop) */}
        <nav className="hidden md:flex items-center gap-1 bg-carbon-900/60 p-1 rounded-xl border border-carbon-800 shrink-0">
          {navLinks.map((link) => {
            const isActive = currentTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => setTab(link.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  isActive
                    ? 'bg-amber-500 text-carbon-950 font-bold shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-carbon-800/50'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Right Actions: Simple & Minimal */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onQuickAdd}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-carbon-950 font-display font-bold text-xs uppercase tracking-wider shadow-sm active:scale-95 transition"
            aria-label="Add Action"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span className="hidden sm:inline">Add</span>
          </button>

          {!isOnline && (
            <span className="flex items-center gap-1 text-[11px] font-mono text-rose-400 bg-rose-500/10 px-2 py-1 rounded-lg border border-rose-500/20">
              <WifiOff className="w-3.5 h-3.5" />
            </span>
          )}

          <button
            onClick={onOpenAlerts}
            className="relative p-2 rounded-xl bg-carbon-900 border border-carbon-800 text-zinc-300 hover:text-amber-400 hover:border-carbon-700 active:scale-95 transition shadow-sm"
            aria-label="View alerts"
          >
            <Bell className="w-4 h-4" />
            {activeAlertsCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-carbon-950 font-bold text-[10px] rounded-full flex items-center justify-center animate-pulse shadow-sm">
                {activeAlertsCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
