import { useState, Suspense, lazy } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '../hooks/useAuth.jsx';
import { useVehicle } from '../hooks/useVehicle.js';
import { Header } from '../components/common/Header.jsx';
import { BottomNav } from '../components/common/BottomNav.jsx';
import { QuickActionModal } from '../components/common/QuickActionModal.jsx';
import { OfflineBanner } from '../components/common/OfflineBanner.jsx';
import { InstallPrompt } from '../components/common/InstallPrompt.jsx';
import { SkeletonLoader } from '../components/common/SkeletonLoader.jsx';

// Auth & Setup views
import { LoginPage } from '../features/auth/LoginPage.jsx';
import { RegisterPage } from '../features/auth/RegisterPage.jsx';
import { SetupWizard } from '../features/auth/SetupWizard.jsx';

// Core Dashboard view
import { DashboardPage } from '../features/home/DashboardPage.jsx';
import { AlertsDrawer } from '../features/home/AlertsDrawer.jsx';

// Feature Views
import { OdometerPage } from '../features/odometer/OdometerPage.jsx';
import { FuelPage } from '../features/fuel/FuelPage.jsx';
import { MenuPage } from '../features/menu/MenuPage.jsx';
import { ParkingPage } from '../features/parking/ParkingPage.jsx';
import { ServicePage } from '../features/service/ServicePage.jsx';
import { DocumentsPage } from '../features/documents/DocumentsPage.jsx';
import { SettingsPage } from '../features/settings/SettingsPage.jsx';

// Advanced Cockpit, AI Scanner & Kerala Services Views
import { CockpitPage } from '../features/cockpit/CockpitPage.jsx';
import { ScannerPage } from '../features/scanner/ScannerPage.jsx';
import { MaintenancePage } from '../features/maintenance/MaintenancePage.jsx';
import { KeralaServicesPage } from '../features/kerala-services/KeralaServicesPage.jsx';

// Code-split / lazy loaded views
const LiveRideTracker = lazy(() =>
  import('../features/rides/LiveRideTracker.jsx').then((m) => ({ default: m.LiveRideTracker }))
);
const RidesPage = lazy(() =>
  import('../features/rides/RidesPage.jsx').then((m) => ({ default: m.RidesPage }))
);
const RideDetailPage = lazy(() =>
  import('../features/rides/RideDetailPage.jsx').then((m) => ({ default: m.RideDetailPage }))
);
const BluetoothLabPage = lazy(() =>
  import('../features/bluetooth-lab/BluetoothLabPage.jsx').then((m) => ({ default: m.BluetoothLabPage }))
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 30000,
    },
  },
});

