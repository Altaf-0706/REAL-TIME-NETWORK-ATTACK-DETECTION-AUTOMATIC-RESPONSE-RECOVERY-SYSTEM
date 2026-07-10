import React, { useEffect, useRef, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Globe } from 'lucide-react';

// ── Severity config ─────────────────────────────────────────────────────────
const SEV_ORDER = ['Low', 'Medium', 'High', 'Critical'];
const SEV_COLOR = {
  Critical: { core: '#ff2255', glow: '#ff002280', ring: '#ff224488' },
  High:     { core: '#ff6a00', glow: '#ff6a0070', ring: '#ff6a0055' },
  Medium:   { core: '#f0c040', glow: '#f0c04060', ring: '#f0c04045' },
  Low:      { core: '#22dd88', glow: '#22dd8850', ring: '#22dd8838' },
};

function worstSeverity(incidents) {
  return incidents.reduce((worst, inc) =>
    SEV_ORDER.indexOf(inc.severity) > SEV_ORDER.indexOf(worst) ? inc.severity : worst
  , 'Low');
}

// ── Cluster incidents by approx location ────────────────────────────────────
function clusterIncidents(incidents) {
  const map = {};
  for (const inc of incidents) {
    const g = inc.geolocation;
    if (!g || (g.lat === 0 && g.lon === 0) || g.country === 'Private Network') continue;
    const key = `${(Math.round(g.lat * 4) / 4).toFixed(2)},${(Math.round(g.lon * 4) / 4).toFixed(2)}`;
    if (!map[key]) {
      map[key] = {
        lat: g.lat, lon: g.lon,
        city: g.city, country: g.country,
        regionName: g.regionName,
        countryCode: g.countryCode,
        isp: g.isp,
        incs: [],
      };
    }
    map[key].incs.push(inc);
  }
  return Object.values(map);
}

// ── Glowing circle marker factory ───────────────────────────────────────────
function makeGlowMarker(lat, lon, spot) {
  const sev   = worstSeverity(spot.incs);
  const col   = SEV_COLOR[sev];
  const count = spot.incs.length;
  const r     = Math.min(4 + Math.sqrt(count) * 2.2, 14);

  // Use DivIcon so we can apply CSS glow / pulse
  const size = (r + 10) * 2;
  const html = `
    <div class="ngm-dot ngm-dot--${sev.toLowerCase()}" style="
      width:${size}px; height:${size}px;
      position:relative; display:flex; align-items:center; justify-content:center;
    ">
      <!-- outer pulse ring -->
      <div class="ngm-ring" style="
        position:absolute; border-radius:50%;
        width:${size}px; height:${size}px;
        border: 1.5px solid ${col.ring};
        animation: ngmpulse 2s ease-out infinite;
      "></div>
      <!-- glow halo -->
      <div style="
        position:absolute; border-radius:50%;
        width:${(r + 6) * 2}px; height:${(r + 6) * 2}px;
        background:${col.glow};
        filter: blur(${r * 0.9}px);
      "></div>
      <!-- solid core -->
      <div style="
        position:absolute; border-radius:50%;
        width:${r * 2}px; height:${r * 2}px;
        background:${col.core};
        box-shadow: 0 0 ${r * 1.5}px ${r}px ${col.glow};
      "></div>
      <!-- bright centre -->
      <div style="
        position:absolute; border-radius:50%;
        width:${Math.max(3, r * 0.4)}px; height:${Math.max(3, r * 0.4)}px;
        background:rgba(255,255,255,0.9);
      "></div>
    </div>`;

  const icon = L.divIcon({
    html,
    className: '',
    iconSize:  [size, size],
    iconAnchor:[size / 2, size / 2],
  });

  const avgScore = Math.round(
    spot.incs.reduce((s, i) => s + (i.threatScore || 0), 0) / count
  );

  // Build severity badges for popup
  const sevBadges = SEV_ORDER.slice().reverse().map(sv => {
    const n = spot.incs.filter(i => i.severity === sv).length;
    if (!n) return '';
    const c = SEV_COLOR[sv].core;
    return `<span style="
      display:inline-flex;align-items:center;gap:3px;
      background:${c}22;border:1px solid ${c}55;
      border-radius:12px;padding:1px 7px;
      font-size:10px;font-weight:700;color:${c};margin-right:3px;
    ">${sv[0]}·${n}</span>`;
  }).join('');

  // Popup HTML matching the reference style
  const popupHtml = `
    <div style="
      min-width:210px; background:#0a141f;
      border:1px solid #1e3a5f; border-radius:8px;
      overflow:hidden; font-family:Inter,sans-serif;
    ">
      <div style="
        padding:8px 12px; border-bottom:1px solid #152a42;
        background:linear-gradient(90deg,#0d1e30,#071528);
      ">
        <div style="font-size:9px;font-weight:800;color:#4a90d9;letter-spacing:.14em;text-transform:uppercase;margin-bottom:3px;">
          📍 Location
        </div>
        <div style="font-size:13px;font-weight:700;color:#e2eaf5;line-height:1.3;">
          ${spot.city !== 'Unknown' ? spot.city + ', ' : ''}${spot.regionName !== 'Unknown' ? spot.regionName + ', ' : ''}${spot.country}
        </div>
        <div style="font-size:10px;color:#4a90d9;font-family:'JetBrains Mono',monospace;margin-top:2px;">
          ${spot.lat.toFixed(4)}°${spot.lat >= 0 ? 'N' : 'S'} &nbsp; ${Math.abs(spot.lon).toFixed(4)}°${spot.lon >= 0 ? 'E' : 'W'}
        </div>
      </div>
      <div style="padding:8px 12px;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">
          <div>
            <div style="font-size:9px;color:#445566;font-weight:600;text-transform:uppercase;letter-spacing:.1em;">Incidents</div>
            <div style="font-size:16px;font-weight:800;color:#e2eaf5;">${count}</div>
          </div>
          <div>
            <div style="font-size:9px;color:#445566;font-weight:600;text-transform:uppercase;letter-spacing:.1em;">Avg Score</div>
            <div style="font-size:16px;font-weight:800;color:${SEV_COLOR[sev].core};">${avgScore}</div>
          </div>
        </div>
        <div style="margin-bottom:6px;">${sevBadges}</div>
        <div style="font-size:9.5px;color:#334455;border-top:1px solid #152a42;padding-top:5px;margin-top:4px;">
          ISP: <span style="color:#4a6688;">${spot.isp !== 'Unknown' ? spot.isp : '—'}</span>
        </div>
      </div>
    </div>`;

  const marker = L.marker([lat, lon], { icon });
  marker.bindPopup(popupHtml, {
    maxWidth: 240,
    className: 'ngm-popup',
    closeButton: true,
  });
  return marker;
}

