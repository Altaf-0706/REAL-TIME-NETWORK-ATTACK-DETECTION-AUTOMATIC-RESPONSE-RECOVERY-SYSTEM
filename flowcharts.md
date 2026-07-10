# 🛡️ Network Guardian — Project Flowcharts

---

## 1. Overall System Architecture

```mermaid
flowchart TD
    A["🌐 Network Traffic"] --> B["🐍 Python Bridge Sniffer\n(bridge_sniffer.py)"]
    B --> C["⚡ Node.js Backend\n(server.js : 5000)"]
    C --> D[("🗄️ MongoDB\nnetwork_guardian")]
    C --> E["🖥️ React Frontend\n(localhost : 3001)"]
    C --> F["🔥 Windows Firewall\n(netsh advfirewall)"]
    E -->|"POST /api/report-attack"| C
    E -->|"GET /api/events (SSE)"| C
    E -->|"GET /api/incidents"| C
    C -->|"ip-api.com"| G["🌍 Geolocation API"]
```

---

## 2. Python Bridge Sniffer Flow

```mermaid
flowchart TD
    Start([▶ Sniffer Starts]) --> Listen["Listen on all\nnetwork interfaces\nscapy sniff()"]
    Listen --> Pkt["Packet received"]
    Pkt --> HasIP{Has IP layer?}
    HasIP -- No --> Listen
    HasIP -- Yes --> GetSrc["Extract src_ip"]
    GetSrc --> IsOwn{src_ip == MY_IP?}
    IsOwn -- Yes --> Listen
    IsOwn -- No --> Count["Increment\npacket_counts[src_ip]"]
    Count --> Thresh{count > THRESHOLD\n(50)?}
    Thresh -- No --> Listen
    Thresh -- Yes --> Report["POST to Backend\n/api/report-attack\n{ip, count}"]
    Report --> Reset["Reset counter\nfor that IP"]
    Reset --> Listen
```

---

## 3. Backend — Attack Reporting Flow

```mermaid
flowchart TD
    A([POST /api/report-attack]) --> B["Extract ip, count,\nblockDuration"]
    B --> C["Query repeat count\nfrom MongoDB"]
    C --> D["Parallel:\n• Geolocation lookup\n• Compute threat score"]
    D --> E["Check recent incidents\nin last 10 min"]

    E --> F{recentCount >= 2?}
    F -- Yes --> G["🔴 AUTO-ESCALATE\nScore → max(score, 88)\nPrediction → Critical\nBlock → PERMANENT"]
    F -- No --> H["Use raw threat score\nLabel: Low/Medium/High/Critical"]

    G --> I["Detect attack type\n+ burst pattern"]
    H --> I
    I --> J["Save Incident\nto MongoDB"]
    J --> K["SSE Broadcast\n'incident' event"]
    K --> L["Apply Firewall Rule\nnetsh advfirewall"]
    L --> M{isEscalated?}
    M -- Yes --> N["🔒 Permanent Block\nno auto-unblock"]
    M -- No --> O["⏱️ Schedule Auto-Unblock\nafter blockDuration seconds"]
    O --> P["Update status → Unblocked\nRemove firewall rule\nSSE broadcast unblock"]
    N --> End([✅ Response Sent])
    P --> End
```

---

## 4. Threat Score Calculation

```mermaid
flowchart TD
    A([computeThreatScore]) --> B["packetScore =\nmin(50, packetCount/500 × 50)"]
    B --> C["repeatScore =\nmin(30, repeatCount × 10)"]
    C --> D{Current Hour}
    D -- "0–6 or 22–24" --> E["timeScore = 20\n(off-hours bonus)"]
    D -- "6–22" --> F["timeScore = 5"]
    E --> G["Total = packetScore\n+ repeatScore + timeScore\ncapped at 100"]
    F --> G
    G --> H{Score range}
    H -- "≥ 80" --> I["🔴 Critical"]
    H -- "≥ 60" --> J["🟠 High"]
    H -- "≥ 35" --> K["🟡 Medium"]
    H -- "< 35" --> L["🟢 Low"]

    subgraph AttackType ["Attack Type Detection"]
        M{Packet Count}
        M -- "> 400" --> N["DDoS Flood"]
        M -- "> 200" --> O["Packet Burst"]
        M -- "> 100" --> P["Port Scan"]
        M -- "≤ 100" --> Q["Probe / Recon"]
    end
```

---

## 5. Frontend — React Dashboard Flow

```mermaid
flowchart TD
    A([App Mounts]) --> B["Fetch router IP\nGET /api/network-info"]
    A --> C["Fetch all incidents\nGET /api/incidents"]
    A --> D["Open SSE connection\nGET /api/events"]

    D --> E{SSE Event Type}
    E -- "incident: new" --> F["Add to incidents list\nShow 🔒 toast"]
    E -- "incident: unblock" --> G["Update status → Unblocked\nShow 🟢 toast"]
    E -- "alert: escalation" --> H["Show ⚠️ escalation toast"]
    E -- "Error / Disconnect" --> I["Reconnect after 5s"]

    C --> J["Polling fallback\nevery 30s"]
    J --> C

    F & G --> K["Update StatCards\n(counts & avg score)"]

    L["User interaction"] --> M{Action}
    M -- "Trigger Wave" --> N["Send 8–15 fake IPs\nPOST /api/report-attack\n700ms delay each"]
    M -- "Manual Attack" --> O["POST single IP\nwith custom count"]
    M -- "View Report" --> P["GET /api/incidents/:id\nOpen IPReportModal"]
    M -- "Tab change" --> Q["Switch panel:\nIncident Log / Live Feed\nIP Reports / Analytics"]

    N & O --> R["Update attackLog\nSwitch to Live Feed tab"]
```

---

## 6. Auto-Escalation Logic

```mermaid
flowchart TD
    A["New attack reported\nfrom IP X"] --> B["Count incidents from IP X\nin last 10 minutes"]
    B --> C{recentCount >= 2?}
    C -- "No (1st or 2nd hit)" --> D["Normal scoring\nTemporary block"]
    C -- "Yes (3rd+ hit)" --> E["🚨 ESCALATION TRIGGERED"]
    E --> F["Force score ≥ 88\nLabel = Critical\nisEscalated = true\nblockDuration = 0 (PERMANENT)"]
    F --> G["SSE broadcast\n'alert: escalation'"]
    G --> H["Frontend shows\n⚠️ toast for 8 seconds"]
    H --> I["🔒 Permanent Firewall Block\n(no auto-unblock scheduled)"]

    D --> J["Normal Firewall Block"]
    J --> K["setTimeout(blockDuration)"]
    K --> L["Auto-Unblock fires\nStatus → Unblocked\nFirewall rule removed\nSSE broadcast"]
```
