import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Navigation,
  MapPin,
  Fuel,
  Wrench,
  FileText,
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  Zap,
  Camera,
  Disc,
  PhoneCall,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { api } from '../../lib/api.js';
import { ClusterGauge } from '../../components/common/ClusterGauge.jsx';
import { StatCard } from '../../components/common/StatCard.jsx';
import { formatKm, formatMileage } from '../../lib/formatters.js';

export function DashboardPage({ vehicle, onNavigate }) {
  // Queries for real-time dashboard data
  const { data: odoStats } = useQuery({
    queryKey: ['odometerStats'],
    queryFn: async () => (await api.get('/odometer/stats')).stats,
    staleTime: 30000,
  });

  const { data: fuelEst } = useQuery({
    queryKey: ['fuelEstimate'],
    queryFn: async () => (await api.get('/fuel/estimate')).estimate,
    staleTime: 30000,
  });

  const { data: serviceDue } = useQuery({
    queryKey: ['serviceDue'],
    queryFn: async () => (await api.get('/service/due')).serviceDue,
    staleTime: 60000,
  });

  const { data: documents } = useQuery({
    queryKey: ['documents'],
    queryFn: async () => (await api.get('/documents')).documents,
    staleTime: 60000,
  });

  const { data: latestParking } = useQuery({
    queryKey: ['latestParking'],
    queryFn: async () => (await api.get('/parking/latest')).spot,
    staleTime: 30000,
  });

  const { data: alertsData } = useQuery({
    queryKey: ['activeAlerts'],
    queryFn: async () => (await api.get('/alerts')).alerts,
    staleTime: 30000,
  });

  const currentOdo = vehicle?.currentOdometer || 0;
  const fuelPercentage = fuelEst?.fuelPercentage ?? 65;
  const fuelLitres = fuelEst?.estimatedLitres ?? 3.8;
  const rangeKm = fuelEst?.rangeKm ?? 145;
  const overallMileage = fuelEst?.averageMileage ?? 38;
  const last5Mileage = fuelEst?.last5Mileage ?? 38;
  const petrolRate = fuelEst?.petrolRate ?? 102;
  const costPerKm = Math.round((petrolRate / overallMileage) * 100) / 100;

  // Nearest document expiry
  const nearestDoc = documents && documents.length > 0 ? documents[0] : null;

  // 14-Day Tyre Pressure Nudge Calculation
  const lastTyreCheck =
    typeof window !== 'undefined'
      ? localStorage.getItem('pitstop_last_tyre_check') || new Date().toISOString()
      : new Date().toISOString();
  const daysSinceTyre = Math.max(
    0,
    Math.floor((Date.now() - new Date(lastTyreCheck).getTime()) / (1000 * 60 * 60 * 24))
  );
  const isTyreDue = daysSinceTyre >= 14;

  const quickActions = [
    {
      id: 'cockpit',
      label: 'Cockpit HUD',
      sub: '0-60 Sprint & Lean',
      icon: Zap,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/30 hover:border-amber-400',
    },
    {
      id: 'scanner',
      label: 'AI Vision Scan',
      sub: 'Odo & Petrol Bunk',
      icon: Camera,
      color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30 hover:border-indigo-400',
    },
    {
      id: 'rides/live',
      label: 'Start GPS Ride',
      sub: 'Live Route Tracking',
      icon: Navigation,
      color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30 hover:border-cyan-400',
    },
    {
      id: 'fuel',
      label: 'Log Fuel',
      sub: 'Mileage & Petrol Rate',
      icon: Fuel,
      color: 'text-rose-400 bg-rose-500/10 border-rose-500/30 hover:border-rose-400',
    },
    {
      id: 'kerala-services',
      label: 'Kerala & RSA',
      sub: 'Challans & 24x7 Help',
      icon: PhoneCall,
      color: 'text-purple-400 bg-purple-500/10 border-purple-500/30 hover:border-purple-400',
    },
    {
      id: 'maintenance',
      label: 'OEM Health',
      sub: 'TRU4 Specs & Guides',
      icon: Wrench,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30 hover:border-emerald-400',
    },
  ];

  return (
    <div className="space-y-6 pb-28 lg:pb-12 pt-4 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full overflow-x-hidden">
      {/* Active Alerts & Nudges Bar */}
      <div className="space-y-3 w-full">
        {alertsData && alertsData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-carbon-900 border border-amber-500/40 rounded-2xl p-3 sm:p-4 flex items-center justify-between gap-2.5 sm:gap-4 shadow-lg min-w-0 w-full"
          >
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
              <span className="p-2 rounded-xl bg-amber-500/15 text-amber-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display font-bold text-xs sm:text-sm text-zinc-100 truncate">
                  {alertsData[0].title}
                </p>
                <p className="text-[11px] sm:text-xs text-zinc-400 font-sans truncate">
                  {alertsData[0].message}
                </p>
              </div>
            </div>
            <button
              onClick={() => onNavigate(alertsData[0].link ? alertsData[0].link.replace('/', '') : 'menu')}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-xs font-mono font-bold text-amber-400 border border-amber-500/30 flex items-center gap-1 shrink-0 transition active:scale-95"
            >
              Fix <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}

        {/* 14-Day Tyre Pressure Nudge Banner */}
        {isTyreDue && (
          <div
            onClick={() => onNavigate('kerala-services')}
            className="bg-gradient-to-r from-rose-950/40 via-carbon-900 to-carbon-900 border border-rose-500/40 rounded-2xl p-3 sm:p-4 flex items-center justify-between gap-2.5 sm:gap-4 shadow-xl cursor-pointer hover:border-rose-400 transition group min-w-0 w-full"
          >
            <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center shrink-0">
                <Disc className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-xs sm:text-sm text-rose-200 group-hover:text-amber-400 transition truncate">
                    Tyre Pressure Inspection Due ({daysSinceTyre}d)
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-bold uppercase border border-rose-500/30 shrink-0">
                    AIR
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-zinc-400 font-sans mt-0.5 truncate">
                  TVS NTORQ OEM: Front 24 PSI · Rear 28 PSI (32 PSI pillion)
                </p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-amber-400 flex items-center gap-1 shrink-0">
              <span className="hidden sm:inline">Check</span> <ChevronRight className="w-4 h-4" />
            </span>
          </div>
        )}
      </div>

      {/* TOP COMMAND HERO SECTION: Full-Width Multi-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Odometer Telemetry Cockpit (Spans 2 columns on Desktop) */}
        <div className="lg:col-span-2 bg-gradient-to-br from-carbon-900 via-carbon-900 to-carbon-950 border border-carbon-800 rounded-3xl p-5 sm:p-8 relative overflow-hidden shadow-2xl flex flex-col justify-between min-w-0">
          <div className="absolute inset-0 bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:20px_20px] opacity-25 pointer-events-none" />
          <div className="absolute top-0 right-0 -mr-12 -mt-12 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Top telemetry status bar */}
          <div className="flex items-center justify-between mb-4 sm:mb-6 relative z-10 gap-2 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="text-[10px] sm:text-xs font-mono uppercase tracking-wider text-zinc-400 font-bold truncate">
                TVS NTORQ COCKPIT
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-mono text-zinc-400 hidden sm:inline">
                {vehicle?.nickname || 'Race Edition'}
              </span>
              <span className="text-xs font-mono text-amber-400 bg-carbon-950 border border-amber-500/30 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg font-black tracking-widest shadow-inner">
                {vehicle?.registrationNumber || 'KL13AT4263'}
              </span>
            </div>
          </div>

          {/* Grand Odometer Number Display */}
          <div className="my-4 sm:my-6 text-center relative z-10 max-w-full overflow-hidden">
            <span className="text-[11px] sm:text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-1.5 sm:mb-2 font-medium">
              Total Distance Traveled
            </span>
            <div className="flex items-baseline justify-center gap-2 max-w-full overflow-hidden">
              <span className="font-mono font-black text-5xl sm:text-7xl lg:text-8xl text-zinc-100 tracking-tight drop-shadow-[0_0_40px_rgba(245,158,11,0.15)] truncate">
                {Number(currentOdo || 0).toLocaleString('en-IN')}
              </span>
              <span className="font-display font-black text-xl sm:text-3xl text-amber-500 shrink-0">
                KM
              </span>
            </div>

            {/* Weekly & Monthly Stat Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 mt-5 sm:mt-6">
              <div className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl bg-carbon-950/80 border border-carbon-800 text-xs font-mono">
                <span className="text-zinc-500 block text-[9px] sm:text-[10px] uppercase">This Week</span>
                <strong className="text-emerald-400 text-xs sm:text-sm">+{odoStats?.weekKm ?? 0} km</strong>
              </div>
              <div className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl bg-carbon-950/80 border border-carbon-800 text-xs font-mono">
                <span className="text-zinc-500 block text-[9px] sm:text-[10px] uppercase">This Month</span>
                <strong className="text-amber-400 text-xs sm:text-sm">+{odoStats?.monthKm ?? 0} km</strong>
              </div>
              <div className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl bg-carbon-950/80 border border-carbon-800 text-xs font-mono">
                <span className="text-zinc-500 block text-[9px] sm:text-[10px] uppercase">Daily Avg</span>
                <strong className="text-cyan-400 text-xs sm:text-sm">~{odoStats?.avgDailyKm ?? 18} km/d</strong>
              </div>
            </div>
          </div>

          {/* Bottom Card Footer */}
          <div className="flex flex-wrap items-center justify-between text-xs font-mono text-zinc-500 pt-3 sm:pt-4 border-t border-carbon-800/80 gap-2 relative z-10">
            <span className="flex items-center gap-1.5 truncate">
              <Calendar className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              Purchase: {vehicle?.purchaseDate ? new Date(vehicle.purchaseDate).toLocaleDateString() : 'Active'}
            </span>
            <button
              onClick={() => onNavigate('odometer')}
              className="text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 transition shrink-0"
            >
              Timeline History <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Live Fuel & Range Telemetry Hub (1 column on Desktop) */}
        <div className="bg-gradient-to-br from-carbon-900 via-carbon-900 to-carbon-950 border border-carbon-800 rounded-3xl p-5 sm:p-8 relative overflow-hidden shadow-2xl flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between mb-4 gap-2">
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 font-bold flex items-center gap-1.5 truncate">
              <Fuel className="w-4 h-4 text-amber-500 shrink-0" />
              Fuel Telemetry
            </span>
            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase shrink-0 ${
                fuelPercentage <= 20
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse'
                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              }`}
            >
              {fuelPercentage <= 20 ? 'Reserve Alert' : 'Fuel Adequate'}
            </span>
          </div>

          {/* Central Circular Gauge */}
          <div className="my-auto py-4 flex flex-col items-center justify-center text-center">
            <ClusterGauge
              value={fuelPercentage}
              size={135}
              strokeWidth={10}
              title="EST. LEVEL"
              unit="%"
              color={fuelPercentage <= 20 ? '#ef4444' : '#f59e0b'}
              isWarning={fuelPercentage <= 20}
            />

            <div className="mt-4 space-y-1">
              <div className="font-mono text-2xl font-black text-zinc-100">
                ~{fuelLitres} <span className="text-sm font-normal text-zinc-400">Litres Left</span>
              </div>
              <p className="text-sm font-mono text-amber-400 font-bold">
                ~{rangeKm} km <span className="text-xs text-zinc-400 font-sans font-normal">estimated range</span>
              </p>
              <span className="text-[11px] font-mono text-zinc-500 block pt-1">
                Tank: {vehicle?.tankCapacity || 5.8}L · Reserve: {vehicle?.reserveLevel || 1.0}L
              </span>
            </div>
          </div>

          <button
            onClick={() => onNavigate('fuel')}
            className="w-full mt-4 py-2.5 rounded-xl bg-carbon-800 hover:bg-carbon-700 border border-carbon-700 text-xs font-mono font-bold text-zinc-200 hover:text-white flex items-center justify-center gap-1.5 transition"
          >
            Detailed Fuel Log & Mileage <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* QUICK COMMAND CENTER RIBBON (Expanded into a 6-action responsive grid) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-display font-black text-sm text-zinc-100 uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            Quick Command Center
          </h3>
          <span className="text-xs font-mono text-zinc-500">Select Module</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.id}
                onClick={() => onNavigate(act.id)}
                className={`p-4 rounded-2xl border transition-all text-left flex flex-col justify-between group shadow-lg active:scale-95 ${act.color}`}
              >
                <div className="w-10 h-10 rounded-xl bg-carbon-950/80 border border-carbon-800 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Icon className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div>
                  <span className="font-display font-bold text-sm text-zinc-100 block group-hover:text-amber-400 transition truncate">
                    {act.label}
                  </span>
                  <span className="text-[11px] text-zinc-400 font-sans block truncate mt-0.5">
                    {act.sub}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* MID SECTION: Kerala MVD & TVS OEM Health Side-by-Side Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {/* Kerala Parivahan Challans & TVS RSA Card */}
        <div
          onClick={() => onNavigate('kerala-services')}
          className="bg-gradient-to-br from-carbon-900 to-carbon-950 border border-carbon-800 hover:border-cyan-500/50 rounded-3xl p-4 sm:p-6 flex items-center justify-between cursor-pointer active:scale-[0.99] transition shadow-xl group min-w-0"
        >
          <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <PhoneCall className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-display font-black text-sm sm:text-base text-zinc-100 group-hover:text-cyan-400 transition truncate">
                  Kerala Challans, RSA & Tyres
                </span>
                <span className="text-[9px] sm:text-[10px] font-mono font-black px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shrink-0">
                  KL-13
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-sans mt-0.5 line-clamp-2">
                MoRTH camera fine lookup, 24x7 TVS roadside helpline & 14-day tyre air nudge.
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-zinc-500 group-hover:text-cyan-400 transition-transform group-hover:translate-x-1 shrink-0 ml-2" />
        </div>

        {/* OEM Maintenance Health Banner */}
        <div
          onClick={() => onNavigate('maintenance')}
          className="bg-gradient-to-br from-carbon-900 to-carbon-950 border border-carbon-800 hover:border-emerald-500/50 rounded-3xl p-4 sm:p-6 flex items-center justify-between cursor-pointer active:scale-[0.99] transition shadow-xl group min-w-0"
        >
          <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Wrench className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-display font-black text-sm sm:text-base text-zinc-100 group-hover:text-amber-400 transition truncate">
                  TVS NTORQ OEM Health
                </span>
                <span className="text-[9px] sm:text-[10px] font-mono font-black px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shrink-0">
                  94% OK
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-sans mt-0.5 line-clamp-2">
                TRU4 Synthetic 10W-30 specs, CVT belt wear & step-by-step DIY guides.
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-zinc-500 group-hover:text-amber-400 transition-transform group-hover:translate-x-1 shrink-0 ml-2" />
        </div>
      </div>

      {/* TELEMETRY & ANALYTICS 4-COLUMN RESPONSIVE GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Avg Mileage"
          value={overallMileage}
          unit="km/l"
          icon={TrendingUp}
          subtext={`Last 5 fills: ${formatMileage(last5Mileage)}`}
          onClick={() => onNavigate('fuel')}
        />

        <StatCard
          label="Cost / KM"
          value={`₹${costPerKm}`}
          unit=""
          icon={Zap}
          subtext={`Petrol rate: ₹${petrolRate}/L`}
          onClick={() => onNavigate('fuel')}
        />

        <StatCard
          label="Next Service"
          value={serviceDue ? `${serviceDue.kmRemaining} km` : '3,000 km'}
          unit=""
          icon={Wrench}
          subtext={serviceDue?.daysRemainingDate !== null ? `~${serviceDue?.daysRemainingDate} days left` : 'On schedule'}
          alertState={serviceDue?.status === 'overdue' ? 'critical' : serviceDue?.status === 'warning' ? 'warning' : null}
          onClick={() => onNavigate('maintenance')}
        />

        <StatCard
          label="Document Expiry"
          value={nearestDoc ? `${nearestDoc.daysRemaining}d` : '--'}
          unit=""
          icon={FileText}
          subtext={nearestDoc ? `${nearestDoc.title}` : 'All up to date'}
          alertState={nearestDoc?.isUrgent ? (nearestDoc.expiryStatus === 'expired' ? 'critical' : 'warning') : null}
          onClick={() => onNavigate('documents')}
        />
      </div>

      {/* LAST PARKED LOCATION & VEHICLE DETAILS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {latestParking && (
          <div
            onClick={() => onNavigate('parking')}
            className="bg-carbon-900 border border-carbon-800 rounded-3xl p-4 sm:p-5 flex items-center justify-between cursor-pointer hover:border-carbon-700 active:scale-[0.99] transition shadow-lg min-w-0"
          >
            <div className="flex items-center gap-3 sm:gap-3.5 min-w-0 flex-1">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-mono uppercase text-zinc-500 font-bold tracking-wider truncate">
                  Last Parked Location
                </p>
                <p className="font-display font-bold text-sm text-zinc-100 truncate mt-0.5">
                  {latestParking.note || 'Saved Parking Spot'}
                </p>
                <span className="text-xs text-zinc-400 font-sans truncate block">
                  {new Date(latestParking.parkedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  {' · '}
                  {latestParking.isPickedUp ? 'Picked up' : 'Parked'}
                </span>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-cyan-400 flex items-center gap-1 shrink-0 ml-2">
              <span className="hidden sm:inline">Find Scooter</span> <ChevronRight className="w-4 h-4" />
            </span>
          </div>
        )}

        <div className="bg-carbon-900 border border-carbon-800 rounded-3xl p-4 sm:p-5 flex items-center justify-between min-w-0">
          <div className="flex items-center gap-3 sm:gap-3.5 min-w-0 flex-1">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 font-display font-black text-base sm:text-lg">
              125
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-mono uppercase text-zinc-500 font-bold tracking-wider truncate">
                Vehicle Specifications
              </p>
              <h4 className="font-display font-bold text-sm text-zinc-100 mt-0.5 truncate">
                TVS NTORQ 125 3V CVTi Engine
              </h4>
              <p className="text-xs text-zinc-400 font-sans truncate">
                Max Power: 9.38 PS @ 7000 RPM · Tank: {vehicle?.tankCapacity || 5.8}L
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('settings')}
            className="p-2 sm:p-2.5 rounded-xl bg-carbon-800 hover:bg-carbon-700 text-zinc-400 hover:text-white transition shrink-0 ml-2"
            title="Vehicle Settings"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
