# 📄 Real-Time Network Attack Detection, Automatic Response & Recovery System
### Parul University — Minor Project Report | AY 2026–2027

---

## 📊 LIST OF FIGURES

| Sr. No. | Figure No. | Name of Figure |
|---------|-----------|----------------|
| 1 | **Fig 1.1** | Network Attack Evolution – Three Generations |
| 2 | **Fig 1.2** | Comparison of Existing IDS/IPS Solutions |
| 3 | **Fig 2.1** | CICIDS 2017 Dataset Class Distribution |
| 4 | **Fig 2.2** | ML Model Performance Comparison on CICIDS 2017 |
| 5 | **Fig 3.1** | RTNAD-RS Five-Layer System Architecture |
| 6 | **Fig 3.2** | Detection-Response-Recovery Workflow Sequence Diagram |
| 7 | **Fig 4.1** | Packet Capture and Flow Assembly Pipeline |
| 8 | **Fig 4.2** | 78-Feature Extraction Category Breakdown |
| 9 | **Fig 4.3** | Random Forest Ensemble Architecture |
| 10 | **Fig 4.4** | LSTM Network Architecture for Temporal Detection |
| 11 | **Fig 4.5** | Ensemble Voting and Meta-Classifier Decision Logic |
| 12 | **Fig 4.6** | Automated Response Playbook Execution Flowchart |
| 13 | **Fig 4.7** | Recovery Module State Machine Diagram |
| 14 | **Fig 5.1** | Enterprise Deployment Architecture Diagram |
| 15 | **Fig 5.2** | SOC Dashboard Wireframe – Overview Panel |
| 16 | **Fig 5.3** | SOC Dashboard Wireframe – Threat Map View |
| 17 | **Fig 6.1** | Confusion Matrix – Random Forest Classifier |
| 18 | **Fig 6.2** | Confusion Matrix – LSTM Classifier |
| 19 | **Fig 6.3** | ROC Curves – RF vs LSTM vs Ensemble |
| 20 | **Fig 6.4** | Detection Latency Distribution (Box Plot) |
| 21 | **Fig 6.5** | Attack Detection Rate by Category (Bar Chart) |
| 22 | **Fig 6.6** | Real-Time Kibana Dashboard – Live Threat View |

---

## 🖼️ FIGURES WITH IMAGES

### Fig 1.1 — Network Attack Evolution: Three Generations

![Fig 1.1 Network Attack Evolution](C:\Users\altaf\.gemini\antigravity\brain\75efe680-7880-4d67-8544-4e5d1f014c26\fig1_1_attack_evolution_1774032575036.png)

> Illustrates the evolution of network attacks across three generations — from simple script-kiddie attacks to AI-driven, living-off-the-land threats.

---

### Fig 2.2 — ML Model Performance Comparison on CICIDS 2017

![Fig 2.2 ML Model Performance Comparison](C:\Users\altaf\.gemini\antigravity\brain\75efe680-7880-4d67-8544-4e5d1f014c26\fig2_2_model_performance_1774032612191.png)

> Bar chart comparing F1-scores of Decision Tree (91%), Naive Bayes (78%), Random Forest (96.1%), SVM (89%), LSTM (95.3%), and RF+LSTM Ensemble (97.4%) on the CICIDS 2017 benchmark dataset.

---

### Fig 3.1 — RTNAD-RS Five-Layer System Architecture

![Fig 3.1 Five-Layer System Architecture](C:\Users\altaf\.gemini\antigravity\brain\75efe680-7880-4d67-8544-4e5d1f014c26\fig3_1_system_architecture_1774032593012.png)

> The five-layer architecture of RTNAD-RS: Network Capture → Feature Extraction → Hybrid Detection Engine → Alert & Response → Dashboard & Recovery.

---

### Fig 5.2 — SOC Dashboard Wireframe: Overview Panel

![Fig 5.2 SOC Dashboard Wireframe](C:\Users\altaf\.gemini\antigravity\brain\75efe680-7880-4d67-8544-4e5d1f014c26\fig5_2_soc_dashboard_1774032626918.png)

> The Network Guardian SOC Operations Center dashboard showing real-time stats: Total Incidents (189), Blocked IPs (85), Auto-Unblocked (104), High/Critical (123), Avg Threat Score (65), System Status: Online.

---

### Fig 6.1 — Confusion Matrix: Random Forest Classifier

![Fig 6.1 Confusion Matrix RF](C:\Users\altaf\.gemini\antigravity\brain\75efe680-7880-4d67-8544-4e5d1f014c26\fig6_1_confusion_matrix_rf_1774032643889.png)

