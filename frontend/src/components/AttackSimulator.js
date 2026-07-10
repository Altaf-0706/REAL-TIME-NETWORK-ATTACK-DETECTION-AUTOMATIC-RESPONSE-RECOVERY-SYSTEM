import React, { useState } from 'react';
import { Zap, RefreshCw, Target, Radio, Clock } from 'lucide-react';

const BLOCK_DURATIONS = [
  { label: '1 min',  value: 60    },
  { label: '5 min',  value: 300   },
  { label: '30 min', value: 1800  },
  { label: '1 hr',   value: 3600  },
  { label: '∞ Perm', value: 99999 },
];

const ATTACKER_PROFILES = [
  { name: 'Script Kiddie', ip: '185.220.101.33', defaultPackets: 60 },
  { name: 'APT28 (State-Sponsored)', ip: '91.108.4.200', defaultPackets: 150 },
  { name: 'DDoS Botnet Node', ip: '104.21.14.88', defaultPackets: 500 },
  { name: 'Tor Exit Node', ip: '5.188.96.11', defaultPackets: 250 },
  { name: 'Custom IP...', ip: '', defaultPackets: 150 }
];

const inputStyle = {
  padding: '9px 14px', background: 'var(--bg-secondary)',
  border: '1px solid var(--border-bright)', borderRadius: 'var(--radius-sm)',
  color: 'var(--text-primary)', fontSize: '0.875rem', outline: 'none', fontFamily: 'inherit',
  transition: 'border-color 0.2s',
};

const selectStyle = {
  ...inputStyle,
  cursor: 'pointer',
  paddingRight: '24px',
};