function MainApp() {
  const { user, isLoading: isAuthLoading, hasOwner } = useAuth();
  const { vehicle, isLoading: isVehicleLoading, refetch: refetchVehicle } = useVehicle();

  const [authView, setAuthView] = useState('login'); // 'login' | 'register'
  const [currentTab, setCurrentTab] = useState('home'); // 'home' | 'cockpit' | 'scanner' | 'kerala-services' | 'maintenance' | 'odometer' | 'fuel' | 'rides' | 'rides/live' | 'rides/detail' | 'parking' | 'service' | 'documents' | 'bluetooth' | 'settings' | 'menu'
  const [selectedRideId, setSelectedRideId] = useState(null);
  const [isQuickActionOpen, setIsQuickActionOpen] = useState(false);
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);

  // 1. Loading state
  if (isAuthLoading || (user && isVehicleLoading)) {
    return (
      <div className="min-h-screen bg-carbon-950 flex flex-col items-center justify-center text-center p-4 overflow-hidden">
        <div className="relative w-20 h-20 mb-5">
          <div className="absolute inset-0 rounded-2xl bg-amber-500/20 blur-md animate-pulse" />
          <svg
            viewBox="0 0 128 128"
            className="relative w-full h-full rounded-2xl shadow-2xl"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect width="128" height="128" rx="28" fill="#090a0f" stroke="#f59e0b" strokeWidth="4" />
            <polygon points="36,98 47,30 61,30 50,98" fill="#f59e0b" />
            <path
              d="M 58 30 L 86 30 C 104 30 112 42 106 58 C 100 73 88 78 70 78 L 54 78 L 57 63 L 69 63 C 80 63 87 59 90 50 C 92 42 88 44 78 44 L 56 44 Z"
              fill="#fbbf24"
            />
            <polygon points="62,84 92,84 87,94 60,94" fill="#ef4444" />
          </svg>
        </div>
        <h3 className="font-display font-black text-xl tracking-[0.2em] text-zinc-100 uppercase">
          PITSTOP
        </h3>
        <p className="font-mono font-bold text-xs tracking-widest text-amber-400 uppercase mt-1 mb-5">
          TVS NTORQ TELEMETRY
        </p>
        <div className="w-36 h-1 bg-carbon-800 rounded-full overflow-hidden relative">
          <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-amber-500 to-amber-300 w-1/2 rounded-full animate-pulse" />
        </div>
        <p className="text-[11px] font-mono text-zinc-500 mt-3 tracking-wide">
          SYNCHRONIZING TELEMETRY...
        </p>
      </div>
    );
  }

  // 2. Unauthenticated: Owner register (if first run) or Login
  if (!user) {
    if (!hasOwner || authView === 'register') {
      return <RegisterPage onNavigateLogin={() => setAuthView('login')} />;
    }
    return <LoginPage onNavigateRegister={() => setAuthView('register')} />;
  }

  // 3. First-run vehicle setup wizard
  if (!vehicle && !isVehicleLoading) {
    return <SetupWizard onComplete={() => refetchVehicle()} />;
  }

  // 4. Quick action routing
  const handleQuickAction = (actionId) => {
    switch (actionId) {
      case 'cockpit':
        setCurrentTab('cockpit');
        break;
      case 'scanner':
        setCurrentTab('scanner');
        break;
      case 'kerala-services':
        setCurrentTab('kerala-services');
        break;
      case 'maintenance':
        setCurrentTab('maintenance');
        break;
      case 'ride':
        setCurrentTab('rides/live');
        break;
      case 'park':
        setCurrentTab('parking');
        break;
      case 'odometer':
        setCurrentTab('odometer');
        break;
      case 'fuel':
        setCurrentTab('fuel');
        break;
      default:
        break;
    }
  };

  const isFullScreenView = currentTab === 'rides/live' || currentTab === 'cockpit';

  return (
    <div className="min-h-screen bg-carbon-950 text-zinc-100 flex flex-col font-sans selection:bg-amber-500/30 w-full max-w-full overflow-x-hidden">
      {/* Hide Header & BottomNav during Live High-Contrast Ride Mode or Cockpit HUD */}
      {!isFullScreenView && (
        <>
          <Header
            vehicle={vehicle}
            onOpenAlerts={() => setIsAlertsOpen(true)}
            currentTab={currentTab}
            setTab={setCurrentTab}
            onQuickAdd={() => setIsQuickActionOpen(true)}
          />
          <OfflineBanner />
          <InstallPrompt />
        </>
      )}

      {/* Main Content View Container */}
      <main className="flex-1">
        <Suspense fallback={<div className="p-4 max-w-md mx-auto"><SkeletonLoader count={4} /></div>}>
          {currentTab === 'home' && (
            <DashboardPage
              vehicle={vehicle}
              onNavigate={(tab) => setCurrentTab(tab)}
              onQuickAdd={() => setIsQuickActionOpen(true)}
            />
          )}

          {currentTab === 'cockpit' && (
            <CockpitPage onExit={() => setCurrentTab('home')} />
          )}

          {currentTab === 'scanner' && (
            <ScannerPage onNavigate={(tab) => setCurrentTab(tab)} />
          )}

          {currentTab === 'kerala-services' && (
            <KeralaServicesPage onBack={() => setCurrentTab('home')} />
          )}

          {currentTab === 'maintenance' && (
            <MaintenancePage />
          )}

          {currentTab === 'odometer' && <OdometerPage vehicle={vehicle} />}

          {currentTab === 'fuel' && <FuelPage vehicle={vehicle} />}

          {currentTab === 'rides' && (
            <RidesPage
              onStartLiveRide={() => setCurrentTab('rides/live')}
              onSelectRide={(id) => {
                setSelectedRideId(id);
                setCurrentTab('rides/detail');
              }}
            />
          )}

          {currentTab === 'rides/live' && (
            <LiveRideTracker
              vehicle={vehicle}
              onRideSaved={() => setCurrentTab('rides')}
              onBack={() => setCurrentTab('rides')}
            />
          )}

          {currentTab === 'rides/detail' && (
            <RideDetailPage
              rideId={selectedRideId}
              onBack={() => setCurrentTab('rides')}
            />
          )}

          {currentTab === 'parking' && <ParkingPage vehicle={vehicle} />}

          {currentTab === 'service' && <ServicePage vehicle={vehicle} />}

          {currentTab === 'documents' && <DocumentsPage />}

          {currentTab === 'bluetooth' && <BluetoothLabPage />}

          {currentTab === 'settings' && <SettingsPage />}

          {currentTab === 'menu' && (
            <MenuPage onNavigate={(tab) => setCurrentTab(tab)} />
          )}
        </Suspense>
      </main>

      {/* Shared Modals */}
      <AlertsDrawer
        isOpen={isAlertsOpen}
        onClose={() => setIsAlertsOpen(false)}
        onNavigate={(tab) => setCurrentTab(tab)}
      />

      <QuickActionModal
        isOpen={isQuickActionOpen}
        onClose={() => setIsQuickActionOpen(false)}
        onSelectAction={handleQuickAction}
      />

      {/* Mobile-First Bottom Nav Bar */}
      {!isFullScreenView && (
        <BottomNav
          currentTab={currentTab}
          setTab={setCurrentTab}
          onQuickAdd={() => setIsQuickActionOpen(true)}
        />
      )}
    </div>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
