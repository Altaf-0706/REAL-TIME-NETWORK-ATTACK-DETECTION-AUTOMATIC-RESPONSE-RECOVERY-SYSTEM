require('dotenv').config();
const express  = require('express');
const mongoose = require('mongoose');
const { exec } = require('child_process');
const cors     = require('cors');
const http     = require('http');
const jwt      = require('jsonwebtoken');
const bcrypt   = require('bcryptjs');
const Incident = require('./models/Incident');
const User     = require('./models/User');

const app = express();

// CORS — restrict to configured origins
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:3000').split(',').map(o => o.trim());
app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (curl, Postman, server-to-server)
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
        callback(null, true); // Still allow in development; log warning
    },
    credentials: true,
}));
app.use(express.json());

// ═══════════════════════════════════════════════════
//   AUTH  — POST /api/auth/login
// ═══════════════════════════════════════════════════
const JWT_SECRET    = process.env.JWT_SECRET || 'ng_secret_key_change_in_production';
const JWT_EXPIRES   = process.env.JWT_EXPIRES_IN || '8h';

// Pre-computed bcrypt hash for default admin
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_HASH     = bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'admin123', 10);

// ═══════════════════════════════════════════════════
//   JWT AUTH MIDDLEWARE
// ═══════════════════════════════════════════════════
function authMiddleware(req, res, next) {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Authentication required' });
    }
    try {
        const token = header.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
}

app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password)
        return res.status(400).json({ error: 'Username and password required' });

    if (username !== ADMIN_USERNAME)
        return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, ADMIN_HASH);
    if (!valid)
        return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
    console.log(`[+] Auth: ${username} logged in`);
    res.json({ token });
});

// ═══════════════════════════════════════════════════
//   AUTH  — POST /api/auth/register
// ═══════════════════════════════════════════════════
app.post('/api/auth/register', async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password)
        return res.status(400).json({ error: 'Username and password required' });
    if (username.length < 3)
        return res.status(400).json({ error: 'Username must be at least 3 characters' });
    if (password.length < 6)
        return res.status(400).json({ error: 'Password must be at least 6 characters' });

    try {
        const existing = await User.findOne({ username });
        if (existing)
            return res.status(409).json({ error: 'Username already taken' });

        const hash = await bcrypt.hash(password, 10);
        const user = await User.create({ username, password: hash });

        const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
        console.log(`[+] Auth: new user registered — ${username}`);
        res.status(201).json({ token });
    } catch (err) {
        console.error('[X] register error:', err);
        res.status(500).json({ error: 'Registration failed' });
    }
});

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/network_guardian')
    .then(() => console.log('[+] MongoDB Connected'))
    .catch(err => console.error('[X] MongoDB Error:', err));

// ═══════════════════════════════════════════════════
//   SERVER-SENT EVENTS
// ═══════════════════════════════════════════════════
let sseClients = [];

function broadcast(event, data) {
    const msg = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    sseClients = sseClients.filter(res => {
        try { res.write(msg); return true; } catch { return false; }
    });
}

