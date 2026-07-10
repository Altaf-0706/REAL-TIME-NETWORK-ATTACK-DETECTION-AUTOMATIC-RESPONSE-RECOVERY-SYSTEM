import React, { useEffect, useState, useCallback, useRef } from 'react';
import axios from 'axios';
import { ShieldAlert, Activity, Lock, LockOpen, Cpu, TrendingUp, List, Radio, BarChart2 } from 'lucide-react';
import './index.css';
import Header          from './components/Header';
import StatCard        from './components/StatCard';
import AttackSimulator from './components/AttackSimulator';
import IncidentsTable  from './components/IncidentsTable';
import IPReportModal   from './components/IPReportModal';
import TabBar          from './components/TabBar';
import AttackFeed      from './components/AttackFeed';
import IPOverview      from './components/IPOverview';
import AnalyticsTab    from './components/AnalyticsTab';
import ToastContainer  from './components/ToastContainer';
import LoginPage       from './components/LoginPage';
import ErrorBoundary   from './components/ErrorBoundary';
import LoadingSkeleton from './components/LoadingSkeleton';

// ── Axios auth interceptor — attach JWT to every request ────────────
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('ng-token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  localStorage.setItem('ng-theme', t);
}

const FAKE_IPS = [
  '192.168.1.105','10.0.0.44','172.16.0.22',
  '203.0.113.77','198.51.100.9','45.33.32.156',
  '185.220.101.33','91.108.4.200','104.21.14.88',
  '5.188.96.11','77.83.36.19','159.65.12.54',
];

