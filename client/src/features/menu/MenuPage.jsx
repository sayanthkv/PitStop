import {
  Zap,
  Camera,
  Wrench,
  Navigation,
  MapPin,
  FileText,
  Gauge,
  Fuel,
  Bluetooth,
  Settings,
  ChevronRight,
  Sparkles,
  PhoneCall,
} from 'lucide-react';
import { APP_CONFIG } from '../../lib/constants.js';

export function MenuPage({ onNavigate }) {
  const primaryFeatures = [
    {
      id: 'cockpit',
      title: 'Cockpit HUD & Sprint',
      description: 'Handlebar mount HUD, lean angle & 0-60 sprint timer',
      icon: Zap,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/30 group-hover:border-amber-400',
      badge: 'RACE',
    },
    {
      id: 'scanner',
      title: 'AI Vision Scanner',
      description: 'Auto-detect cluster odometer & petrol pump meter',
      icon: Camera,
      color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30 group-hover:border-indigo-400',
      badge: 'AI OCR',
    },
    {
      id: 'kerala-services',
      title: 'Kerala Challans & RSA',
      description: 'MVD Parivahan fines, 24x7 breakdown helpline & tyre air',
      icon: PhoneCall,
      color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30 group-hover:border-cyan-400',
      badge: 'KL-13',
    },
    {
      id: 'maintenance',
      title: 'TVS OEM Health Index',
      description: 'Factory service schedule, component health & DIY guides',
      icon: Wrench,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30 group-hover:border-emerald-400',
      badge: 'OEM',
    },
  ];

  const standardModules = [
    {
      id: 'odometer',
      title: 'Odometer Tracker & Timeline',
      description: 'Readings history, audit trail & km/day trends',
      icon: Gauge,
      color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
    },
    {
      id: 'fuel',
      title: 'Fuel Log & Mileage Tracker',
      description: 'Full-to-full mileage, rate history & range countdown',
      icon: Fuel,
      color: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    },
    {
      id: 'rides',
      title: 'Ride Tracker & Live GPS',
      description: 'High-accuracy tracking, route maps & telemetry',
      icon: Navigation,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    },
    {
      id: 'parking',
      title: 'Parking Finder & Compass',
      description: 'GPS spot saver, live distance & navigation',
      icon: MapPin,
      color: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    },
    {
      id: 'documents',
      title: 'Vehicle Documents & Expiry',
      description: 'Insurance, PUC, RC, driving license countdowns',
      icon: FileText,
      color: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    },
    {
      id: 'bluetooth',
      title: 'Bluetooth Lab (Experimental)',
      description: 'Read-only BLE GATT exploration & decoders',
      icon: Bluetooth,
      color: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    },
    {
      id: 'settings',
      title: 'Settings, Backup & Reports',
      description: 'Vehicle parameters, PDF/CSV reports, JSON export',
      icon: Settings,
      color: 'text-zinc-300 bg-carbon-800 border-carbon-700',
    },
  ];

  return (
    <div className="space-y-6 pb-28 lg:pb-12 pt-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-carbon-900 via-carbon-900 to-carbon-950 border border-carbon-800 rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-400 mb-1.5">
            <Sparkles className="w-4 h-4" />
            <span className="text-xs font-mono font-bold tracking-widest uppercase">
              PitStop Command Hub
            </span>
          </div>
          <h2 className="font-display font-black text-2xl sm:text-3xl text-zinc-100 uppercase tracking-tight">
            All Features & Telemetry Modules
          </h2>
          <p className="text-xs text-zinc-400 font-sans mt-1">
            {APP_CONFIG.name} — Handcrafted web app & companion for TVS NTORQ 125
          </p>
        </div>
      </div>

      {/* Primary Highlights Section in 4-column responsive grid */}
      <div className="space-y-3">
        <span className="text-xs font-mono text-zinc-500 tracking-wider uppercase font-bold px-1 block">
          ★ Advanced Features & Kerala Hub
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {primaryFeatures.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className="p-5 rounded-2xl bg-gradient-to-br from-carbon-900 to-carbon-950 border border-carbon-800 hover:border-amber-500/50 flex flex-col justify-between text-left active:scale-[0.98] transition group shadow-xl"
              >
                <div className="flex items-center justify-between mb-4 w-full">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center border shadow-md ${item.color}`}
                  >
                    <Icon className="w-6 h-6 stroke-[2.2]" />
                  </div>
                  {item.badge && (
                    <span className="px-2 py-0.5 text-[10px] font-mono font-black rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                      {item.badge}
                    </span>
                  )}
                </div>
                <div>
                  <h4 className="font-display font-bold text-base text-zinc-100 group-hover:text-amber-400 transition truncate">
                    {item.title}
                  </h4>
                  <p className="text-xs text-zinc-400 font-sans line-clamp-2 mt-1">
                    {item.description}
                  </p>
                </div>
                <div className="flex items-center justify-end w-full mt-4 pt-3 border-t border-carbon-800/80">
                  <span className="text-xs font-mono text-amber-400 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Open <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Standard Companion Modules in responsive grid */}
      <div className="space-y-3 pt-2">
        <span className="text-xs font-mono text-zinc-500 tracking-wider uppercase font-bold px-1 block">
          Telemetry & Garage Modules
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {standardModules.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className="p-5 rounded-2xl bg-carbon-900 border border-carbon-800 hover:border-carbon-700 flex flex-col justify-between text-left active:scale-[0.98] transition group shadow-md"
              >
                <div className="flex items-center gap-3.5 mb-3">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${item.color}`}
                  >
                    <Icon className="w-5 h-5 stroke-[2]" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-display font-bold text-sm text-zinc-100 group-hover:text-amber-400 transition truncate">
                      {item.title}
                    </h4>
                    <span className="text-[10px] font-mono text-zinc-500 uppercase">
                      Module
                    </span>
                  </div>
                </div>
                <p className="text-xs text-zinc-400 font-sans line-clamp-2">
                  {item.description}
                </p>
                <div className="flex items-center justify-end w-full mt-3 pt-2 border-t border-carbon-800/60">
                  <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-zinc-300 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col items-center justify-center pt-8 pb-4 gap-2">
        <div className="w-8 h-8 rounded-lg bg-carbon-900 border border-amber-500/40 p-1 flex items-center justify-center shadow-lg shadow-amber-500/10">
          <svg viewBox="0 0 128 128" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <polygon points="36,98 47,30 61,30 50,98" fill="#f59e0b" />
            <path d="M 58 30 L 86 30 C 104 30 112 42 106 58 C 100 73 88 78 70 78 L 54 78 L 57 63 L 69 63 C 80 63 87 59 90 50 C 92 42 88 44 78 44 L 56 44 Z" fill="#fbbf24" />
            <polygon points="62,84 92,84 87,94 60,94" fill="#ef4444" />
          </svg>
        </div>
        <div className="text-center text-xs font-mono text-zinc-600">
          {APP_CONFIG.name} v{APP_CONFIG.version} · Handcrafted for TVS NTORQ 125
        </div>
      </div>
    </div>
  );
}