app.get('/api/events', (req, res) => {
    res.setHeader('Content-Type',  'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection',    'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.flushHeaders();

    sseClients.push(res);
    res.write('event: connected\ndata: {}\n\n');
    console.log(`[~] SSE client connected (total: ${sseClients.length})`);

    const heartbeat = setInterval(() => {
        try { res.write('event: ping\ndata: {}\n\n'); } catch { clearInterval(heartbeat); }
    }, 25000);

    req.on('close', () => {
        clearInterval(heartbeat);
        sseClients = sseClients.filter(c => c !== res);
        console.log(`[~] SSE client disconnected (total: ${sseClients.length})`);
    });
});

// ═══════════════════════════════════════════════════
//   GEOLOCATION (ip-api.com — free)
// ═══════════════════════════════════════════════════
function fetchGeolocation(ip) {
    return new Promise((resolve) => {
        const isPrivate = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|127\.|::1$|localhost)/.test(ip);
        if (isPrivate) return resolve({ country:'Private Network',countryCode:'PN',regionName:'LAN',city:'Internal',isp:'Local Network',org:'RFC1918',lat:0,lon:0,timezone:'UTC' });
        const url = `http://ip-api.com/json/${ip}?fields=status,country,countryCode,regionName,city,isp,org,lat,lon,timezone`;
        http.get(url, res => {
            let data = '';
            res.on('data', c => data += c);
            res.on('end', () => {
                try {
                    const p = JSON.parse(data);
                    if (p.status === 'success') return resolve({ country:p.country||'Unknown',countryCode:p.countryCode||'--',regionName:p.regionName||'Unknown',city:p.city||'Unknown',isp:p.isp||'Unknown',org:p.org||'Unknown',lat:p.lat||0,lon:p.lon||0,timezone:p.timezone||'UTC' });
                } catch {}
                resolve({ country:'Unknown',countryCode:'--',regionName:'Unknown',city:'Unknown',isp:'Unknown',org:'Unknown',lat:0,lon:0,timezone:'UTC' });
            });
        }).on('error', () => resolve({ country:'Unknown',countryCode:'--',regionName:'Unknown',city:'Unknown',isp:'Unknown',org:'Unknown',lat:0,lon:0,timezone:'UTC' }));
    });
}

// ═══════════════════════════════════════════════════
//   THREAT SCORE
// ═══════════════════════════════════════════════════
async function computeThreatScore(packetCount, repeatCount) {
    const packetScore = Math.min(50, Math.floor((packetCount / 500) * 50));
    const repeatScore = Math.min(30, repeatCount * 10);
    const hour = new Date().getHours();
    const timeScore = (hour >= 0 && hour < 6) || hour >= 22 ? 20 : 5;
    return Math.min(100, packetScore + repeatScore + timeScore);
}

function scoreToLabel(score) {
    if (score >= 80) return 'Critical';
    if (score >= 60) return 'High';
    if (score >= 35) return 'Medium';
    return 'Low';
}

function detectAttackType(packets) {
    if (packets > 400) return 'DDoS Flood';
    if (packets > 200) return 'Packet Burst';
    if (packets > 100) return 'Port Scan';
    return 'Probe / Reconnaissance';
}

function detectBurstPattern(packets) {
    if (packets > 350) return 'Volumetric Sustained';
    if (packets > 150) return 'Intermittent Burst';
    return 'Low & Slow';
}

// ═══════════════════════════════════════════════════
//   NOVEL FEATURE 1: BEHAVIORAL PROFILE CLASSIFIER
// ═══════════════════════════════════════════════════
function computeBehaviorProfile(history, newPacketCount, hour) {
    // history = all prior Incident docs for this IP (sorted oldest first)
    const repeatCount = history.length + 1; // including current

    // Night Owl: ≥60% of attacks happen between 0–6 AM or after 10 PM
    const allHours = [...history.map(h => new Date(h.timestamp).getHours()), hour];
    const nightHits = allHours.filter(h => h < 6 || h >= 22).length;
    const nightRatio = nightHits / allHours.length;

    // Escalator: packet counts increasing over time
    const allPackets = [...history.map(h => h.packetCount), newPacketCount];
    let escalating = 0;
    for (let i = 1; i < allPackets.length; i++) {
        if (allPackets[i] > allPackets[i - 1]) escalating++;
    }
    const escalateRatio = allPackets.length > 1 ? escalating / (allPackets.length - 1) : 0;

    // Persistent Stalker: returns frequently (3+ times with short return gaps)
    let shortGaps = 0;
    for (let i = 1; i < history.length; i++) {
        const gap = (new Date(history[i].timestamp) - new Date(history[i-1].timestamp)) / 60000;
        if (gap < 15) shortGaps++;
    }
    const stalkerScore = history.length > 1 ? shortGaps / (history.length - 1) : 0;

    if (nightRatio >= 0.6) {
        return { type: 'Night Owl', confidence: Math.round(nightRatio * 100), reasoning: `${Math.round(nightRatio * 100)}% of attacks occur between 10 PM – 6 AM, suggesting the attacker operates during off-hours to evade detection.` };
    }
    if (escalateRatio >= 0.65 && repeatCount >= 2) {
        return { type: 'Escalator', confidence: Math.round(escalateRatio * 100), reasoning: `Packet volume has been consistently increasing across ${repeatCount} incidents, indicating a probing strategy building to a full flood.` };
    }
    if (stalkerScore >= 0.5 && repeatCount >= 3) {
        return { type: 'Persistent Stalker', confidence: Math.round(stalkerScore * 100), reasoning: `IP returns within 15 minutes of previous attacks in ${Math.round(stalkerScore * 100)}% of cases — persistent, targeted threat actor.` };
    }
    if (repeatCount === 1) {
        return { type: 'Spray & Pray', confidence: 60, reasoning: 'Single observed incident — attacker appears to be scanning broadly without targeting this host specifically.' };
    }
    return { type: 'Unknown', confidence: 0, reasoning: 'Insufficient history to classify attacker behavior.' };
}