const AttackSimulator = ({ onTriggerWave, onManualAttack, isAttacking }) => {
  const [profileIndex,   setProfileIndex]   = useState(0);
  const [customIp,       setCustomIp]       = useState(ATTACKER_PROFILES[0].ip);
  const [customCount,    setCustomCount]    = useState(ATTACKER_PROFILES[0].defaultPackets);
  const [blockDuration,  setBlockDuration]  = useState(300);

  const handleProfileChange = (e) => {
    const idx = parseInt(e.target.value);
    setProfileIndex(idx);
    const profile = ATTACKER_PROFILES[idx];
    if (profile.ip !== '') {
      setCustomIp(profile.ip);
    } else {
      setCustomIp('');
    }
    setCustomCount(profile.defaultPackets);
  };

  const isCustomIp = ATTACKER_PROFILES[profileIndex].ip === '';

  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>

      {/* Header */}
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', background: 'linear-gradient(90deg, rgba(239,68,68,0.08) 0%, transparent 100%)', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{ width: 30, height: 30, borderRadius: 'var(--radius-sm)', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Radio size={15} color="#ef4444" />
        </div>
        <div>
          <h3 style={{ fontSize: '0.93rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>Attack Simulator</h3>
          <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', margin: 0 }}>Red Team Testing Console</p>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: isAttacking ? '#ef4444' : '#22c55e', animation: isAttacking ? 'pulse-dot 1s ease infinite' : 'none', display: 'inline-block' }} />
          <span style={{ fontSize: '0.68rem', color: isAttacking ? '#ef4444' : '#22c55e', fontWeight: 600 }}>
            {isAttacking ? 'ATTACKING' : 'STANDBY'}
          </span>
        </div>
      </div>

      <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>

        {/* Block Duration selector */}
        <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '12px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '10px' }}>
            <Clock size={13} color="var(--accent-orange)" />
            <span style={{ fontSize: '0.77rem', fontWeight: 700, color: 'var(--text-primary)' }}>Block Duration</span>
          </div>
          <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
            {BLOCK_DURATIONS.map(d => (
              <button key={d.value} onClick={() => setBlockDuration(d.value)} style={{
                padding: '4px 10px', borderRadius: 'var(--radius-sm)', border: 'none', cursor: 'pointer', fontFamily: 'inherit',
                background: blockDuration === d.value ? 'linear-gradient(135deg, var(--accent-orange), #b45309)' : 'var(--bg-card)',
                color: blockDuration === d.value ? '#fff' : 'var(--text-secondary)',
                fontSize: '0.72rem', fontWeight: blockDuration === d.value ? 700 : 500,
                border: blockDuration === d.value ? 'none' : '1px solid var(--border)',
                transition: 'all 0.15s',
                boxShadow: blockDuration === d.value ? '0 0 10px rgba(249,115,22,0.4)' : 'none',
              }}>
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Wave attack */}
        <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '14px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <p style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 3px' }}>Randomized Attack Wave</p>
              <p style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', margin: 0 }}>8–15 attackers, random IPs &amp; packets (100–400)</p>
            </div>
            <button onClick={() => onTriggerWave(blockDuration)} disabled={isAttacking} style={{
              display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '8px 18px',
              background: isAttacking ? 'var(--bg-hover)' : 'linear-gradient(135deg, #dc2626, #991b1b)',
              border: isAttacking ? '1px solid var(--border)' : '1px solid rgba(239,68,68,0.5)',
              borderRadius: 'var(--radius-sm)', color: isAttacking ? 'var(--text-muted)' : 'white',
              fontSize: '0.84rem', fontWeight: 600, cursor: isAttacking ? 'not-allowed' : 'pointer',
              boxShadow: isAttacking ? 'none' : '0 4px 12px rgba(220,38,38,0.4)', whiteSpace: 'nowrap',
              transition: 'all 0.2s', fontFamily: 'inherit',
            }}>
              {isAttacking
                ? <><RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} /> Simulating…</>
                : <><Zap size={14} /> Launch Wave</>}
            </button>
          </div>
        </div>

        {/* Manual attack */}
        <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '14px 16px' }}>
          <p style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 10px' }}>Manual Attack Injection</p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '0.67rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Attacker Profile</label>
              <select value={profileIndex} onChange={handleProfileChange} style={{ ...selectStyle, width: '168px' }}>
                {ATTACKER_PROFILES.map((p, idx) => (
                  <option key={idx} value={idx}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '0.67rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Target IP</label>
              <input type="text" placeholder="e.g. 10.0.0.1" value={customIp} onChange={e => setCustomIp(e.target.value)}
                disabled={!isCustomIp}
                style={{
                  ...inputStyle,
                  width: '140px',
                  opacity: isCustomIp ? 1 : 0.6,
                  cursor: isCustomIp ? 'text' : 'not-allowed',
                  borderColor: isCustomIp ? 'var(--border-bright)' : 'var(--border)'
                }}
                onFocus={e => { if (isCustomIp) e.target.style.borderColor = 'var(--accent-purple)'; }}
                onBlur={e => { if (isCustomIp) e.target.style.borderColor = 'var(--border-bright)'; }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '0.67rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Packets</label>
              <input type="number" placeholder="150" value={customCount} onChange={e => setCustomCount(e.target.value)}
                style={{ ...inputStyle, width: '70px' }}
                onFocus={e => e.target.style.borderColor = 'var(--accent-purple)'}
                onBlur={e => e.target.style.borderColor = 'var(--border-bright)'}
              />
            </div>
            <button onClick={() => {
              const ipToInject = customIp.trim();
              if (!ipToInject) return;
              onManualAttack(ipToInject, Number(customCount), blockDuration);
            }} style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '9px 16px',
              background: 'linear-gradient(135deg, #7c3aed, #5b21b6)', border: '1px solid rgba(139,92,246,0.4)',
              borderRadius: 'var(--radius-sm)', color: 'white', fontSize: '0.84rem', fontWeight: 600,
              cursor: 'pointer', boxShadow: '0 4px 12px rgba(124,58,237,0.4)', transition: 'all 0.2s', fontFamily: 'inherit',
            }}>
              <Target size={14} /> Inject
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AttackSimulator;
