const mongoose = require('mongoose');

const IncidentSchema = new mongoose.Schema({
    ipAddress:   { type: String, required: true },
    timestamp:   { type: Date, default: Date.now },
    status:      { type: String, enum: ['Blocked', 'Unblocked'], default: 'Blocked' },
    packetCount: { type: Number, default: 0 },
    severity:    { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'High' },

    // Threat Prediction
    threatScore:  { type: Number, default: 0, min: 0, max: 100 },
    prediction:   { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'High' },
    isEscalated:  { type: Boolean, default: false },

    // Block control
    blockDuration:  { type: Number, default: 300 },   // seconds
    blockExpiresAt: { type: Date },                    // when the block lifts

    // Geolocation
    geolocation: {
        country:     { type: String, default: 'Unknown' },
        countryCode: { type: String, default: '--' },
        regionName:  { type: String, default: 'Unknown' },
        city:        { type: String, default: 'Unknown' },
        isp:         { type: String, default: 'Unknown' },
        org:         { type: String, default: 'Unknown' },
        lat:         { type: Number, default: 0 },
        lon:         { type: Number, default: 0 },
        timezone:    { type: String, default: 'UTC' },
    },

    // Digital Evidence
    digitalEvidence: {
        attackType:   { type: String, default: 'Packet Flood' },
        burstPattern: { type: String, default: 'Sustained' },
        repeatCount:  { type: Number, default: 1 },
        firstSeen:    { type: Date, default: Date.now },
        lastSeen:     { type: Date, default: Date.now },
        protocol:     { type: String, default: 'TCP/IP' },
        ports:        { type: String, default: 'N/A' },
    },

    reportGeneratedAt: { type: Date, default: Date.now },

    // Auto-generated natural language forensic narrative
    narrativeReport: { type: String, default: '' },

    // ══════════════════════════════════════════════════════
    //  NOVEL INTELLIGENCE FEATURES
    // ══════════════════════════════════════════════════════

    // Feature 1: Attacker Behavioral Profile / "Personality" Classifier
    behaviorProfile: {
        type:        { type: String, enum: ['Spray & Pray', 'Persistent Stalker', 'Night Owl', 'Escalator', 'Unknown'], default: 'Unknown' },
        confidence:  { type: Number, default: 0 },  // 0–100
        reasoning:   { type: String, default: '' },  // human-readable explanation
    },

    // Feature 2: Block Resistance Score (adaptive block durations)
    blockResistance: {
        score:            { type: Number, default: 0 },   // 0–100
        level:            { type: String, enum: ['Low', 'Medium', 'High', 'Extreme'], default: 'Low' },
        adaptiveDuration: { type: Number, default: 300 }, // seconds recommended for NEXT block
        returnDelays:     [{ type: Number }],              // seconds between unblock and re-appearance
    },

    // Feature 3: Predicted Next Attack Time
    predictedNextAttack: {
        estimatedAt:          { type: Date },
        avgIntervalMinutes:   { type: Number },
        confidence:           { type: String, enum: ['Low', 'Medium', 'High'], default: 'Low' },
    },

    // Feature 4: Heat Signature – Packet Rhythm Fingerprint
    heatSignature: {
        pattern:       { type: String, enum: ['Ramping Up', 'Ramping Down', 'Flat', 'Erratic', 'Single Hit'], default: 'Single Hit' },
        packetHistory: [{ type: Number }],  // all-time packet counts for this IP in order
        fingerprint:   { type: String, default: '' },  // human-readable description
    },

    // Feature 5: Dead Zone Detection – Suspicious Silence After Block
    deadZoneAlert: {
        detected:           { type: Boolean, default: false },
        returnedInSeconds:  { type: Number },   // how quickly after unblock they returned
        blockDurationWas:   { type: Number },   // the block window they appeared to know about
        syncRatio:          { type: Number },   // returnedInSeconds / blockDuration (near 1.0 = suspicious)
    },
});

module.exports = mongoose.model('Incident', IncidentSchema);