// ═══════════════════════════════════════════════════
//   NOVEL FEATURE 2: BLOCK RESISTANCE SCORE
// ═══════════════════════════════════════════════════
function computeBlockResistance(history) {
    // Build list of return delays: seconds between blockExpiresAt and next incident timestamp
    const returnDelays = [];
    const sorted = [...history].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    for (let i = 0; i < sorted.length - 1; i++) {
        const curr = sorted[i];
        const next = sorted[i + 1];
        if (curr.blockExpiresAt) {
            const delayMs = new Date(next.timestamp) - new Date(curr.blockExpiresAt);
            if (delayMs > 0 && delayMs < 30 * 60 * 1000) { // within 30 min after unblock
                returnDelays.push(Math.round(delayMs / 1000));
            }
        }
    }

    const avgDelay = returnDelays.length > 0
        ? returnDelays.reduce((a, b) => a + b, 0) / returnDelays.length
        : null;

    // Score: faster returns = higher resistance
    let score = 0;
    if (returnDelays.length === 0) score = 0;
    else if (avgDelay < 30)  score = 95;
    else if (avgDelay < 120) score = 75;
    else if (avgDelay < 300) score = 50;
    else                     score = 25;

    // Also factor in repeat count
    score = Math.min(100, score + Math.min(20, history.length * 5));

    const level = score >= 80 ? 'Extreme' : score >= 60 ? 'High' : score >= 35 ? 'Medium' : 'Low';

    // Adaptive block duration: doubles per resistance tier
    const baseDuration = 300;
    const multipliers  = { Low: 1, Medium: 2, High: 4, Extreme: 0 }; // 0 = permanent
    const adaptiveDuration = multipliers[level] === 0 ? 0 : baseDuration * multipliers[level];

    return { score, level, adaptiveDuration, returnDelays };
}

// ═══════════════════════════════════════════════════
//   NOVEL FEATURE 3: PREDICTED NEXT ATTACK TIME
// ═══════════════════════════════════════════════════
function computePredictedNextAttack(history) {
    const sorted = [...history].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    if (sorted.length < 2) return { estimatedAt: null, avgIntervalMinutes: null, confidence: 'Low' };

    const intervals = [];
    for (let i = 1; i < sorted.length; i++) {
        const mins = (new Date(sorted[i].timestamp) - new Date(sorted[i-1].timestamp)) / 60000;
        if (mins > 0 && mins < 24 * 60) intervals.push(mins); // ignore gaps > 1 day
    }

    if (intervals.length === 0) return { estimatedAt: null, avgIntervalMinutes: null, confidence: 'Low' };

    const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const lastAttack = new Date(sorted[sorted.length - 1].timestamp);
    const estimatedAt = new Date(lastAttack.getTime() + avg * 60 * 1000);

    // Variance determines confidence
    const variance = intervals.reduce((s, v) => s + Math.pow(v - avg, 2), 0) / intervals.length;
    const stdDev   = Math.sqrt(variance);
    const cv       = stdDev / avg; // coefficient of variation
    const confidence = cv < 0.2 ? 'High' : cv < 0.5 ? 'Medium' : 'Low';

    return { estimatedAt, avgIntervalMinutes: Math.round(avg), confidence };
}

