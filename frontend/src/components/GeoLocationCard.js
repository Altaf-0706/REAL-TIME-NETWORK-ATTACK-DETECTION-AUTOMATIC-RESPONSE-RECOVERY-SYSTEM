import React from 'react';
import { MapPin, Wifi, Globe, Clock, Building2 } from 'lucide-react';

const FLAG_URL = (code) =>
  `https://flagcdn.com/48x36/${(code || 'un').toLowerCase()}.png`;

const Row = ({ icon: Icon, label, value, mono }) => (
  <div style={{
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    padding: '10px 0',
    borderBottom: '1px solid rgba(30,47,72,0.6)',
  }}>
    <div style={{
      width: 28, height: 28, borderRadius: 6,
      background: 'rgba(59,130,246,0.1)',
      border: '1px solid rgba(59,130,246,0.2)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
    }}>
      <Icon size={13} color="var(--accent-blue)" />
    </div>
    <div>
      <p style={{ margin: 0, fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</p>
      <p style={{
        margin: '2px 0 0', fontSize: '0.85rem',
        fontFamily: mono ? "'JetBrains Mono', monospace" : 'inherit',
        color: 'var(--text-primary)', fontWeight: 500,
      }}>
        {value || 'Unknown'}
      </p>
    </div>
  </div>
);

const GeoLocationCard = ({ geo = {} }) => {
  const { country, countryCode, regionName, city, isp, org, lat, lon, timezone } = geo;

  return (
    <div style={{
      background: 'var(--bg-secondary)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-md)',
      padding: '16px 20px',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
        <img
          src={FLAG_URL(countryCode)}
          alt={country}
          style={{ width: 32, height: 24, borderRadius: 3, objectFit: 'cover', border: '1px solid var(--border)' }}
          onError={e => { e.target.style.display = 'none'; }}
        />
        <div>
          <p style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            {city || 'Unknown'}, {country || 'Unknown'}
          </p>
          <p style={{ margin: 0, fontSize: '0.7rem', color: 'var(--text-muted)' }}>{regionName}</p>
        </div>
      </div>

      <Row icon={MapPin}   label="Coordinates" value={lat && lon ? `${lat.toFixed(4)}, ${lon.toFixed(4)}` : 'N/A'} mono />
      <Row icon={Wifi}     label="ISP"         value={isp} />
      <Row icon={Building2}label="Organisation" value={org} />
      <Row icon={Globe}    label="Country Code" value={countryCode} mono />
      <Row icon={Clock}    label="Timezone"    value={timezone} />
    </div>
  );
};

export default GeoLocationCard;
