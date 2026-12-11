import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, X } from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { DriverStatsPanel } from './components/DriverStatsPanel';
import { FleetAnalyticsCard } from './components/FleetAnalyticsCard';
import { FleetMapPanel } from './components/FleetMapPanel';
import { SecondaryViews } from './components/SecondaryViews';
import { NewShipmentModal, ShipmentDetailModal } from './components/ShipmentModal';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { TrackingList } from './components/TrackingList';
import { api, setAuthToken } from './lib/api';
import { createFleetSocket } from './lib/socket';
import { domainConfig } from './config/domainConfig';
import { DEMO_CUSTOMERS, DEMO_INBOX, DEMO_SHIPMENTS, DEMO_STATS, isDemoUser } from './lib/demoData';
import type {
  AuthUser,
  CustomerItem,
  DriverStatItem,
  FleetAnalytics,
  InboxMessageItem,
  NavTab,
  ShipmentItem,
  ShipmentStatus,
  TelemetryUpdatePayload,
} from './types';

// Derive fleet analytics from a shipment roster locally. Mirrors the server's
// /api/analytics/fleet aggregation so the dashboard card stays populated in
// sample/demo mode and whenever the analytics endpoint is unreachable.
function computeFleetAnalytics(
  shipments: ShipmentItem[],
  dataSource: 'postgres' | 'memory'
): FleetAnalytics {
  const total = shipments.length;
  const statusCounts = new Map<ShipmentStatus, number>();
  for (const s of shipments) {
    statusCounts.set(s.status, (statusCounts.get(s.status) ?? 0) + 1);
  }
  const statusDistribution = [...statusCounts.entries()]
    .map(([status, count]) => ({
      status,
      count,
      pct: total ? Math.round((count / total) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.count - a.count || a.status.localeCompare(b.status));

  const laneCounts = new Map<string, number>();
  for (const s of shipments) {
    const lane = `${s.originCity} → ${s.destCity}`;
    laneCounts.set(lane, (laneCounts.get(lane) ?? 0) + 1);
  }
  const topLanes = [...laneCounts.entries()]
    .map(([lane, count]) => ({ lane, count }))
    .sort((a, b) => b.count - a.count || a.lane.localeCompare(b.lane))
    .slice(0, 5);

  const driverCounts = new Map<string, number>();
  for (const s of shipments) {
    if (s.driver) {
      driverCounts.set(s.driver.name, (driverCounts.get(s.driver.name) ?? 0) + 1);
    }
  }
  const driverLoad = [...driverCounts.entries()]
    .map(([driver, count]) => ({ driver, count }))
    .sort((a, b) => b.count - a.count || a.driver.localeCompare(b.driver))
    .slice(0, 5);

  const delivered = shipments.filter((s) => s.status === 'DELIVERED').length;

  return {
    dataSource,
    totalShipments: total,
    statusDistribution,
    avgProgressPct: total
      ? Math.round((shipments.reduce((sum, s) => sum + s.progressPct, 0) / total) * 10) / 10
      : 0,
    deliveredPct: total ? Math.round((delivered / total) * 1000) / 10 : 0,
    topLanes,
    driverLoad,
    generatedAt: new Date().toISOString(),
  };
}

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const [activeTab, setActiveTab] = useState<NavTab>('tracking');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [storageMode, setStorageMode] = useState<'postgres' | 'memory'>('postgres');

  const [shipments, setShipments] = useState<ShipmentItem[]>([]);
  const [stats, setStats] = useState<DriverStatItem[]>([]);
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [inboxMessages, setInboxMessages] = useState<InboxMessageItem[]>([]);
  const [fleetAnalytics, setFleetAnalytics] = useState<FleetAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [sampleMode, setSampleMode] = useState(false);

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ShipmentStatus>('ALL');
  const [activeShippingOnly, setActiveShippingOnly] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [newShipmentOpen, setNewShipmentOpen] = useState(false);
  const [detailShipment, setDetailShipment] = useState<ShipmentItem | null>(null);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  const loadWorkspaceData = useCallback(async () => {
    try {
      const [healthRes, shipmentsRes, statsRes, customersRes, inboxRes] = await Promise.all([
        api.health(),
        api.getShipments(),
        api.getStats(),
        api.getCustomers(),
        api.getInbox(),
      ]);
      setStorageMode(healthRes.storage);
      const empty =
        shipmentsRes.shipments.length === 0 &&
        statsRes.stats.length === 0 &&
        customersRes.customers.length === 0 &&
        inboxRes.messages.length === 0;
      if (empty) {
        // API reachable but empty: show labeled sample data instead of blank panels.
        setSampleMode(true);
        setShipments(DEMO_SHIPMENTS);
        setStats(DEMO_STATS);
        setCustomers(DEMO_CUSTOMERS);
        setInboxMessages(DEMO_INBOX);
        setFleetAnalytics(computeFleetAnalytics(DEMO_SHIPMENTS, healthRes.storage));
        setSelectedId((prev) => prev ?? DEMO_SHIPMENTS[0].id);
      } else {
        setSampleMode(false);
        setShipments(shipmentsRes.shipments);
        setStats(statsRes.stats);
        setCustomers(customersRes.customers);
        setInboxMessages(inboxRes.messages);
        setFleetAnalytics(computeFleetAnalytics(shipmentsRes.shipments, healthRes.storage));
        if (shipmentsRes.shipments.length > 0) {
          setSelectedId((prev) => prev ?? shipmentsRes.shipments[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load workspace data:', err);
      // API unreachable (e.g. static Vercel deploy): labeled sample data.
      setSampleMode(true);
      const roster = shipments.length ? shipments : DEMO_SHIPMENTS;
      setShipments(roster);
      setStats((prev) => (prev.length ? prev : DEMO_STATS));
      setCustomers((prev) => (prev.length ? prev : DEMO_CUSTOMERS));
      setInboxMessages((prev) => (prev.length ? prev : DEMO_INBOX));
      setFleetAnalytics(computeFleetAnalytics(roster, 'memory'));
      setSelectedId((prev) => prev ?? roster[0].id);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkspaceData();
  }, [loadWorkspaceData]);

  // Real-time Socket.IO synchronization
  useEffect(() => {
    const socket = createFleetSocket();

    socket.on('connect', () => {
      loadWorkspaceData();
    });

    socket.on('shipment:upserted', (incoming: ShipmentItem) => {
      setShipments((prev) => {
        const exists = prev.some((s) => s.id === incoming.id);
        if (exists) {
          return prev.map((s) => (s.id === incoming.id ? incoming : s));
        }
        return [incoming, ...prev];
      });
      setSelectedId((prev) => prev ?? incoming.id);
      setDetailShipment((prev) => (prev && prev.id === incoming.id ? incoming : prev));
    });

    socket.on('shipment:deleted', ({ id }: { id: number }) => {
      setShipments((prev) => prev.filter((s) => s.id !== id));
      setSelectedId((prev) => (prev === id ? null : prev));
      setDetailShipment((prev) => (prev && prev.id === id ? null : prev));
    });

    socket.on('telemetry:updated', (payload: TelemetryUpdatePayload) => {
      setShipments((prev) =>
        prev.map((s) =>
          s.id === payload.id
            ? {
                ...s,
                currentLat: payload.currentLat,
                currentLng: payload.currentLng,
                progressPct: payload.progressPct,
                status: payload.status,
                dropoffEta: payload.dropoffEta,
              }
            : s
        )
      );
      setDetailShipment((prev) =>
        prev && prev.id === payload.id
          ? {
              ...prev,
              currentLat: payload.currentLat,
              currentLng: payload.currentLng,
              progressPct: payload.progressPct,
              status: payload.status,
              dropoffEta: payload.dropoffEta,
            }
          : prev
      );
    });

    socket.on('stats:updated', (incoming: DriverStatItem) => {
      setStats((prev) => {
        const idx = prev.findIndex((st) => st.timeframe === incoming.timeframe);
        if (idx >= 0) {
          return prev.map((st) => (st.timeframe === incoming.timeframe ? incoming : st));
        }
        return [...prev, incoming];
      });
    });

    socket.on('customer:upserted', (incoming: CustomerItem) => {
      setCustomers((prev) => {
        const idx = prev.findIndex((c) => c.id === incoming.id || c.email === incoming.email);
        if (idx >= 0) {
          return prev.map((c, i) => (i === idx ? incoming : c));
        }
        return [incoming, ...prev];
      });
    });

    socket.on('inbox:received', (incoming: InboxMessageItem) => {
      setInboxMessages((prev) => {
        if (prev.some((m) => m.id === incoming.id)) return prev;
        return [incoming, ...prev];
      });
    });

    socket.on('inbox:updated', (incoming: InboxMessageItem) => {
      setInboxMessages((prev) => prev.map((m) => (m.id === incoming.id ? incoming : m)));
    });

    return () => {
      socket.disconnect();
    };
  }, [loadWorkspaceData]);

  const filteredShipments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return shipments.filter((s) => {
      const effectiveStatus = activeShippingOnly ? 'IN TRANSIT' : statusFilter;
      const matchesStatus = effectiveStatus === 'ALL' || s.status === effectiveStatus;
      const matchesQuery =
        !q ||
        s.orderCode.toLowerCase().includes(q) ||
        s.trackingRef.toLowerCase().includes(q) ||
        s.shipmentId.toLowerCase().includes(q) ||
        s.originCode.toLowerCase().includes(q) ||
        s.originCity.toLowerCase().includes(q) ||
        s.destCode.toLowerCase().includes(q) ||
        s.destCity.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [shipments, searchQuery, statusFilter, activeShippingOnly]);

  const selectedShipment = useMemo(
    () =>
      filteredShipments.find((s) => s.id === selectedId) ??
      shipments.find((s) => s.id === selectedId) ??
      filteredShipments[0] ??
      null,
    [filteredShipments, shipments, selectedId]
  );

  const unreadInboxCount = useMemo(
    () => inboxMessages.filter((m) => m.unread).length,
    [inboxMessages]
  );

  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
  };

  const handleMarkMessageRead = async (id: number) => {
    if (isDemoUser(user) || sampleMode) {
      setInboxMessages((prev) => prev.map((m) => (m.id === id ? { ...m, unread: false } : m)));
      return;
    }
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    try {
      const res = await api.markMessageRead(id);
      setInboxMessages((prev) => prev.map((m) => (m.id === id ? res.message : m)));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[var(--m3-background)] dark:bg-[#0B0C0E] text-zinc-900 dark:text-[#F4F5F6] overflow-x-hidden lg:overflow-hidden">
      {/* Top Bar */}
      <TopBar
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        activeShippingOnly={activeShippingOnly}
        onToggleActiveShipping={() => setActiveShippingOnly((v) => !v)}
        user={user}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
        inboxMessages={inboxMessages}
        onSelectNotifications={() => setActiveTab('inbox')}
        onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
      />

      {(sampleMode || isDemoUser(user)) && (
        <div className="px-4 py-1.5 text-center text-[11px] bg-emerald-950 border-b border-emerald-500/40 text-emerald-100">
          Demo mode — labeled sample data only (demo@kargotrack.local / demo1234). Real login is unchanged.
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex min-h-0">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          unreadInboxCount={unreadInboxCount}
          user={user}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          onOpenUpgradeModal={() => setUpgradeModalOpen(true)}
        />

        {activeTab === 'tracking' ? (
          <main className="flex-1 flex flex-col lg:flex-row gap-4 lg:gap-5 p-4 lg:p-5 min-w-0 min-h-0 overflow-y-auto lg:overflow-hidden">
            {/* Middle Column: Tracking List */}
            <TrackingList
              shipments={filteredShipments}
              selectedId={selectedShipment?.id ?? null}
              onSelectShipment={(s) => setSelectedId(s.id)}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              onOpenNewShipment={() => setNewShipmentOpen(true)}
              loading={loading}
            />

            {/* Right Column: Live Map + Driver Statistics */}
            <div className="flex-1 flex flex-col gap-4 min-w-0 min-h-0">
              <FleetMapPanel
                shipments={shipments}
                selectedShipment={selectedShipment}
                onSelectShipment={(s) => setSelectedId(s.id)}
                onOpenShipmentDetail={(s) => setDetailShipment(s)}
                onOpenInbox={() => setActiveTab('inbox')}
                isDark={isDark}
              />

              <DriverStatsPanel
                stats={stats}
                onExpandClick={() => setActiveTab('dashboard')}
              />

              <FleetAnalyticsCard analytics={fleetAnalytics} />
            </div>
          </main>
        ) : (
          <SecondaryViews
            activeTab={activeTab}
            shipments={shipments}
            customers={customers}
            inboxMessages={inboxMessages}
            stats={stats}
            user={user}
            storageMode={storageMode}
            onOpenTracking={(s) => {
              if (s) setSelectedId(s.id);
              setActiveTab('tracking');
            }}
            onOpenNewShipment={() => setNewShipmentOpen(true)}
            onMarkMessageRead={handleMarkMessageRead}
            onOpenAuth={() => setAuthModalOpen(true)}
            onLogout={handleLogout}
          />
        )}
      </div>

      {/* Modals */}
      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(u) => {
          setUser(u);
          if (isDemoUser(u)) {
            setSampleMode(true);
            setShipments((prev) => (prev.length ? prev : DEMO_SHIPMENTS));
            setStats((prev) => (prev.length ? prev : DEMO_STATS));
            setCustomers((prev) => (prev.length ? prev : DEMO_CUSTOMERS));
            setInboxMessages((prev) => (prev.length ? prev : DEMO_INBOX));
            setSelectedId((prev) => prev ?? DEMO_SHIPMENTS[0].id);
          }
        }}
      />

      <NewShipmentModal
        open={newShipmentOpen}
        onClose={() => setNewShipmentOpen(false)}
        onCreated={(created) => {
          setShipments((prev) =>
            prev.some((s) => s.id === created.id)
              ? prev.map((s) => (s.id === created.id ? created : s))
              : [created, ...prev]
          );
          setSelectedId(created.id);
          setActiveTab('tracking');
        }}
        isAuthenticated={Boolean(user)}
        onRequireAuth={() => {
          setNewShipmentOpen(false);
          setAuthModalOpen(true);
        }}
      />

      <ShipmentDetailModal
        shipment={detailShipment}
        onClose={() => setDetailShipment(null)}
        onUpdated={(updated) => {
          setShipments((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        }}
        onDeleted={(deletedId) => {
          setShipments((prev) => prev.filter((s) => s.id !== deletedId));
          if (selectedId === deletedId) {
            setSelectedId(null);
          }
        }}
        isAuthenticated={Boolean(user)}
        onRequireAuth={() => {
          setDetailShipment(null);
          setAuthModalOpen(true);
        }}
      />

      {/* Pro Plan Upgrade Modal */}
      {upgradeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[var(--m3-surface)] dark:bg-[#121418] border border-[var(--m3-outline-variant)] dark:border-white/10 shadow-2xl p-6 relative">
            <button
              type="button"
              onClick={() => setUpgradeModalOpen(false)}
              aria-label="Close upgrade modal"
              className="absolute right-4 top-4 w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--m3-primary)] dark:text-[var(--m3-inverse-primary)]">
              {domainConfig.appName} Pro Plan
            </div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white mt-1">
              $15.00/month Â· Scaling Operations
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Full multi-region fleet telemetry, unlimited waypoints, and automated dispatch logs.
            </p>
            <ul className="mt-4 space-y-2.5 text-xs text-zinc-700 dark:text-zinc-200">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#256a44]" /> Up to 250 active vehicles on Google Maps
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#256a44]" /> PostgreSQL historical route retention
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#256a44]" /> Real-time driver ETA &amp; sorting alerts
              </li>
            </ul>
            <button
              type="button"
              onClick={() => setUpgradeModalOpen(false)}
              className="w-full mt-5 py-2.5 rounded-xl bg-[var(--m3-primary)] hover:bg-[var(--m3-primary-container)] text-[var(--m3-on-primary)] text-sm font-semibold cursor-pointer"
            >
              Continue Free Trial ({user?.trialDaysLeft ?? 7} days left)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