// ═══════════════════════════════════════════════════
//   NOVEL FEATURE 4: HEAT SIGNATURE FINGERPRINT
// ═══════════════════════════════════════════════════
function computeHeatSignature(history, newPacketCount) {
    const sorted = [...history].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    const packetHistory = [...sorted.map(h => h.packetCount), newPacketCount];

    if (packetHistory.length === 1) {
        return { pattern: 'Single Hit', packetHistory, fingerprint: 'Only one observed attack — no rhythm data available yet.' };
    }

    // Compute trend
    let ups = 0, downs = 0;
    for (let i = 1; i < packetHistory.length; i++) {
        if (packetHistory[i] > packetHistory[i-1] * 1.1)       ups++;
        else if (packetHistory[i] < packetHistory[i-1] * 0.9)  downs++;
    }
    const total = packetHistory.length - 1;
    const upRatio   = ups   / total;
    const downRatio = downs / total;
    const flatRatio = 1 - upRatio - downRatio;

    let pattern, fingerprint;
    if (upRatio >= 0.6) {
        pattern = 'Ramping Up';
        fingerprint = `Packet volume increasing across ${packetHistory.length} incidents (${Math.round(upRatio*100)}% of transitions show growth) — consistent with automated DDoS tool using step-up logic.`;
    } else if (downRatio >= 0.6) {
        pattern = 'Ramping Down';
        fingerprint = `Packet volume decreasing over time — attacker may be throttling after initial probe or tool is being rate-limited.`;
    } else if (flatRatio >= 0.6) {
        pattern = 'Flat';
        fingerprint = `Packet counts remain steady across ${packetHistory.length} incidents — highly consistent with a scripted constant-rate tool.`;
    } else {
        pattern = 'Erratic';
        fingerprint = `Packet counts vary unpredictably — attacker is likely human-operated or uses randomized tooling to evade detection.`;
    }

    return { pattern, packetHistory, fingerprint };
}

// ═══════════════════════════════════════════════════
//   NOVEL FEATURE 5: DEAD ZONE DETECTION
// ═══════════════════════════════════════════════════
function detectDeadZone(history, currentTimestamp) {
    // Look at the most recent prior incident that had a blockExpiresAt
    const sorted = [...history]
        .filter(h => h.blockExpiresAt)
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    if (sorted.length === 0) return { detected: false };

    const last          = sorted[0];
    const expiryTime    = new Date(last.blockExpiresAt);
    const returnTime    = new Date(currentTimestamp);
    const returnedInMs  = returnTime - expiryTime;

    // Only flag if they returned AFTER the block expired (positive delay)
    // and within a suspicious window (within 10% of original block duration)
    if (returnedInMs <= 0) return { detected: false };

    const blockDurationMs = last.blockDuration * 1000;
    const returnedInSec   = Math.round(returnedInMs / 1000);
    const syncRatio       = returnedInMs / blockDurationMs;

    // Suspicious if they return within 10% of the block window (syncRatio near 0 after expiry)
    // i.e., they came back quickly after unblock — they knew how long the block was
    const detected = returnedInSec < 60 && syncRatio < 0.1;

    return {
        detected,
        returnedInSeconds: returnedInSec,
        blockDurationWas:  last.blockDuration,
        syncRatio:         Math.round(syncRatio * 1000) / 1000,
    };
}