// ── CSS injected once ────────────────────────────────────────────────────────
const CSS = `
  @keyframes ngmpulse {
    0%   { transform: scale(0.7); opacity: 0.8; }
    100% { transform: scale(1.9); opacity: 0; }
  }
  .ngm-popup .leaflet-popup-content-wrapper {
    background: transparent !important;
    border: none !important;
    box-shadow: 0 8px 32px rgba(0,0,0,.7) !important;
    padding: 0 !important;
    border-radius: 8px !important;
  }
  .ngm-popup .leaflet-popup-content { margin: 0 !important; }
  .ngm-popup .leaflet-popup-tip-container { display: none; }
  .leaflet-container { font-family: Inter, sans-serif; }
  .leaflet-control-attribution { display: none; }
`;

let cssInjected = false;
function injectCSS() {
  if (cssInjected) return;
  const s = document.createElement('style');
  s.textContent = CSS;
  document.head.appendChild(s);
  cssInjected = true;
}

// ── Main component ───────────────────────────────────────────────────────────
export default function WorldAttackMap({ incidents }) {
  const mapRef      = useRef(null);
  const leafletRef  = useRef(null);
  const layerRef    = useRef(null);

  const spots = useMemo(() => clusterIncidents(incidents), [incidents]);

  // ── Tile URL helpers ───────────────────────────────────────────────────────
  const getTileUrl = () => {
    const theme = document.documentElement.getAttribute('data-theme');
    return theme === 'light'
      ? 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
  };

  const tileRef = useRef(null);

  // ── Init map once ──────────────────────────────────────────────────────────
  useEffect(() => {
    injectCSS();
    if (!mapRef.current || leafletRef.current) return;

    const map = L.map(mapRef.current, {
      center: [20, 10],
      zoom: 2,
      minZoom: 2,
      maxZoom: 10,
      zoomControl: true,
      attributionControl: false,
      scrollWheelZoom: true,
    });

    // Theme-aware CartoDB tiles — free, no API key
    tileRef.current = L.tileLayer(getTileUrl(), { subdomains: 'abcd', maxZoom: 19 }).addTo(map);

    leafletRef.current = map;
    layerRef.current   = L.layerGroup().addTo(map);

    // Watch for theme changes and swap tiles
    const observer = new MutationObserver(() => {
      if (tileRef.current) tileRef.current.setUrl(getTileUrl());
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    return () => {
      observer.disconnect();
      map.remove();
      leafletRef.current = null;
      layerRef.current   = null;
    };
  }, []);

  // ── Update markers when incidents change ───────────────────────────────────
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.clearLayers();
    spots.forEach(spot => {
      makeGlowMarker(spot.lat, spot.lon, spot).addTo(layer);
    });
  }, [spots]);

  const geoCount = spots.length;

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        padding: '12px 18px', borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Globe size={14} color="var(--accent-blue)" />
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Global Attack Origins
          </span>
          <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
            — {geoCount} cluster{geoCount !== 1 ? 's' : ''} · click dot for details
          </span>
        </div>
        {/* Legend */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          {['Critical','High','Medium','Low'].map(s => (
            <span key={s} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.65rem', color: 'var(--text-muted)' }}>
              <span style={{
                width: 8, height: 8, borderRadius: '50%',
                background: SEV_COLOR[s].core,
                display: 'inline-block',
                boxShadow: `0 0 6px 2px ${SEV_COLOR[s].glow}`,
              }} />
              {s}
            </span>
          ))}
        </div>
      </div>

      {/* Map container */}
      <div style={{ position: 'relative', height: 440 }}>
        <div ref={mapRef} style={{ width: '100%', height: '100%' }} />

        {/* Empty state overlay */}
        {geoCount === 0 && (
          <div style={{
            position: 'absolute', inset: 0, zIndex: 1000,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            pointerEvents: 'none',
            background: 'rgba(4,9,15,0.6)',
          }}>
            <div style={{ textAlign: 'center' }}>
              <Globe size={32} color="var(--text-muted)" style={{ display: 'block', margin: '0 auto 10px' }} />
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: 0 }}>
                No geolocated attacks yet
              </p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', margin: '4px 0 0', opacity: 0.6 }}>
                Launch a wave with public IPs to populate the map
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