const API = 'http://localhost:5000/api';
let toastId = 0;

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!localStorage.getItem('ng-token'));
  const [incidents,    setIncidents]    = useState([]);
  const [isAttacking,  setIsAttacking]  = useState(false);
  const [attackLog,    setAttackLog]    = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated,  setLastUpdated]  = useState(null);
  const [activeTab,    setActiveTab]    = useState('incidents');
  const [toasts,       setToasts]       = useState([]);
  const [theme,        setTheme]        = useState(() => localStorage.getItem('ng-theme') || 'dark');
  const [modalIncident,setModalIncident]= useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [routerIp,     setRouterIp]     = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const esRef = useRef(null);

  const handleLogout = () => {
    localStorage.removeItem('ng-token');
    setIsAuthenticated(false);
  };


  /* ── Fetch router (gateway) IP once on mount ───────────────────────── */
  useEffect(() => {
    axios.get(`${API}/network-info`)
      .then(({ data }) => { if (data.primaryGateway) setRouterIp(data.primaryGateway); })
      .catch(() => {});
  }, []);

  useEffect(() => { applyTheme(theme); }, [theme]);

  /* ── Toast helpers ─────────────────────────────────────────────────── */
  const addToast = useCallback((toast) => {
    const id = ++toastId;
    setToasts(prev => [...prev, { id, ...toast }]);
  }, []);
  const dismissToast = useCallback((id) => setToasts(prev => prev.filter(t => t.id !== id)), []);

  /* ── SSE real-time connection ──────────────────────────────────────── */
  useEffect(() => {
    const connect = () => {
      try {
        const es = new EventSource(`${API}/events`);
        esRef.current = es;

        es.addEventListener('incident', (e) => {
          const data = JSON.parse(e.data);
          if (data.type === 'new') {
            const inc = data.incident;
            setIncidents(prev => {
              if (prev.find(i => i._id === inc._id)) return prev;
              return [inc, ...prev];
            });
            setLastUpdated(new Date().toLocaleTimeString());
            const isEsc = inc.isEscalated;
            addToast({
              type:    isEsc ? 'warning' : 'block',
              title:   isEsc ? '🔴 ESCALATED — IP Blocked Permanently' : '🔒 IP Blocked',
              message: `${inc.ipAddress}  ·  Score ${inc.threatScore}  ·  ${inc.prediction}  ·  ${inc.geolocation?.city || 'Unknown'}, ${inc.geolocation?.countryCode || '--'}`,
              duration: isEsc ? 7000 : 4500,
            });
          }
          if (data.type === 'unblock') {
            setIncidents(prev => prev.map(i => i._id === data.id ? { ...i, status: 'Unblocked' } : i));
            setLastUpdated(new Date().toLocaleTimeString());
            addToast({ type: 'success', title: '🟢 Auto-Unblocked', message: `${data.ipAddress} has been released from firewall` });
          }
        });

        es.addEventListener('alert', (e) => {
          const data = JSON.parse(e.data);
          if (data.type === 'escalation') {
            addToast({
              type: 'warning',
              title: '⚠️ Auto-Escalation Triggered',
              message: `${data.ip} hit ${data.recentCount}× in 10 min — classified as CRITICAL, permanent block applied`,
              duration: 8000,
            });
          }
          if (data.type === 'deadzone') {
            addToast({
              type: 'warning',
              title: '👁 Dead Zone Alert — Timer-Aware Attacker',
              message: `${data.ip} returned ${data.returnedInSeconds}s after unblock (block was ${data.blockDurationWas}s) — attacker is monitoring your firewall timer`,
              duration: 10000,
            });
          }
        });

        es.onerror = () => {
          es.close();
          // Reconnect after 5s
          setTimeout(connect, 5000);
        };
      } catch {}
    };
    connect();
    return () => { esRef.current?.close(); };
  }, [addToast]);

  /* ── Polling fallback (30s) ────────────────────────────────────────── */
  const fetchIncidents = useCallback(async (showSpinner = false) => {
    if (showSpinner) setIsRefreshing(true);
    try {
      const { data } = await axios.get(`${API}/incidents`);
      setIncidents(data);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch {}
    finally { setIsRefreshing(false); }
  }, []);

  useEffect(() => {
    fetchIncidents(true).finally(() => setInitialLoading(false));
    const id = setInterval(fetchIncidents, 30000);
    return () => clearInterval(id);
  }, [fetchIncidents]);

  /* ── Modal ─────────────────────────────────────────────────────────── */
  const handleViewReport = async (id) => {
    setModalLoading(true);
    setModalIncident({ _id: id });
    try {
      const { data } = await axios.get(`${API}/incidents/${id}`);
      setModalIncident(data);
    } catch {}
    finally { setModalLoading(false); }
  };

  /* ── Attack helpers ────────────────────────────────────────────────── */
  const reportAttack = async (ip, count, blockDuration = 300) => {
    try {
      await axios.post(`${API}/report-attack`, { ip, count, blockDuration });
      const msg = `[${new Date().toLocaleTimeString()}] Reported → IP: ${ip}, Pkts: ${count}, Block: ${blockDuration === 99999 ? '∞' : blockDuration + 's'}`;
      setAttackLog(prev => [msg, ...prev].slice(0, 100));
      setActiveTab('feed');
    } catch {
      setAttackLog(prev => [`[${new Date().toLocaleTimeString()}] ✗ Failed: ${ip}`, ...prev].slice(0, 100));
    }
  };

  const handleWave = async (blockDuration = 300) => {
    setIsAttacking(true);
    const count = Math.floor(Math.random() * 8) + 8;
    for (let i = 0; i < count; i++) {
      const ip      = FAKE_IPS[Math.floor(Math.random() * FAKE_IPS.length)];
      const packets = Math.floor(Math.random() * 300) + 100;
      await reportAttack(ip, packets, blockDuration);
      await new Promise(r => setTimeout(r, 700));
    }
    setIsAttacking(false);
  };

  const handleManual = (ip, count, blockDuration = 300) => {
    const resolvedIp = ip || FAKE_IPS[Math.floor(Math.random() * FAKE_IPS.length)];
    reportAttack(resolvedIp, count || 150, blockDuration);
  };

  /* ── Stats ─────────────────────────────────────────────────────────── */
  const blockedCount   = incidents.filter(i => i.status === 'Blocked').length;
  const unblockedCount = incidents.filter(i => i.status === 'Unblocked').length;
  const highSeverity   = incidents.filter(i => i.severity === 'High' || i.severity === 'Critical').length;
  const avgThreat      = incidents.length ? Math.round(incidents.reduce((s, i) => s + (i.threatScore || 0), 0) / incidents.length) : 0;

  const TABS = [
    { key: 'incidents', label: 'Incident Log',      icon: List,     count: incidents.length },
    { key: 'feed',      label: 'Live Feed',          icon: Radio,    count: attackLog.length  },
    { key: 'overview',  label: 'IP Reports',         icon: BarChart2 },
    { key: 'analytics', label: 'Analytics',          icon: TrendingUp },
  ];

  if (!isAuthenticated) {
    return <LoginPage onLogin={() => setIsAuthenticated(true)} />;
  }

  if (initialLoading) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
        <Header
          onRefresh={() => {}}
          isRefreshing={true}
          lastUpdated={null}
          theme={theme}
          onThemeChange={(t) => { setTheme(t); applyTheme(t); }}
          routerIp={null}
          onLogout={handleLogout}
        />
        <LoadingSkeleton />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Header
        onRefresh={() => fetchIncidents(true)}
        isRefreshing={isRefreshing}
        lastUpdated={lastUpdated}
        theme={theme}
        onThemeChange={(t) => { setTheme(t); applyTheme(t); }}
        routerIp={routerIp}
        onLogout={handleLogout}
      />

      <main style={{ maxWidth: '1600px', margin: '0 auto', padding: '22px 22px 60px' }}>

        {/* Stat cards */}
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(178px, 1fr))', gap: '12px', marginBottom: '22px' }}>
          <StatCard icon={ShieldAlert} label="Total Incidents"  value={incidents.length}  color="blue"   subLabel="All recorded events" />
          <StatCard icon={Lock}        label="Blocked IPs"      value={blockedCount}       color="red"    subLabel="Active firewall blocks" />
          <StatCard icon={LockOpen}    label="Auto-Unblocked"   value={unblockedCount}     color="green"  subLabel="Released after timeout" />
          <StatCard icon={Activity}    label="High / Critical"  value={highSeverity}       color="orange" subLabel="Elevated severity events" />
          <StatCard icon={TrendingUp}  label="Avg Threat Score" value={avgThreat}          color="purple" subLabel="Across all incidents" />
          <StatCard icon={Cpu}         label="System Status"    value="Online"             color="cyan"   subLabel="● All sensors nominal" />
        </section>

        {/* Two-column: tabs + sidebar */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr minmax(280px, 365px)', gap: '18px', alignItems: 'start' }}>

          {/* Left: Tabbed panel */}
          <div>
            <TabBar tabs={TABS} activeTab={activeTab} onTabChange={setActiveTab} />
            {activeTab === 'incidents' && <IncidentsTable incidents={incidents} onViewReport={handleViewReport} />}
            {activeTab === 'feed'      && <AttackFeed logs={attackLog} onClear={() => setAttackLog([])} />}
            {activeTab === 'overview'  && <IPOverview incidents={incidents} onViewReport={handleViewReport} />}
            {activeTab === 'analytics' && <AnalyticsTab incidents={incidents} />}
          </div>

          {/* Right: Simulator */}
          <AttackSimulator onTriggerWave={handleWave} onManualAttack={handleManual} isAttacking={isAttacking} />
        </div>
      </main>

      {/* Grid background */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', backgroundImage: `linear-gradient(rgba(59,130,246,0.025) 1px, transparent 1px),linear-gradient(90deg, rgba(59,130,246,0.025) 1px, transparent 1px)`, backgroundSize: '40px 40px' }} />

      {/* Report modal */}
      {modalIncident && (
        modalLoading ? (
          <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(6,11,20,0.85)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', border: '3px solid var(--border)', borderTopColor: 'var(--accent-blue)', animation: 'spin 0.9s linear infinite', margin: '0 auto 14px' }} />
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading report…</p>
            </div>
          </div>
        ) : (
          <IPReportModal incident={modalIncident} onClose={() => setModalIncident(null)} />
        )
      )}

      {/* Toast notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

function AppWithBoundary() {
  return (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}

export default AppWithBoundary;