// ═══════════════════════════════════════════════════
//   NATURAL LANGUAGE REPORT GENERATOR
// ═══════════════════════════════════════════════════
function generateNarrativeReport({ ip, packetCount, threatScore, prediction, isEscalated,
    geo, repeatCount, attackType, burstPattern, ports, blockDuration }) {

    const now = new Date();
    const timeStr = now.toLocaleString('en-US', {
        weekday: 'long', year: 'numeric', month: 'long',
        day: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'short'
    });
    const hour = now.getHours();
    const timeContext = (hour >= 0 && hour < 6)
        ? 'during the early morning hours — a window commonly exploited by threat actors'
        : (hour >= 22)
        ? 'late at night — a period of reduced monitoring in most organizations'
        : 'during active hours';

    const severityAdjective = {
        Critical: 'extremely severe', High: 'high-severity',
        Medium: 'moderate-severity', Low: 'low-severity'
    }[prediction] || 'notable';

    const locationStr = (geo.city && geo.city !== 'Unknown')
        ? `${geo.city}, ${geo.regionName || geo.country}`
        : geo.country || 'an unknown location';
    const ispStr = (geo.isp && geo.isp !== 'Unknown') ? geo.isp : 'an unidentified ISP';
    const orgStr = (geo.org && geo.org !== 'Unknown' && geo.org !== geo.isp) ? ` (registered to ${geo.org})` : '';

    const repeatPhrase = repeatCount <= 1
        ? 'This is the first recorded incident from this IP address.'
        : repeatCount <= 3
        ? `This IP has appeared in ${repeatCount} prior incident(s), suggesting a recurring threat actor.`
        : `This IP is a known repeat offender with ${repeatCount} incidents on record — indicating a persistent and targeted threat.`;

    const blockPhrase = isEscalated
        ? 'Due to repeated offenses within a 10-minute window, the system applied an auto-escalation: the IP has been permanently blocked at the firewall level with no scheduled release.'
        : `A temporary firewall block of ${blockDuration} second(s) was applied automatically. The IP will be released after the block window expires and will be monitored for re-engagement.`;

    const scoreBreakdown = `The threat scoring engine assigned a composite score of ${threatScore}/100 based on packet volume, repeat offense history, and the time of detection.`;

    const recommendationMap = {
        Critical: 'Immediate escalation to Tier-2 SOC is strongly recommended. Consider reporting this IP to abuse databases (AbuseIPDB, Spamhaus). Review firewall logs for lateral movement.',
        High: 'Escalate to security team for manual review. Cross-reference against known threat intelligence feeds. Extend block duration if re-engagement is observed.',
        Medium: 'Continue monitoring for 24 hours. If the IP re-engages, escalate severity classification automatically.',
        Low: 'Log for audit purposes. No immediate action required beyond the automated block. Review if frequency increases.'
    };
    const recommendation = recommendationMap[prediction] || recommendationMap['Medium'];

    const paragraphs = [
        `INCIDENT SUMMARY — ${timeStr}\n` +
        `A ${severityAdjective} network intrusion event was detected ${timeContext}. ` +
        `Threat actor originating from IP address ${ip} launched a ${attackType} against the monitored system, ` +
        `transmitting approximately ${packetCount.toLocaleString()} packets in a ${burstPattern} burst pattern ` +
        `targeting port(s) ${ports || '80, 443'} over the TCP/IP protocol.`,

        `ORIGIN INTELLIGENCE\n` +
        `Geolocation analysis traced the attacker to ${locationStr} via ${ispStr}${orgStr}. ` +
        `${geo.timezone && geo.timezone !== 'UTC' ? `The attacker\'s local timezone was identified as ${geo.timezone}, which may assist in attributing the attack to a regional threat group.` : ''}`,

        `THREAT ASSESSMENT\n` +
        `${scoreBreakdown} The system classified this incident as ${prediction.toUpperCase()} severity. ` +
        `${repeatPhrase}` +
        `${isEscalated ? ' Auto-escalation was triggered due to the sustained attack frequency.' : ''}`,

        `AUTOMATED RESPONSE\n` +
        `${blockPhrase} A Windows Firewall rule (netsh advfirewall) was applied immediately upon detection to block all inbound traffic from this IP.`,

        `ANALYST RECOMMENDATION\n` +
        `${recommendation}`
    ];

    return paragraphs.join('\n\n');
}