> Confusion matrix showing per-class detection accuracy of the Random Forest classifier across 8 attack categories on the CICIDS 2017 test set.

---

### Fig 6.3 — ROC Curves: RF vs LSTM vs Ensemble

![Fig 6.3 ROC Curves](C:\Users\altaf\.gemini\antigravity\brain\75efe680-7880-4d67-8544-4e5d1f014c26\fig6_3_roc_curves_1774032661306.png)

> ROC curve comparison: Random Forest (AUC=0.981), LSTM (AUC=0.974), RF+LSTM Ensemble (AUC=0.993). The ensemble achieves the highest area under the curve.

---

## 📋 LIST OF TABLES

| S. No. | Table No. | Name of Table |
|--------|----------|---------------|
| 1  | **Table 1.1** | Comparison of Existing IDS/IPS Solutions |
| 2  | **Table 2.1** | Summary of Related Work in ML-Based IDS |
| 3  | **Table 2.2** | Research Gaps and RTNAD-RS Contributions |
| 4  | **Table 3.1** | Functional Requirements Specification |
| 5  | **Table 3.2** | Non-Functional Requirements Specification |
| 6  | **Table 3.3** | Project Development Schedule |
| 7  | **Table 4.1** | Complete Technology Stack |
| 8  | **Table 4.2** | ALERT Table Database Schema |
| 9  | **Table 4.3** | FLOW and SNAPSHOT Table Schemas |
| 10 | **Table 4.4** | REST API Endpoint Specification |
| 11 | **Table 5.1** | 78-Feature Extraction Categories and Examples |
| 12 | **Table 5.2** | Random Forest Hyperparameter Configuration and Rationale |
| 13 | **Table 5.3** | LSTM Hyperparameter Configuration and Rationale |
| 14 | **Table 5.4** | Response Playbooks and Execution Details |
| 15 | **Table 6.1** | Test Environment Configuration |
| 16 | **Table 6.2** | System Test Cases – All 12 Scenarios |
| 17 | **Table 6.3** | Performance Testing Results |
| 18 | **Table 6.4** | Usability Evaluation Results |
| 19 | **Table 7.1** | Per-Class Detection Performance Metrics |
| 20 | **Table 7.2** | Model Comparison on CICIDS 2017 Test Set |
| 21 | **Table 7.3** | End-to-End Response Performance Metrics |
| 22 | **Table 8.1** | Comparative Analysis with Existing Approaches |
| 23 | **Table 9.1** | Primary Objectives Achievement Summary |
| 24 | **Table 10.1** | Future Enhancement Roadmap with Timelines |
| 25 | **Table A.1** | Key Configuration Parameters |
| 26 | **Table B.1** | Glossary of Technical Terms |
| 27 | **Table C.1** | Project Development Timeline |

---

## 📌 KEY TABLE PREVIEWS

### Table 7.2 — Model Comparison on CICIDS 2017 Test Set

| Model | Accuracy | Precision | Recall | F1-Score | FPR |
|-------|----------|-----------|--------|----------|-----|
| Decision Tree | 91.2% | 90.8% | 91.2% | 91.0% | 8.1% |
| Naive Bayes | 78.4% | 77.1% | 78.4% | 77.7% | 18.3% |
| SVM | 89.3% | 88.7% | 89.3% | 89.0% | 9.6% |
| Random Forest | 96.1% | 96.3% | 96.1% | 96.2% | 3.2% |
| LSTM | 95.3% | 95.0% | 95.3% | 95.1% | 4.1% |
| **RF+LSTM Ensemble** | **97.4%** | **97.6%** | **97.4%** | **97.5%** | **1.8%** |

### Table 7.3 — End-to-End Response Performance Metrics

| Metric | Value |
|--------|-------|
| Mean Detection Time | 0.31 seconds |
| Mean Response Execution Time | 0.43 seconds |
| **Total Detection-to-Response** | **0.74 seconds** |
| Industry Average (Human-managed) | 45 minutes |
| Improvement Factor | **2,967×** |
| Mean Recovery Time (BTRFS snapshot) | 2.3 seconds |

### Table 4.1 — Complete Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Packet Capture | Scapy AsyncSniffer, Suricata IDS | Live traffic capture |
| Feature Extraction | Python (NumPy, Pandas) | 78-feature pipeline |
| ML Detection | Scikit-learn (RF), TensorFlow/Keras (LSTM) | Hybrid classifier |
| Alert Management | Node.js, MongoDB | Alert storage & SSE |
| Response Engine | iptables / netsh, Python | Automated blocking |
| Dashboard | React.js, Express.js | SOC monitoring UI |
| Recovery | BTRFS snapshots | System restoration |
