import { useState, useEffect } from 'react';
import { useVehicle } from '../../hooks/useVehicle.js';
import {
  FileText,
  PhoneCall,
  MapPin,
  Disc,
  Copy,
  CheckCircle2,
  ExternalLink,
  AlertTriangle,
  Plus,
  Share2,
  Wrench,
  ChevronRight,
  X,
} from 'lucide-react';

export function KeralaServicesPage({ onBack }) {
  const { vehicle } = useVehicle();
  const regNumber = vehicle?.registrationNumber || 'KL13AT4263';

  // Active sub-tab: 'challan' | 'rsa' | 'tyres'
  const [activeTab, setActiveTab] = useState('challan');
  const [copied, setCopied] = useState(false);

  // GPS for RSA finder
  const [coords, setCoords] = useState(null);

  // Tyre pressure state stored in localStorage
  const [lastTyreCheck, setLastTyreCheck] = useState(() => {
    return localStorage.getItem('pitstop_last_tyre_check') || new Date().toISOString();
  });
  const [tyrePillMode, setTyrePillMode] = useState('solo'); // 'solo' | 'pillion'
  const [tyreSuccessNote, setTyreSuccessNote] = useState('');

  // Challan records in localStorage
  const [challans, setChallans] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('pitstop_saved_challans') || '[]');
    } catch {
      return [];
    }
  });
  const [isAddChallanOpen, setIsAddChallanOpen] = useState(false);
  const [newChallan, setNewChallan] = useState({
    challanNumber: '',
    reason: 'Helmet / Camera Violation',
    amount: '500',
    date: new Date().toISOString().split('T')[0],
    isPaid: false,
  });

  // Get current GPS location for emergency search
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {},
        { enableHighAccuracy: true, timeout: 5000 }
      );
    }
  }, []);

  // Copy registration number to clipboard
  const handleCopyReg = async () => {
    try {
      await navigator.clipboard.writeText(regNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  // Calculate days since last tyre check
  const daysSinceTyreCheck = Math.max(
    0,
    Math.floor((Date.now() - new Date(lastTyreCheck).getTime()) / (1000 * 60 * 60 * 24))
  );
  const isTyreOverdue = daysSinceTyreCheck >= 14;

  const handleResetTyreCheck = () => {
    const now = new Date().toISOString();
    setLastTyreCheck(now);
    localStorage.setItem('pitstop_last_tyre_check', now);
    setTyreSuccessNote('Tyre pressure check logged! 14-day timer reset.');
    setTimeout(() => setTyreSuccessNote(''), 2500);
  };

  // Challan management
  const handleSaveChallan = () => {
    if (!newChallan.challanNumber.trim()) return;
    const updated = [
      { id: Date.now().toString(), ...newChallan, amount: parseFloat(newChallan.amount) || 0 },
      ...challans,
    ];
    setChallans(updated);
    localStorage.setItem('pitstop_saved_challans', JSON.stringify(updated));
    setIsAddChallanOpen(false);
    setNewChallan({
      challanNumber: '',
      reason: 'Helmet / Camera Violation',
      amount: '500',
      date: new Date().toISOString().split('T')[0],
      isPaid: false,
    });
  };

  const handleToggleChallanPaid = (id) => {
    const updated = challans.map((c) => (c.id === id ? { ...c, isPaid: !c.isPaid } : c));
    setChallans(updated);
    localStorage.setItem('pitstop_saved_challans', JSON.stringify(updated));
  };

  // Emergency WhatsApp breakdown share
  const shareBreakdownLocation = () => {
    const locUrl = coords
      ? `https://maps.google.com/?q=${coords.lat},${coords.lng}`
      : 'Location unavailable';
    const text = encodeURIComponent(
      `🚨 SCOOTER BREAKDOWN ALERT: My TVS NTORQ (${regNumber}) has broken down and needs assistance.\n📍 Live Location: ${locUrl}`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  return (
    <div className="space-y-6 pb-28 lg:pb-12 pt-4 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-2 border-b border-carbon-800/80">
        <div>
          <span className="text-xs font-mono font-bold tracking-widest text-amber-400 uppercase">
            Kerala & TVS Essentials
          </span>
          <h2 className="font-display font-black text-2xl sm:text-3xl text-zinc-100 uppercase tracking-tight">
            Challans, RSA & Tyres
          </h2>
        </div>
        {onBack && (
          <button
            onClick={onBack}
            className="p-2.5 rounded-xl bg-carbon-900 border border-carbon-800 text-zinc-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Sub-Tabs Selector */}
      <div className="flex bg-carbon-900 p-1 rounded-2xl border border-carbon-800 shadow-md">
        <button
          onClick={() => setActiveTab('challan')}
          className={`flex-1 py-2 rounded-xl font-display font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition ${
            activeTab === 'challan'
              ? 'bg-amber-500 text-carbon-950 shadow-md'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          E-Challan
        </button>

        <button
          onClick={() => setActiveTab('rsa')}
          className={`flex-1 py-2 rounded-xl font-display font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition ${
            activeTab === 'rsa'
              ? 'bg-amber-500 text-carbon-950 shadow-md'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <PhoneCall className="w-3.5 h-3.5" />
          TVS RSA
        </button>

        <button
          onClick={() => setActiveTab('tyres')}
          className={`flex-1 py-2 rounded-xl font-display font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition ${
            activeTab === 'tyres'
              ? 'bg-amber-500 text-carbon-950 shadow-md'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Disc className="w-3.5 h-3.5" />
          Tyre Air
        </button>
      </div>

      {/* TAB 1: PARIVAHAN / KERALA MVD E-CHALLAN CHECKER */}
      {activeTab === 'challan' && (
        <div className="space-y-3">
          {/* Quick Copy Registration Card */}
          <div className="bg-gradient-to-br from-carbon-900 to-carbon-950 border border-carbon-800 rounded-2xl p-4 shadow-xl">
            <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block mb-1">
              Vehicle Registration Number
            </span>
            <div className="flex items-center justify-between bg-carbon-950 border border-carbon-800 rounded-xl p-3">
              <span className="font-mono font-black text-2xl text-amber-400 tracking-widest">
                {regNumber}
              </span>
              <button
                onClick={handleCopyReg}
                className="px-3 py-1.5 rounded-lg bg-carbon-850 hover:bg-carbon-800 border border-carbon-700 text-xs font-mono font-bold text-zinc-200 hover:text-white flex items-center gap-1.5 transition active:scale-95"
              >
                {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <p className="text-[11px] text-zinc-400 font-sans mt-2">
              Tap copy, then open the official portal below to check pending traffic camera fines.
            </p>
          </div>

          {/* Direct Government Portal Links */}
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href="https://echallan.parivahan.gov.in/index/accused-challan"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3.5 rounded-2xl bg-carbon-900 border border-carbon-800 hover:border-amber-500/50 flex flex-col justify-between shadow-md group transition"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                  <ExternalLink className="w-4 h-4" />
                </span>
                <span className="text-[9px] font-mono font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">
                  MoRTH
                </span>
              </div>
              <div>
                <h4 className="font-display font-bold text-xs text-zinc-100 group-hover:text-amber-400 transition">
                  Parivahan E-Challan
                </h4>
                <p className="text-[10px] text-zinc-400 font-sans mt-0.5">
                  Official national portal
                </p>
              </div>
            </a>

            <a
              href="https://mvd.kerala.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3.5 rounded-2xl bg-carbon-900 border border-carbon-800 hover:border-cyan-500/50 flex flex-col justify-between shadow-md group transition"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                  <ExternalLink className="w-4 h-4" />
                </span>
                <span className="text-[9px] font-mono font-bold text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded">
                  KERALA
                </span>
              </div>
              <div>
                <h4 className="font-display font-bold text-xs text-zinc-100 group-hover:text-cyan-400 transition">
                  Kerala MVD Portal
                </h4>
                <p className="text-[10px] text-zinc-400 font-sans mt-0.5">
                  State transport services
                </p>
              </div>
            </a>
          </div>

          {/* Challan Tracker & Reminder Card */}
          <div className="bg-carbon-900 border border-carbon-800 rounded-2xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-sm text-zinc-100 uppercase tracking-wide">
                  Challan Payment Tracker
                </h3>
                <p className="text-[11px] text-zinc-400 font-sans">
                  Keep tabs on fines before late fee deadlines
                </p>
              </div>
              <button
                onClick={() => setIsAddChallanOpen(true)}
                className="p-1.5 rounded-xl bg-carbon-800 hover:bg-carbon-700 border border-carbon-700 text-amber-400"
                title="Add Challan"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {challans.length === 0 ? (
              <div className="p-4 rounded-xl bg-carbon-950 border border-carbon-800 text-center text-xs font-mono text-zinc-500">
                ✓ No pending challans logged. Clean driving record!
              </div>
            ) : (
              <div className="space-y-2">
                {challans.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-xl bg-carbon-950 border border-carbon-800 flex items-center justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-zinc-200">
                          {c.challanNumber}
                        </span>
                        <span
                          className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold uppercase ${
                            c.isPaid
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-rose-500/20 text-rose-400'
                          }`}
                        >
                          {c.isPaid ? 'Paid' : 'Pending'}
                        </span>
                      </div>
                      <p className="text-[10px] text-zinc-400 font-sans mt-0.5">
                        {c.reason} · ₹{c.amount} · {c.date}
                      </p>
                    </div>
                    <button
                      onClick={() => handleToggleChallanPaid(c.id)}
                      className="text-xs font-mono text-amber-400 underline ml-2 shrink-0"
                    >
                      {c.isPaid ? 'Mark Unpaid' : 'Mark Paid'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: EMERGENCY TVS ROADSIDE ASSISTANCE (RSA) & BREAKDOWN */}
      {activeTab === 'rsa' && (
        <div className="space-y-3">
          {/* Official TVS 24x7 RSA Card */}
          <div className="bg-gradient-to-br from-amber-600/15 via-carbon-900 to-carbon-950 border border-amber-500/30 rounded-2xl p-4 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-mono font-bold tracking-widest text-amber-400 uppercase">
                24x7 Breakdown Helpline
              </span>
              <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Toll Free
              </span>
            </div>

            <h3 className="font-display font-black text-xl text-zinc-100 uppercase tracking-tight">
              TVS Roadside Assistance
            </h3>
            <p className="text-xs text-zinc-400 font-sans mt-0.5 mb-4">
              Puncture, towing, jump-start, and on-spot minor repairs.
            </p>

            <a
              href="tel:18002587111"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 font-display font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95 transition"
            >
              <PhoneCall className="w-4 h-4 stroke-[2.5]" />
              Call TVS RSA: 1800 258 7111
            </a>
          </div>

          {/* Quick Nearby Emergency Finder */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono text-zinc-500 tracking-wider uppercase font-bold px-1">
              Find Services Near Current Location
            </span>

            <a
              href={
                coords
                  ? `https://www.google.com/maps/search/two+wheeler+puncture+shop/@${coords.lat},${coords.lng},14z`
                  : 'https://www.google.com/maps/search/two+wheeler+puncture+shop+near+me'
              }
              target="_blank"
              rel="noopener noreferrer"
              className="w-full p-3.5 rounded-2xl bg-carbon-900 border border-carbon-800 hover:border-cyan-500/40 flex items-center justify-between text-left group transition shadow-md"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0">
                  <Wrench className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-sm text-zinc-100 group-hover:text-cyan-400 transition">
                    Nearest Puncture / Tyre Shop
                  </h4>
                  <p className="text-[11px] text-zinc-400 font-sans">
                    Locate two-wheeler puncture mechanics nearby
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-cyan-400 transition-transform group-hover:translate-x-0.5 shrink-0" />
            </a>

            <a
              href={
                coords
                  ? `https://www.google.com/maps/search/TVS+scooter+service+center/@${coords.lat},${coords.lng},14z`
                  : 'https://www.google.com/maps/search/TVS+scooter+service+center+near+me'
              }
              target="_blank"
              rel="noopener noreferrer"
              className="w-full p-3.5 rounded-2xl bg-carbon-900 border border-carbon-800 hover:border-amber-500/40 flex items-center justify-between text-left group transition shadow-md"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-sm text-zinc-100 group-hover:text-amber-400 transition">
                    Nearest TVS Authorized Center
                  </h4>
                  <p className="text-[11px] text-zinc-400 font-sans">
                    Find genuine TVS dealerships in Kerala
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-amber-400 transition-transform group-hover:translate-x-0.5 shrink-0" />
            </a>

            <button
              onClick={shareBreakdownLocation}
              className="w-full p-3.5 rounded-2xl bg-carbon-900 border border-carbon-800 hover:border-emerald-500/40 flex items-center justify-between text-left group transition shadow-md"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                  <Share2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-sm text-zinc-100 group-hover:text-emerald-400 transition">
                    Share Breakdown SOS on WhatsApp
                  </h4>
                  <p className="text-[11px] text-zinc-400 font-sans">
                    Send exact GPS coordinates to family or friend
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-emerald-400 transition-transform group-hover:translate-x-0.5 shrink-0" />
            </button>
          </div>

          {/* Emergency Police Helpline */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-carbon-950 border border-carbon-800 text-xs font-mono">
            <span className="text-zinc-400">🚨 Kerala Police Highway Emergency:</span>
            <a href="tel:112" className="text-rose-400 font-bold underline">
              Dial 112 / 1073
            </a>
          </div>
        </div>
      )}

      {/* TAB 3: TYRE PRESSURE TRACKER & 14-DAY NUDGE */}
      {activeTab === 'tyres' && (
        <div className="space-y-3">
          {/* 14-Day Nudge Status Card */}
          <div
            className={`border rounded-2xl p-4 shadow-xl relative overflow-hidden ${
              isTyreOverdue
                ? 'bg-rose-950/20 border-rose-500/40'
                : 'bg-carbon-900 border-carbon-800'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-amber-400 flex items-center gap-1.5">
                <Disc className="w-3.5 h-3.5" />
                14-Day Pressure Cycle
              </span>
              <span
                className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${
                  isTyreOverdue
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                }`}
              >
                {isTyreOverdue ? 'Inspection Due' : 'Pressure Healthy'}
              </span>
            </div>

            <div className="my-3 flex items-baseline justify-between">
              <div>
                <span className="font-mono font-black text-4xl text-zinc-100">
                  {daysSinceTyreCheck}
                </span>
                <span className="text-xs font-mono text-zinc-500 ml-1.5">days ago</span>
              </div>
              <span className="text-xs font-mono text-zinc-400">
                Recommended: Check every 14 days
              </span>
            </div>

            {/* Cycle Progress Bar */}
            <div className="h-2 w-full bg-carbon-950 rounded-full overflow-hidden p-0.5 mb-3">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isTyreOverdue ? 'bg-rose-500' : 'bg-emerald-400'
                }`}
                style={{ width: `${Math.min(100, (daysSinceTyreCheck / 14) * 100)}%` }}
              />
            </div>

            {isTyreOverdue && (
              <p className="text-[11px] text-rose-300 font-sans mb-3 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                Under-inflated tyres drop TVS NTORQ mileage by 10-15% and cause heavy handlebar steering.
              </p>
            )}

            <button
              onClick={handleResetTyreCheck}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 font-display font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 active:scale-95 transition shadow-lg shadow-amber-500/20"
            >
              <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
              I Checked & Filled Air Today
            </button>
          </div>

          {tyreSuccessNote && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{tyreSuccessNote}</span>
            </div>
          )}

          {/* Official TVS NTORQ Tyre Pressure Specifications */}
          <div className="bg-carbon-900 border border-carbon-800 rounded-2xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-sm text-zinc-100 uppercase tracking-wide">
                  TVS NTORQ 125 OEM Specs
                </h3>
                <p className="text-[10px] text-zinc-400 font-mono">
                  Factory Tubeless Specs (Cold Tyres)
                </p>
              </div>

              {/* Solo vs Pillion Mode Toggle */}
              <div className="flex bg-carbon-950 p-0.5 rounded-lg border border-carbon-800 text-[10px] font-mono">
                <button
                  onClick={() => setTyrePillMode('solo')}
                  className={`px-2 py-1 rounded font-bold transition ${
                    tyrePillMode === 'solo' ? 'bg-amber-500 text-carbon-950' : 'text-zinc-400'
                  }`}
                >
                  Solo
                </button>
                <button
                  onClick={() => setTyrePillMode('pillion')}
                  className={`px-2 py-1 rounded font-bold transition ${
                    tyrePillMode === 'pillion' ? 'bg-amber-500 text-carbon-950' : 'text-zinc-400'
                  }`}
                >
                  Pillion
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Front Tyre Card */}
              <div className="bg-carbon-950 border border-carbon-800 rounded-xl p-3 text-center">
                <span className="text-[10px] font-mono text-zinc-500 block uppercase">
                  Front Tyre (90/90-12)
                </span>
                <span className="font-mono font-black text-3xl text-zinc-100 block my-1">
                  24 <span className="text-xs text-amber-400 font-normal">PSI</span>
                </span>
                <span className="text-[9px] font-mono text-zinc-400">
                  Solo & Pillion: 24 PSI
                </span>
              </div>

              {/* Rear Tyre Card */}
              <div className="bg-carbon-950 border border-carbon-800 rounded-xl p-3 text-center">
                <span className="text-[10px] font-mono text-zinc-500 block uppercase">
                  Rear Tyre (110/80-12)
                </span>
                <span className="font-mono font-black text-3xl text-zinc-100 block my-1">
                  {tyrePillMode === 'solo' ? '28' : '32'}{' '}
                  <span className="text-xs text-amber-400 font-normal">PSI</span>
                </span>
                <span className="text-[9px] font-mono text-zinc-400">
                  {tyrePillMode === 'solo' ? 'Solo Rider: 28 PSI' : 'With Pillion: 32 PSI'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Challan Modal */}
      {isAddChallanOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-carbon-900 border border-carbon-700 rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-zinc-100">
                Log New Challan
              </h3>
              <button
                onClick={() => setIsAddChallanOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-mono text-zinc-400 block mb-1">
                  Challan / Notice Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. KL123456789"
                  value={newChallan.challanNumber}
                  onChange={(e) =>
                    setNewChallan({ ...newChallan, challanNumber: e.target.value.toUpperCase() })
                  }
                  className="w-full bg-carbon-950 border border-carbon-800 rounded-xl px-3 py-2 text-sm text-zinc-100 font-mono focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-zinc-400 block mb-1">
                  Violation Reason
                </label>
                <input
                  type="text"
                  value={newChallan.reason}
                  onChange={(e) => setNewChallan({ ...newChallan, reason: e.target.value })}
                  className="w-full bg-carbon-950 border border-carbon-800 rounded-xl px-3 py-2 text-sm text-zinc-100 font-sans focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-mono text-zinc-400 block mb-1">
                    Fine (₹)
                  </label>
                  <input
                    type="number"
                    value={newChallan.amount}
                    onChange={(e) => setNewChallan({ ...newChallan, amount: e.target.value })}
                    className="w-full bg-carbon-950 border border-carbon-800 rounded-xl px-3 py-2 text-sm text-zinc-100 font-mono focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-mono text-zinc-400 block mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={newChallan.date}
                    onChange={(e) => setNewChallan({ ...newChallan, date: e.target.value })}
                    className="w-full bg-carbon-950 border border-carbon-800 rounded-xl px-3 py-2 text-sm text-zinc-100 font-mono focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                onClick={handleSaveChallan}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 font-display font-bold text-sm uppercase tracking-wider shadow-lg active:scale-95 transition"
              >
                Save Challan to Tracker
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