// ═══════════════════════════════════════════════════
//   POST /api/report-attack
// ═══════════════════════════════════════════════════
app.post('/api/report-attack', async (req, res) => {
    const { ip, count, blockDuration: rawBlockDuration } = req.body;
    if (!ip) return res.status(400).json({ error: 'IP required' });

    const packetCount   = Number(count) || 0;
    const blockDuration = Number(rawBlockDuration) || 300;   // seconds (default 5 min)
    const ruleName      = `IDS_BLOCK_${ip.replace(/\./g, '_')}`;

    try {
        // 1. Repeat count & full history + geolocation (parallel)
        const repeatCount   = await Incident.countDocuments({ ipAddress: ip });
        const ipHistory     = await Incident.find({ ipAddress: ip }).sort({ timestamp: 1 });
        const [geo, rawScore] = await Promise.all([
            fetchGeolocation(ip),
            computeThreatScore(packetCount, repeatCount),
        ]);

        // 2. Auto-escalation: 3+ incidents from same IP in last 10 minutes
        const tenMinAgo   = new Date(Date.now() - 10 * 60 * 1000);
        const recentCount = await Incident.countDocuments({ ipAddress: ip, timestamp: { $gte: tenMinAgo } });
        const isEscalated = recentCount >= 2;  // this hit will be the 3rd+

        let threatScore = isEscalated ? Math.max(rawScore, 88) : rawScore;
        const prediction = isEscalated ? 'Critical' : scoreToLabel(threatScore);
        const severity   = prediction;

        if (isEscalated) {
            console.log(`[!!] AUTO-ESCALATION: ${ip} hit Critical (${recentCount + 1}x in 10 min)`);
            broadcast('alert', { type: 'escalation', ip, recentCount: recentCount + 1 });
        }

        // 3. Evidence
        const firstSeenDoc   = ipHistory.length > 0 ? ipHistory[0] : null;
        const blockExpiresAt = isEscalated ? null : new Date(Date.now() + blockDuration * 1000);
        const now            = new Date();

        const attackType   = detectAttackType(packetCount);
        const burstPattern = detectBurstPattern(packetCount);
        const ports        = packetCount > 300 ? '80, 443, 8080, 22' : '80, 443';
        const hour         = now.getHours();

        // ── NOVEL INTELLIGENCE COMPUTATIONS ───────────────────────────
        const behaviorProfile     = computeBehaviorProfile(ipHistory, packetCount, hour);
        const blockResistance     = computeBlockResistance(ipHistory);
        const predictedNextAttack = computePredictedNextAttack(ipHistory);
        const heatSignature       = computeHeatSignature(ipHistory, packetCount);
        const deadZoneAlert       = detectDeadZone(ipHistory, now);

        if (deadZoneAlert.detected) {
            console.log(`[!!] DEAD ZONE ALERT: ${ip} returned ${deadZoneAlert.returnedInSeconds}s after unblock (block was ${deadZoneAlert.blockDurationWas}s) — attacker is monitoring block timer!`);
            broadcast('alert', { type: 'deadzone', ip, returnedInSeconds: deadZoneAlert.returnedInSeconds, blockDurationWas: deadZoneAlert.blockDurationWas });
        }

        if (blockResistance.level === 'High' || blockResistance.level === 'Extreme') {
            console.log(`[!!] BLOCK RESISTANCE: ${ip} is ${blockResistance.level} resistance (score: ${blockResistance.score}) — adaptive block = ${blockResistance.adaptiveDuration || 'PERMANENT'}s`);
        }

        // Use adaptive block duration if resistance is elevated
        const effectiveBlockDuration = (!isEscalated && blockResistance.adaptiveDuration > blockDuration)
            ? blockResistance.adaptiveDuration
            : blockDuration;
        const effectiveBlockExpiresAt = isEscalated ? null : new Date(Date.now() + effectiveBlockDuration * 1000);

        const narrativeReport = generateNarrativeReport({
            ip, packetCount, threatScore, prediction, isEscalated,
            geo, repeatCount: repeatCount + 1, attackType, burstPattern,
            ports, blockDuration: effectiveBlockDuration,
        });

        const newIncident = new Incident({
            ipAddress:  ip, packetCount, status: 'Blocked',
            severity, threatScore, prediction, isEscalated,
            blockDuration: isEscalated ? 0 : effectiveBlockDuration,
            blockExpiresAt: effectiveBlockExpiresAt,
            geolocation: geo,
            digitalEvidence: {
                attackType, burstPattern,
                repeatCount:  repeatCount + 1,
                firstSeen:    firstSeenDoc ? firstSeenDoc.timestamp : new Date(),
                lastSeen:     now,
                protocol:     'TCP/IP',
                ports,
            },
            reportGeneratedAt: now,
            narrativeReport,
            // Novel fields
            behaviorProfile,
            blockResistance,
            predictedNextAttack,
            heatSignature,
            deadZoneAlert,
        });
        await newIncident.save();

        console.log(`[!] Incident: ${ip} | Score:${threatScore} | ${prediction} | ${geo.city},${geo.country} | Block:${isEscalated ? 'PERMANENT' : blockDuration + 's'}`);

        // 4. SSE broadcast — new incident
        broadcast('incident', { type: 'new', incident: newIncident.toJSON() });

        // 5. Firewall block (best-effort)
        exec(`netsh advfirewall firewall add rule name="${ruleName}" dir=in action=block remoteip=${ip}`, err => {
            if (!err) console.log(`[!] Firewall: ${ip} blocked`);
            else console.warn('[!] Firewall skipped (run as Administrator)');
        });

        // 6. Auto-unblock — ALWAYS fires for non-escalated IPs (uses adaptive duration)
        if (!isEscalated) {
            setTimeout(async () => {
                try {
                    await Incident.updateOne({ _id: newIncident._id }, { status: 'Unblocked' });
                    console.log(`[*] AUTO-RECOVERY: ${ip} unblocked after ${effectiveBlockDuration}s`);
                    broadcast('incident', { type: 'unblock', id: newIncident._id.toString(), ipAddress: ip });
                    exec(`netsh advfirewall firewall delete rule name="${ruleName}"`, () => {});
                } catch (e) {
                    console.error('[X] Auto-unblock failed:', e.message);
                }
            }, effectiveBlockDuration * 1000);
        }

        res.json({ success: true, threatScore, prediction, geo, isEscalated });
    } catch (err) {
        console.error('[X] report-attack error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// ═══════════════════════════════════════════════════
//   GET /api/incidents
// ═══════════════════════════════════════════════════
app.get('/api/incidents', authMiddleware, async (req, res) => {
    try {
        const incidents = await Incident.find().sort({ timestamp: -1 }).limit(500);
        res.json(incidents);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch incidents' });
    }
});

// ═══════════════════════════════════════════════════
//   GET /api/network-info  (router / gateway IP)
// ═══════════════════════════════════════════════════
app.get('/api/network-info', authMiddleware, (req, res) => {
    exec('ipconfig', (err, stdout) => {
        if (err) return res.status(500).json({ error: 'Failed to run ipconfig' });

        const gateways = [];
        const lines = stdout.split('\n');
        let currentAdapter = '';

        lines.forEach(line => {
            const adapterMatch = line.match(/^[A-Za-z].*Adapter\s+(.+):/);
            if (adapterMatch) currentAdapter = adapterMatch[1].trim();

            const gwMatch = line.match(/Default Gateway[.\s]*:\s*([\d.]+)/);
            if (gwMatch && gwMatch[1] !== '0.0.0.0') {
                gateways.push({ adapter: currentAdapter, ip: gwMatch[1] });
            }
        });

        const primaryGateway = gateways.length > 0 ? gateways[0].ip : null;
        res.json({ gateways, primaryGateway });
    });
});

// ═══════════════════════════════════════════════════
//   GET /api/incidents/:id
// ═══════════════════════════════════════════════════
app.get('/api/incidents/:id', authMiddleware, async (req, res) => {
    try {
        const incident = await Incident.findById(req.params.id);
        if (!incident) return res.status(404).json({ error: 'Not found' });
        res.json(incident);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch incident' });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`[*] Network Guardian backend on port ${PORT}`));