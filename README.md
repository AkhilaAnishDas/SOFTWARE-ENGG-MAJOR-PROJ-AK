# ⚡ VoltPoint — Electric Vehicle Charging Network with Open Roaming

### A Software Engineering & Project Management Case Study

<p align="center">
  <strong>Designing a reliable, versioned and partner-compatible EV charging network</strong>
</p>

<p align="center">
  <a href="https://github.com/AkhilaAnishDas/SOFTWARE-ENGG-MAJOR-PROJ-AK">GitHub Repository</a> •
  <a href="https://github.com/AkhilaAnishDas">Developer Profile</a>
</p>

## 🛠️ Tech Stack

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-Language-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Build_Tool-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Runtime-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-Backend-000000?logo=express&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Integration-FFCA28?logo=firebase&logoColor=black)
![Google Gemini](https://img.shields.io/badge/Google-Gemini_AI-8E75B2?logo=googlegemini&logoColor=white)
![Render](https://img.shields.io/badge/Render-Backend_Deployment-46E3B7?logo=render&logoColor=black)
![Vercel](https://img.shields.io/badge/Vercel-Frontend_Deployment-000000?logo=vercel&logoColor=white)

![Case Study](https://img.shields.io/badge/Case_Study-17-gold)
![Semester](https://img.shields.io/badge/Semester-III-blue)
![Course](https://img.shields.io/badge/Software_Engineering-Project_Management-purple)
![Platform](https://img.shields.io/badge/Platform-Web_Application-success)
![AI Assistant](https://img.shields.io/badge/AI_Assistant-PRABHA-8E75B2)
![Open Roaming](https://img.shields.io/badge/EV-Open_Roaming-00A86B)

![API](https://img.shields.io/badge/API-REST-009688)
![Versioning](https://img.shields.io/badge/API_Versioning-Semantic_Versioning-blue)
![UML](https://img.shields.io/badge/Design-UML-purple)
![Testing](https://img.shields.io/badge/Testing-White_Box_Testing-orange)
![Quality](https://img.shields.io/badge/Quality_Assurance-Contract_Testing-success)
![Reliability](https://img.shields.io/badge/Reliability-SLA_Monitoring-2E86C1)
![CI/CD](https://img.shields.io/badge/DevOps-CI%2FCD-black)

![Status](https://img.shields.io/badge/Status-Deployed-success)
![Project](https://img.shields.io/badge/Project-Academic_Project-blueviolet)
![Domain](https://img.shields.io/badge/Domain-Electric_Mobility-00A86B)
![Network](https://img.shields.io/badge/Network-Smart_Charging-blue)
![Roaming](https://img.shields.io/badge/Connectivity-Open_Roaming-orange)


## 🚀 Live Deployment

- 🌐 **Live Website (Vercel):** https://vidyut-smart-ev.vercel.app
- ⚙️ **Backend API (Render):** https://vidyut-backend-d7tn.onrender.com

---

## 📌 Project Overview

**VoltPoint** is an academic software engineering case study focused on designing an Electric Vehicle (EV) Charging Network with **Open Roaming**.

The proposed system is designed for an operator managing **2,300 EV charging points** and supporting drivers from **three partner e-Mobility Service Providers (eMSPs)**.

The central engineering challenge is to allow drivers belonging to different partner networks to use VoltPoint's charging infrastructure while ensuring that session information, charging activity and billing records are exchanged reliably.

Unlike a conventional website, a partner-facing API becomes a long-term integration contract. Different partners may follow different software release schedules, so changes must be carefully versioned and tested to prevent compatibility failures.

This project addresses the problem through six connected engineering deliverables:

1. Partner API Specification
2. System Design Pack
3. White-Box Testing and Coverage Report
4. Billing Rules and Audit Design
5. Availability and Reliability Analysis
6. DevOps Pipeline and Partner Compatibility Strategy

The project places particular emphasis on **correct billing, recoverable session states, API stability, traceability and reliability**.

---

## 🎯 Problem Statement

VoltPoint operates 2,300 charging points and wants drivers from three external partner networks to charge using its infrastructure.

The partner networks must be able to:

- Discover available charging points.
- Request roaming authorisation.
- Create and monitor charging sessions.
- Receive session information and verified meter readings.
- Retrieve completed charging records for settlement.

However, the operator previously experienced a billing defect.

The system treated a locked connector as proof that charging had started. In reality, a connector can be locked even when no electrical current is flowing.

This resulted in a **false-start billing problem**.

The system also lacked a proper recovery path for sessions that never progressed into actual charging.

The engineering solution must therefore ensure that:

- Connector locking alone never starts billing.
- Actual current draw is verified before charging is considered active.
- False starts are automatically recovered.
- Unexpected connector unlocking is handled safely.
- Meter failures do not result in invented or unverified energy readings.
- Partner API changes do not unexpectedly break existing integrations.
- Reliability is evaluated against the contracted 99.6% availability SLA.

---

## 💡 Proposed Solution

VoltPoint is designed around a versioned partner API, a controlled charging-session state machine, verified meter readings, auditable billing rules and automated compatibility checks.

The proposed architecture separates responsibilities between the charging operator and its partner networks.

| Component | Responsibility |
|---|---|
| VoltPoint | Operates the charging infrastructure and exposes partner services. |
| Partner eMSP | Owns the driver's account, requests authorisation and invoices the driver. |
| Partner API | Provides authenticated access to charging resources and session information. |
| Session Manager | Controls charging-session states and transitions. |
| Meter Service | Supplies time-stamped current and energy readings. |
| Billing & Settlement | Uses verified readings and agreed tariff configuration. |
| Audit & Monitoring | Records events, alarms, correlation IDs and operational metrics. |

**Responsibility boundary:** VoltPoint provides verified session and settlement records. The driver's home eMSP remains responsible for the driver's account and invoice.

---

## ⚙️ Core Engineering Rules

One of the most important parts of this project is correcting the original false-start billing defect.

### 1. Charging Detection

Billing must begin only when both conditions are satisfied:

- The connector is confirmed as locked.
- Measured current is strictly greater than **0.5 A**.

A locked connector by itself is not sufficient evidence of charging.

### 2. False-Start Recovery

If the connector remains locked but current stays at or below **0.5 A continuously for 90 seconds**:

- The session is aborted.
- The connector is instructed to unlock.
- Billing does not begin.
- An audit event is recorded.

If current rises above 0.5 A before the timeout, the low-current timer resets.

### 3. Unexpected Connector Unlock

If the connector becomes unlocked during active charging:

- Billing stops immediately.
- The session is flagged as abnormal.
- Safe termination and investigation are initiated.

### 4. Meter Unavailability

If the meter becomes unreachable:

- The last confirmed session state is held.
- An alarm is raised.
- Billing for unverified energy is suspended.
- Missing readings are never invented or extrapolated.

After recovery, readings must be validated and reconciled. If they cannot be reliably reconciled, the affected session is marked **DISPUTED** and the disputed energy is withheld from final settlement.

> The 0.5 A threshold and 90-second timeout are project-specific rules supplied by the case study, not universal EV charging standards.

---

## 🏗️ System Design & Architecture

The design pack describes how the proposed system operates and how its components interact.

It includes three principal diagrams:

### 1. Charging Session State Diagram

Describes the possible session states and the transitions between them.

It covers:

- Waiting for current.
- Charging.
- False-start timeout and abortion.
- Unexpected connector unlocking.
- Meter unavailability and recovery.
- Disputed session handling.

### 2. Roaming Authorisation Sequence Diagram

Explains the interaction between the driver, partner eMSP, VoltPoint API, authorisation service and charging infrastructure.

The partner eMSP checks the driver's eligibility and requests authorisation. VoltPoint validates the request and returns the authorisation result before a charging session can be created.

### 3. Component Architecture Diagram

Shows the major system components and their responsibilities, including:

- Partner API Gateway
- Authentication and Authorisation
- Session Manager
- Charge Point Integration
- Meter Service
- Billing and Settlement
- Audit and Monitoring

These diagrams are included in the **UML Design Pack PDF**.

---

## 🔌 Partner API Specification

The proposed API provides a stable interface for the three partner eMSPs.

**API Document ID:** `VP-API-SPEC-001`  
**Version:** `1.0`  
**Base path:** `/v1`

### Main API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/oauth2/token` | Obtain a partner access token. |
| GET | `/v1/charge-points` | Search available charging points. |
| GET | `/v1/charge-points/{id}` | Retrieve charging point details. |
| POST | `/v1/roaming/authorisations` | Submit a roaming authorisation request. |
| GET | `/v1/authorisations/{id}` | Retrieve an authorisation result. |
| POST | `/v1/sessions` | Create a session using valid authorisation. |
| GET | `/v1/sessions/{id}` | Retrieve session status. |
| POST | `/v1/sessions/{id}/stop` | Request controlled session termination. |
| GET | `/v1/sessions/{id}/record` | Retrieve a completed or disputed session record. |

### API Design Principles

- HTTPS-based communication.
- JSON request and response payloads.
- OAuth 2.0 client credentials for partner authentication.
- Partner-specific access scopes and data isolation.
- Correlation IDs for request traceability.
- Idempotency keys for mutating POST requests.
- Consistent error responses and documented error codes.
- Time values represented in UTC using RFC 3339 / ISO 8601.
- Verified meter readings and structured session records.

### API Versioning Strategy

The API follows Semantic Versioning principles:

| Version | Meaning |
|---|---|
| MAJOR | Breaking changes requiring a new major API version. |
| MINOR | Backward-compatible additions. |
| PATCH | Backward-compatible corrections without public contract changes. |

### 12-Month Deprecation Policy

To protect all three partner networks, the proposed policy provides at least **12 months of notice** before retiring an old major API version.

| Timeline | Action |
|---|---|
| T-12 months | Publish deprecation notice, affected fields, migration guide and sunset date. |
| T-12 to T-3 months | Keep old and new versions available and provide migration support. |
| T-3 months | Send a final reminder and review partner migration status. |
| Sunset | Retire the old version after the full notice period and partner-readiness review. |

The notice period applies independently to each partner. Different release schedules do not shorten the agreed period.

---

## 💳 Billing Rules & Settlement

Billing correctness is a major engineering requirement in VoltPoint.

The billing design ensures that only verified charging activity can contribute to a final settlement record.

### Important Billing Rules

| Rule | Description |
|---|---|
| BR-01 | Connector locking alone must never initiate billing. |
| BR-02 | Billing begins only when the connector is locked and current exceeds 0.5 A. |
| BR-03 | Current at or below 0.5 A is treated as a waiting condition. |
| BR-04 | Continuous low current for 90 seconds causes session abortion without an energy charge. |
| BR-05 | Current rising above the threshold before timeout resets the low-current timer. |
| BR-06 | Unexpected unlocking during charging stops billing and flags the session. |
| BR-07 | Meter unavailability holds the last confirmed state and suspends unverified billing. |
| BR-08 | Meter recovery requires validation and reconciliation. |
| BR-09 | Unreconciled readings result in a disputed session. |
| BR-10 | Disputed energy is withheld from final verified settlement. |
| BR-11 to BR-16 | Cover unique session records, idempotency, verified energy calculations, tariff traceability, data consistency and partner settlement responsibility. |

### Charge Detail Record (CDR)

Each completed session has a traceable record containing information such as:

- Session ID and partner ID.
- Verified start and end meter readings.
- Calculated energy consumption.
- Amount and currency.
- Meter quality and session status.
- Tariff configuration version.
- Audit reference.

For example:

| Field | Example |
|---|---|
| Session ID | `ses-4012` |
| Partner ID | `emsp-001` |
| Start energy | 12.10 kWh |
| End energy | 14.62 kWh |
| Energy consumed | 2.52 kWh |
| Amount | INR 24.00 |
| Meter quality | VALID |
| Status | COMPLETED |

The home eMSP receives the record and remains responsible for invoicing its driver.

### Audit Trail

The audit trail maintains a chronological record of important session events, including state transitions, connector status, meter readings, billing status, alarms, correlation IDs, tariff versions and dispute resolutions.

This supports billing investigations, operational monitoring and dispute handling.

---

## 🧪 White-Box Testing & Verification

The project includes an executable Python reference implementation of the charging-session logic.

The testing process applies white-box testing techniques to examine the internal control flow of the session routine.

### Testing Activities

- Control Flow Graph (CFG) construction.
- Cyclomatic complexity calculation.
- Independent basis path identification.
- Boundary-value testing.
- False-start regression testing.
- Statement coverage measurement.
- Branch coverage measurement.

### Cyclomatic Complexity

The white-box report calculates cyclomatic complexity using:

\[
V(G) = E - N + 2P
\]

Where:

- E = Number of control-flow graph edges.
- N = Number of control-flow graph nodes.
- P = Number of connected components.

The calculated cyclomatic complexity is:

\[
V(G) = 15 - 12 + 2(1) = 5
\]

Therefore, the reference routine has **five independent basis paths**.

### Test Execution Results

The report records the following execution evidence:

| Metric | Result |
|---|---:|
| Total tests executed | 14 |
| Tests passed | 14 |
| Test failures | 0 |
| Test errors | 0 |
| Statements covered | 45 / 45 |
| Statement coverage | 100% |
| Branches covered | 14 / 14 |
| Branch coverage | 100% |
| Cyclomatic complexity | 5 |

**Testing environment:**

- Python 3.12.3
- Python `unittest`
- coverage.py 7.18.0
- Branch measurement enabled

### Important Test Scenarios

The test suite includes:

- Locked connector with zero current.
- Exactly 0.5 A boundary condition.
- Current above the threshold.
- False-start timeout at 90 seconds.
- Boundary test at 89 seconds.
- Unexpected connector unlocking.
- Meter outage during charging.
- Meter recovery.
- Current rising before timeout.
- False-start regression against the legacy lock-based behaviour.

The false-start regression test demonstrates that the old lock-based behaviour would incorrectly start billing, while the corrected reference logic avoids that defect.

**Coverage note:** The 100% coverage result applies to the Python reference model tested in this project. It is not a claim of production charger or hardware coverage.

---

## 📈 Availability & Reliability Analysis

VoltPoint must meet a contracted availability SLA of **99.6%**.

The case study supplies the following reliability values:

| Parameter | Given Value |
|---|---:|
| Charge points operated | 2,300 |
| MTBF | 1,100 hours |
| MTTR | 4 hours |
| Contracted SLA | 99.6% |

### Availability Formula

\[
Availability = \frac{MTBF}{MTBF + MTTR} \times 100
\]

Substituting the given values:

\[
Availability = \frac{1100}{1100+4} \times 100
\]

\[
Availability = \frac{1100}{1104} \times 100
\]

\[
\boxed{Availability \approx 99.638\%}
\]

### SLA Comparison

| Metric | Result |
|---|---:|
| Calculated availability | 99.638% |
| Contracted SLA | 99.600% |
| Margin above SLA | 0.038 percentage points |
| Conclusion | Meets SLA theoretically |

Although the calculated availability is above the contracted SLA, the margin is small.

### Proposed Reliability Improvements

- Continuous monitoring and automatic fault detection.
- Faster technician response and repair.
- Availability of critical spare parts.
- Predictive maintenance for recurring failures.
- Root-cause analysis of repeated faults.
- Redundant communication paths and servers.
- Monthly availability tracking.
- Safe failover and rollback without losing or duplicating billing records.

The calculated value is a theoretical steady-state estimate from the supplied MTBF and MTTR figures, not proof of measured production availability.

---

## 🚀 DevOps & CI/CD Pipeline Design

The proposed DevOps pipeline ensures that changes to the partner API are checked before they reach production.

Since three partners depend on the same API but follow different release schedules, compatibility testing is an essential release requirement.

### Proposed Pipeline Stages

1. **Source Commit** — Developer submits a code or API contract change.
2. **Build** — Compile and prepare the application.
3. **Unit Testing** — Run session logic and regression tests.
4. **Schema Validation** — Validate request and response structures.
5. **Versioning Check** — Verify semantic versioning and breaking-change rules.
6. **Backward Compatibility Check** — Ensure existing partner contracts remain valid.
7. **Partner Contract Testing** — Execute separate contract suites for Partner 1, Partner 2 and Partner 3.
8. **Security and Integration Testing** — Validate authentication, permissions and integration behaviour.
9. **Staging and Approval** — Run pre-production verification and obtain release approval.
10. **Production Release and Monitoring** — Deploy the approved build and monitor operational health.

### Partner Contract Testing

Each partner has an independent contract suite.

These tests validate:

- Field names and data types.
- Required and optional fields.
- Allowed response values.
- HTTP status codes and error structures.
- Idempotency behaviour.
- Compatibility with additional response fields.

### Example of a Breaking Change

Suppose a developer renames the response field:

`authorizationId` → `authId`

The partner contract tests expect `authorizationId`.

The compatibility gate detects the missing field and fails the build. The change is blocked before staging or production.

This follows the central design principle:

**A partner-breaking change should fail the build, not production.**

### Release and Rollback

The proposed release process includes:

- Pre-release validation.
- Staging deployment.
- Partner sandbox verification.
- Release approval.
- Production deployment.
- Post-release monitoring.
- Rollback to the previous approved build if a partner-visible regression occurs.

The pipeline is a proposed engineering design; its illustrated contract checks are not presented as an executed production CI/CD system.

---

## 📂 Project Deliverables

This case study is organised into six main documents and supporting implementation evidence.

| No. | Deliverable | Contents |
|---|---|---|
| 01 | Partner API Specification | Endpoints, schemas, authentication, error handling, versioning and deprecation policy. |
| 02 | UML Design Pack | Session state diagram, roaming authorisation sequence diagram and component architecture. |
| 03 | White-Box Test Report | CFG, cyclomatic complexity, independent paths, test cases and coverage evidence. |
| 04 | Billing Rules Document | False-start prevention, meter failure handling, settlement rules and audit trail. |
| 05 | Availability Report | MTBF, MTTR, availability calculation, SLA comparison and remediation plan. |
| 06 | DevOps Pipeline Design | CI/CD stages, partner contract testing, compatibility gates and release strategy. |

### Supporting Implementation & Test Evidence

The following files support the white-box testing deliverable:

| File | Purpose |
|---|---|
| `session_logic.py` | Python reference implementation of the session-state routine. |
| `test_session_logic.py` | Automated unit and regression test suite. |
| `test_output.txt` | Recorded test execution output. |
| `cov_output.txt` | Recorded coverage output. |

---

## ▶️ Running the Python Reference Tests

The session logic can be tested locally using Python.

### Requirements

- Python 3.12 or a compatible Python 3 version.
- `unittest` (included with Python).
- `coverage.py` for statement and branch coverage measurement.

### 1. Clone the Repository

```bash
git clone https://github.com/AkhilaAnishDas/SOFTWARE-ENGG-MAJOR-PROJ-AK.git
```

### 2. Open the Project Folder

```bash
cd SOFTWARE-ENGG-MAJOR-PROJ-AK
```

### 3. Install Coverage.py

```bash
python3 -m pip install coverage
```

### 4. Run the Unit Tests

```bash
python3 -m unittest -v test_session_logic
```

### 5. Run Tests with Branch Coverage

```bash
python3 -m coverage run --branch -m unittest test_session_logic
```

### 6. Generate the Coverage Report

```bash
python3 -m coverage report -m
```

The documented test evidence records 14 passing tests and 100% statement and branch coverage for the reference implementation.

---

## 🧰 Technologies & Engineering Concepts

### Implementation and Testing

- **Python** — Reference implementation of the session-state routine.
- **unittest** — Automated unit and regression testing.
- **coverage.py** — Statement and branch coverage measurement.

### Software Engineering Concepts

- REST API design.
- API versioning and backward compatibility.
- OAuth 2.0 client authentication.
- State-machine design.
- UML system modelling.
- White-box testing.
- Control Flow Graphs.
- Cyclomatic complexity.
- Boundary-value analysis.
- Regression testing.
- Billing integrity and auditability.
- MTBF, MTTR and availability analysis.
- CI/CD pipeline design.
- Consumer-driven contract testing.
- Semantic Versioning.
- Release management and rollback planning.

---

## 🔍 Scope & Limitations

This project is an academic engineering design and verification exercise.

The following boundaries are important:

- The partner API is a proposed specification, not a deployed commercial API.
- The Python session routine is a reference model, not production charger-control software.
- The test coverage figures apply to the reference implementation only.
- Physical charger hardware and electrical installation are outside the implementation scope.
- The CI/CD pipeline is designed and documented, not represented as an executed production pipeline.
- Production rate limits, SLA measurement windows, data-retention periods and escalation contacts require agreement with the three partners.
- Actual production availability must be measured using operational monitoring data.

These boundaries distinguish the completed academic deliverables from future production engineering work.

---

## 🌱 Future Scope

Possible extensions to the proposed system include:

- Implementing the partner API as a working backend service.
- Integrating real EV charging hardware and meter interfaces.
- Building a partner sandbox for API onboarding.
- Automating contract tests through a real CI/CD platform.
- Adding live operational dashboards for charging sessions and availability.
- Implementing production-grade monitoring, alerting and incident management.
- Expanding meter reconciliation and dispute-resolution workflows.
- Performing load, security and resilience testing with realistic partner traffic.

---

## 👩‍💻 Project Information

| Field | Details |
|---|---|
| Project | VoltPoint – Electric Vehicle Charging Network with Open Roaming |
| Case Study | No. 17 |
| Subject | Software Engineering & Project Management |
| Programme | B.Tech – Computer Science and Engineering |
| Academic Batch | 2025–2029 |
| Semester | III |
| Institution | ITM Skills University |
| Student | Akhila Anish Das |
| Roll Number | 150096725016 |
| Cohort | Larry Page 2025–2029 |

---

## 🔗 Connect & Explore

**Project Repository**

[SOFTWARE-ENGG-MAJOR-PROJ-AK — GitHub](https://github.com/AkhilaAnishDas/SOFTWARE-ENGG-MAJOR-PROJ-AK)

**Developer Profile**

[Akhila Anish Das — GitHub Profile](https://github.com/AkhilaAnishDas)

---

## 📚 References

- Sommerville, I. (2016). *Software Engineering* (10th ed.). Pearson.
- Pressman, R. S., & Maxim, B. R. (2019). *Software Engineering: A Practitioner's Approach* (9th ed.). McGraw-Hill.
- McCabe, T. J. (1976). *A Complexity Measure*. IEEE Transactions on Software Engineering.
- Humble, J., & Farley, D. (2010). *Continuous Delivery*. Addison-Wesley.
- Semantic Versioning 2.0.0 — https://semver.org
- Pact Documentation — https://docs.pact.io
- Coverage.py Documentation — https://coverage.readthedocs.io
- Case Study No. 17 – VoltPoint, Software Engineering & Project Management, ITM Skills University.

---

<p align="center">
  <strong>VoltPoint — Reliable Charging. Correct Billing. Seamless Roaming.</strong>
  <br>
  Designed with a focus on engineering reliability, partner compatibility and billing integrity.
  <br><br>
  <sub>Academic Case Study • Software Engineering & Project Management • 2026</sub>
</p>


---


# ⚡ VoltPoint — Electric Vehicle Charging Network with Open Roaming

### A Software Engineering & Project Management Case Study

<p align="center">
  <strong>Designing a reliable, versioned and partner-compatible EV charging network</strong>
</p>

<p align="center">
  <a href="https://github.com/AkhilaAnishDas/SOFTWARE-ENGG-MAJOR-PROJ-AK">GitHub Repository</a> •
  <a href="https://github.com/AkhilaAnishDas">Developer Profile</a>
</p>

---

## 📌 Project Overview

**VoltPoint** is an academic software engineering case study focused on designing an Electric Vehicle (EV) Charging Network with **Open Roaming**.

The proposed system is designed for an operator managing **2,300 EV charging points** and supporting drivers from **three partner e-Mobility Service Providers (eMSPs)**.

The central engineering challenge is to allow drivers belonging to different partner networks to use VoltPoint's charging infrastructure while ensuring that session information, charging activity and billing records are exchanged reliably.

Unlike a conventional website, a partner-facing API becomes a long-term integration contract. Different partners may follow different software release schedules, so changes must be carefully versioned and tested to prevent compatibility failures.

This project addresses the problem through six connected engineering deliverables:

1. Partner API Specification
2. System Design Pack
3. White-Box Testing and Coverage Report
4. Billing Rules and Audit Design
5. Availability and Reliability Analysis
6. DevOps Pipeline and Partner Compatibility Strategy

The project places particular emphasis on **correct billing, recoverable session states, API stability, traceability and reliability**.

---

## 🎯 Problem Statement

VoltPoint operates 2,300 charging points and wants drivers from three external partner networks to charge using its infrastructure.

The partner networks must be able to:

- Discover available charging points.
- Request roaming authorisation.
- Create and monitor charging sessions.
- Receive session information and verified meter readings.
- Retrieve completed charging records for settlement.

However, the operator previously experienced a billing defect.

The system treated a locked connector as proof that charging had started. In reality, a connector can be locked even when no electrical current is flowing.

This resulted in a **false-start billing problem**.

The system also lacked a proper recovery path for sessions that never progressed into actual charging.

The engineering solution must therefore ensure that:

- Connector locking alone never starts billing.
- Actual current draw is verified before charging is considered active.
- False starts are automatically recovered.
- Unexpected connector unlocking is handled safely.
- Meter failures do not result in invented or unverified energy readings.
- Partner API changes do not unexpectedly break existing integrations.
- Reliability is evaluated against the contracted 99.6% availability SLA.

---

## 💡 Proposed Solution

VoltPoint is designed around a versioned partner API, a controlled charging-session state machine, verified meter readings, auditable billing rules and automated compatibility checks.

The proposed architecture separates responsibilities between the charging operator and its partner networks.

| Component            | Responsibility                                                               |
| -------------------- | ---------------------------------------------------------------------------- |
| VoltPoint            | Operates the charging infrastructure and exposes partner services.           |
| Partner eMSP         | Owns the driver's account, requests authorisation and invoices the driver.   |
| Partner API          | Provides authenticated access to charging resources and session information. |
| Session Manager      | Controls charging-session states and transitions.                            |
| Meter Service        | Supplies time-stamped current and energy readings.                           |
| Billing & Settlement | Uses verified readings and agreed tariff configuration.                      |
| Audit & Monitoring   | Records events, alarms, correlation IDs and operational metrics.             |

**Responsibility boundary:** VoltPoint provides verified session and settlement records. The driver's home eMSP remains responsible for the driver's account and invoice.

---

## ⚙️ Core Engineering Rules

One of the most important parts of this project is correcting the original false-start billing defect.

### 1. Charging Detection

Billing must begin only when both conditions are satisfied:

- The connector is confirmed as locked.
- Measured current is strictly greater than **0.5 A**.

A locked connector by itself is not sufficient evidence of charging.

### 2. False-Start Recovery

If the connector remains locked but current stays at or below **0.5 A continuously for 90 seconds**:

- The session is aborted.
- The connector is instructed to unlock.
- Billing does not begin.
- An audit event is recorded.

If current rises above 0.5 A before the timeout, the low-current timer resets.

### 3. Unexpected Connector Unlock

If the connector becomes unlocked during active charging:

- Billing stops immediately.
- The session is flagged as abnormal.
- Safe termination and investigation are initiated.

### 4. Meter Unavailability

If the meter becomes unreachable:

- The last confirmed session state is held.
- An alarm is raised.
- Billing for unverified energy is suspended.
- Missing readings are never invented or extrapolated.

After recovery, readings must be validated and reconciled. If they cannot be reliably reconciled, the affected session is marked **DISPUTED** and the disputed energy is withheld from final settlement.

> The 0.5 A threshold and 90-second timeout are project-specific rules supplied by the case study, not universal EV charging standards.

---

## 🏗️ System Design & Architecture

The design pack describes how the proposed system operates and how its components interact.

It includes three principal diagrams:

### 1. Charging Session State Diagram

Describes the possible session states and the transitions between them.

It covers:

- Waiting for current.
- Charging.
- False-start timeout and abortion.
- Unexpected connector unlocking.
- Meter unavailability and recovery.
- Disputed session handling.

### 2. Roaming Authorisation Sequence Diagram

Explains the interaction between the driver, partner eMSP, VoltPoint API, authorisation service and charging infrastructure.

The partner eMSP checks the driver's eligibility and requests authorisation. VoltPoint validates the request and returns the authorisation result before a charging session can be created.

### 3. Component Architecture Diagram

Shows the major system components and their responsibilities, including:

- Partner API Gateway
- Authentication and Authorisation
- Session Manager
- Charge Point Integration
- Meter Service
- Billing and Settlement
- Audit and Monitoring

These diagrams are included in the **UML Design Pack PDF**.

---

## 🔌 Partner API Specification

The proposed API provides a stable interface for the three partner eMSPs.

**API Document ID:** `VP-API-SPEC-001`
**Version:** `1.0`
**Base path:** `/v1`

### Main API Endpoints

| Method | Endpoint                       | Purpose                                          |
| ------ | ------------------------------ | ------------------------------------------------ |
| POST   | `/oauth2/token`              | Obtain a partner access token.                   |
| GET    | `/v1/charge-points`          | Search available charging points.                |
| GET    | `/v1/charge-points/{id}`     | Retrieve charging point details.                 |
| POST   | `/v1/roaming/authorisations` | Submit a roaming authorisation request.          |
| GET    | `/v1/authorisations/{id}`    | Retrieve an authorisation result.                |
| POST   | `/v1/sessions`               | Create a session using valid authorisation.      |
| GET    | `/v1/sessions/{id}`          | Retrieve session status.                         |
| POST   | `/v1/sessions/{id}/stop`     | Request controlled session termination.          |
| GET    | `/v1/sessions/{id}/record`   | Retrieve a completed or disputed session record. |

### API Design Principles

- HTTPS-based communication.
- JSON request and response payloads.
- OAuth 2.0 client credentials for partner authentication.
- Partner-specific access scopes and data isolation.
- Correlation IDs for request traceability.
- Idempotency keys for mutating POST requests.
- Consistent error responses and documented error codes.
- Time values represented in UTC using RFC 3339 / ISO 8601.
- Verified meter readings and structured session records.

### API Versioning Strategy

The API follows Semantic Versioning principles:

| Version | Meaning                                                          |
| ------- | ---------------------------------------------------------------- |
| MAJOR   | Breaking changes requiring a new major API version.              |
| MINOR   | Backward-compatible additions.                                   |
| PATCH   | Backward-compatible corrections without public contract changes. |

### 12-Month Deprecation Policy

To protect all three partner networks, the proposed policy provides at least **12 months of notice** before retiring an old major API version.

| Timeline           | Action                                                                            |
| ------------------ | --------------------------------------------------------------------------------- |
| T-12 months        | Publish deprecation notice, affected fields, migration guide and sunset date.     |
| T-12 to T-3 months | Keep old and new versions available and provide migration support.                |
| T-3 months         | Send a final reminder and review partner migration status.                        |
| Sunset             | Retire the old version after the full notice period and partner-readiness review. |

The notice period applies independently to each partner. Different release schedules do not shorten the agreed period.

---

## 💳 Billing Rules & Settlement

Billing correctness is a major engineering requirement in VoltPoint.

The billing design ensures that only verified charging activity can contribute to a final settlement record.

### Important Billing Rules

| Rule           | Description                                                                                                                                           |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| BR-01          | Connector locking alone must never initiate billing.                                                                                                  |
| BR-02          | Billing begins only when the connector is locked and current exceeds 0.5 A.                                                                           |
| BR-03          | Current at or below 0.5 A is treated as a waiting condition.                                                                                          |
| BR-04          | Continuous low current for 90 seconds causes session abortion without an energy charge.                                                               |
| BR-05          | Current rising above the threshold before timeout resets the low-current timer.                                                                       |
| BR-06          | Unexpected unlocking during charging stops billing and flags the session.                                                                             |
| BR-07          | Meter unavailability holds the last confirmed state and suspends unverified billing.                                                                  |
| BR-08          | Meter recovery requires validation and reconciliation.                                                                                                |
| BR-09          | Unreconciled readings result in a disputed session.                                                                                                   |
| BR-10          | Disputed energy is withheld from final verified settlement.                                                                                           |
| BR-11 to BR-16 | Cover unique session records, idempotency, verified energy calculations, tariff traceability, data consistency and partner settlement responsibility. |

### Charge Detail Record (CDR)

Each completed session has a traceable record containing information such as:

- Session ID and partner ID.
- Verified start and end meter readings.
- Calculated energy consumption.
- Amount and currency.
- Meter quality and session status.
- Tariff configuration version.
- Audit reference.

For example:

| Field           | Example      |
| --------------- | ------------ |
| Session ID      | `ses-4012` |
| Partner ID      | `emsp-001` |
| Start energy    | 12.10 kWh    |
| End energy      | 14.62 kWh    |
| Energy consumed | 2.52 kWh     |
| Amount          | INR 24.00    |
| Meter quality   | VALID        |
| Status          | COMPLETED    |

The home eMSP receives the record and remains responsible for invoicing its driver.

### Audit Trail

The audit trail maintains a chronological record of important session events, including state transitions, connector status, meter readings, billing status, alarms, correlation IDs, tariff versions and dispute resolutions.

This supports billing investigations, operational monitoring and dispute handling.

---

## 🧪 White-Box Testing & Verification

The project includes an executable Python reference implementation of the charging-session logic.

The testing process applies white-box testing techniques to examine the internal control flow of the session routine.

### Testing Activities

- Control Flow Graph (CFG) construction.
- Cyclomatic complexity calculation.
- Independent basis path identification.
- Boundary-value testing.
- False-start regression testing.
- Statement coverage measurement.
- Branch coverage measurement.

### Cyclomatic Complexity

The white-box report calculates cyclomatic complexity using:

\[
V(G) = E - N + 2P
\]

Where:

- E = Number of control-flow graph edges.
- N = Number of control-flow graph nodes.
- P = Number of connected components.

The calculated cyclomatic complexity is:

\[
V(G) = 15 - 12 + 2(1) = 5
\]

Therefore, the reference routine has **five independent basis paths**.

### Test Execution Results

The report records the following execution evidence:

| Metric                |  Result |
| --------------------- | ------: |
| Total tests executed  |      14 |
| Tests passed          |      14 |
| Test failures         |       0 |
| Test errors           |       0 |
| Statements covered    | 45 / 45 |
| Statement coverage    |    100% |
| Branches covered      | 14 / 14 |
| Branch coverage       |    100% |
| Cyclomatic complexity |       5 |

**Testing environment:**

- Python 3.12.3
- Python `unittest`
- coverage.py 7.18.0
- Branch measurement enabled

### Important Test Scenarios

The test suite includes:

- Locked connector with zero current.
- Exactly 0.5 A boundary condition.
- Current above the threshold.
- False-start timeout at 90 seconds.
- Boundary test at 89 seconds.
- Unexpected connector unlocking.
- Meter outage during charging.
- Meter recovery.
- Current rising before timeout.
- False-start regression against the legacy lock-based behaviour.

The false-start regression test demonstrates that the old lock-based behaviour would incorrectly start billing, while the corrected reference logic avoids that defect.

**Coverage note:** The 100% coverage result applies to the Python reference model tested in this project. It is not a claim of production charger or hardware coverage.

---

## 📈 Availability & Reliability Analysis

VoltPoint must meet a contracted availability SLA of **99.6%**.

The case study supplies the following reliability values:

| Parameter              | Given Value |
| ---------------------- | ----------: |
| Charge points operated |       2,300 |
| MTBF                   | 1,100 hours |
| MTTR                   |     4 hours |
| Contracted SLA         |       99.6% |

### Availability Formula

\[
Availability = \frac{MTBF}{MTBF + MTTR} \times 100
\]

Substituting the given values:

\[
Availability = \frac{1100}{1100+4} \times 100
\]

\[
Availability = \frac{1100}{1104} \times 100
\]

\[
\boxed{Availability \approx 99.638\%}
\]

### SLA Comparison

| Metric                  |                  Result |
| ----------------------- | ----------------------: |
| Calculated availability |                 99.638% |
| Contracted SLA          |                 99.600% |
| Margin above SLA        | 0.038 percentage points |
| Conclusion              | Meets SLA theoretically |

Although the calculated availability is above the contracted SLA, the margin is small.

### Proposed Reliability Improvements

- Continuous monitoring and automatic fault detection.
- Faster technician response and repair.
- Availability of critical spare parts.
- Predictive maintenance for recurring failures.
- Root-cause analysis of repeated faults.
- Redundant communication paths and servers.
- Monthly availability tracking.
- Safe failover and rollback without losing or duplicating billing records.

The calculated value is a theoretical steady-state estimate from the supplied MTBF and MTTR figures, not proof of measured production availability.

---

## 🚀 DevOps & CI/CD Pipeline Design

The proposed DevOps pipeline ensures that changes to the partner API are checked before they reach production.

Since three partners depend on the same API but follow different release schedules, compatibility testing is an essential release requirement.

### Proposed Pipeline Stages

1. **Source Commit** — Developer submits a code or API contract change.
2. **Build** — Compile and prepare the application.
3. **Unit Testing** — Run session logic and regression tests.
4. **Schema Validation** — Validate request and response structures.
5. **Versioning Check** — Verify semantic versioning and breaking-change rules.
6. **Backward Compatibility Check** — Ensure existing partner contracts remain valid.
7. **Partner Contract Testing** — Execute separate contract suites for Partner 1, Partner 2 and Partner 3.
8. **Security and Integration Testing** — Validate authentication, permissions and integration behaviour.
9. **Staging and Approval** — Run pre-production verification and obtain release approval.
10. **Production Release and Monitoring** — Deploy the approved build and monitor operational health.

### Partner Contract Testing

Each partner has an independent contract suite.

These tests validate:

- Field names and data types.
- Required and optional fields.
- Allowed response values.
- HTTP status codes and error structures.
- Idempotency behaviour.
- Compatibility with additional response fields.

### Example of a Breaking Change

Suppose a developer renames the response field:

`authorizationId` → `authId`

The partner contract tests expect `authorizationId`.

The compatibility gate detects the missing field and fails the build. The change is blocked before staging or production.

This follows the central design principle:

**A partner-breaking change should fail the build, not production.**

### Release and Rollback

The proposed release process includes:

- Pre-release validation.
- Staging deployment.
- Partner sandbox verification.
- Release approval.
- Production deployment.
- Post-release monitoring.
- Rollback to the previous approved build if a partner-visible regression occurs.

The pipeline is a proposed engineering design; its illustrated contract checks are not presented as an executed production CI/CD system.

---

## 📂 Project Deliverables

This case study is organised into six main documents and supporting implementation evidence.

| No. | Deliverable               | Contents                                                                                  |
| --- | ------------------------- | ----------------------------------------------------------------------------------------- |
| 01  | Partner API Specification | Endpoints, schemas, authentication, error handling, versioning and deprecation policy.    |
| 02  | UML Design Pack           | Session state diagram, roaming authorisation sequence diagram and component architecture. |
| 03  | White-Box Test Report     | CFG, cyclomatic complexity, independent paths, test cases and coverage evidence.          |
| 04  | Billing Rules Document    | False-start prevention, meter failure handling, settlement rules and audit trail.         |
| 05  | Availability Report       | MTBF, MTTR, availability calculation, SLA comparison and remediation plan.                |
| 06  | DevOps Pipeline Design    | CI/CD stages, partner contract testing, compatibility gates and release strategy.         |

### Supporting Implementation & Test Evidence

The following files support the white-box testing deliverable:

| File                      | Purpose                                                       |
| ------------------------- | ------------------------------------------------------------- |
| `session_logic.py`      | Python reference implementation of the session-state routine. |
| `test_session_logic.py` | Automated unit and regression test suite.                     |
| `test_output.txt`       | Recorded test execution output.                               |
| `cov_output.txt`        | Recorded coverage output.                                     |

---

## ▶️ Running the Python Reference Tests

The session logic can be tested locally using Python.

### Requirements

- Python 3.12 or a compatible Python 3 version.
- `unittest` (included with Python).
- `coverage.py` for statement and branch coverage measurement.

### 1. Clone the Repository

```bash
git clone https://github.com/AkhilaAnishDas/SOFTWARE-ENGG-MAJOR-PROJ-AK.git
```

### 2. Open the Project Folder

```bash
cd SOFTWARE-ENGG-MAJOR-PROJ-AK
```

### 3. Install Coverage.py

```bash
python3 -m pip install coverage
```

### 4. Run the Unit Tests

```bash
python3 -m unittest -v test_session_logic
```

### 5. Run Tests with Branch Coverage

```bash
python3 -m coverage run --branch -m unittest test_session_logic
```

### 6. Generate the Coverage Report

```bash
python3 -m coverage report -m
```

The documented test evidence records 14 passing tests and 100% statement and branch coverage for the reference implementation.

---

## 🧰 Technologies & Engineering Concepts

### Implementation and Testing

- **Python** — Reference implementation of the session-state routine.
- **unittest** — Automated unit and regression testing.
- **coverage.py** — Statement and branch coverage measurement.

### Software Engineering Concepts

- REST API design.
- API versioning and backward compatibility.
- OAuth 2.0 client authentication.
- State-machine design.
- UML system modelling.
- White-box testing.
- Control Flow Graphs.
- Cyclomatic complexity.
- Boundary-value analysis.
- Regression testing.
- Billing integrity and auditability.
- MTBF, MTTR and availability analysis.
- CI/CD pipeline design.
- Consumer-driven contract testing.
- Semantic Versioning.
- Release management and rollback planning.

---

## 🔍 Scope & Limitations

This project is an academic engineering design and verification exercise.

The following boundaries are important:

- The partner API is a proposed specification, not a deployed commercial API.
- The Python session routine is a reference model, not production charger-control software.
- The test coverage figures apply to the reference implementation only.
- Physical charger hardware and electrical installation are outside the implementation scope.
- The CI/CD pipeline is designed and documented, not represented as an executed production pipeline.
- Production rate limits, SLA measurement windows, data-retention periods and escalation contacts require agreement with the three partners.
- Actual production availability must be measured using operational monitoring data.

These boundaries distinguish the completed academic deliverables from future production engineering work.

---

## 🌱 Future Scope

Possible extensions to the proposed system include:

- Implementing the partner API as a working backend service.
- Integrating real EV charging hardware and meter interfaces.
- Building a partner sandbox for API onboarding.
- Automating contract tests through a real CI/CD platform.
- Adding live operational dashboards for charging sessions and availability.
- Implementing production-grade monitoring, alerting and incident management.
- Expanding meter reconciliation and dispute-resolution workflows.
- Performing load, security and resilience testing with realistic partner traffic.

---

## 👩‍💻 Project Information

| Field          | Details                                                          |
| -------------- | ---------------------------------------------------------------- |
| Project        | VoltPoint – Electric Vehicle Charging Network with Open Roaming |
| Case Study     | No. 17                                                           |
| Subject        | Software Engineering & Project Management                        |
| Programme      | B.Tech – Computer Science and Engineering                       |
| Academic Batch | 2025–2029                                                       |
| Semester       | III                                                              |
| Institution    | ITM Skills University                                            |
| Student        | Akhila Anish Das                                                 |
| Roll Number    | 150096725016                                                     |
| Cohort         | Larry Page 2025–2029                                            |

---

## 🔗 Connect & Explore

**Project Repository**

[SOFTWARE-ENGG-MAJOR-PROJ-AK — GitHub](https://github.com/AkhilaAnishDas/SOFTWARE-ENGG-MAJOR-PROJ-AK)

**Developer Profile**

[Akhila Anish Das — GitHub Profile](https://github.com/AkhilaAnishDas)

---

## 📚 References

- Sommerville, I. (2016). *Software Engineering* (10th ed.). Pearson.
- Pressman, R. S., & Maxim, B. R. (2019). *Software Engineering: A Practitioner's Approach* (9th ed.). McGraw-Hill.
- McCabe, T. J. (1976). *A Complexity Measure*. IEEE Transactions on Software Engineering.
- Humble, J., & Farley, D. (2010). *Continuous Delivery*. Addison-Wesley.
- Semantic Versioning 2.0.0 — https://semver.org
- Pact Documentation — https://docs.pact.io
- Coverage.py Documentation — https://coverage.readthedocs.io
- Case Study No. 17 – VoltPoint, Software Engineering & Project Management, ITM Skills University.

---

<p align="center">
  <strong>VoltPoint — Reliable Charging. Correct Billing. Seamless Roaming.</strong>
  <br>
  Designed with a focus on engineering reliability, partner compatibility and billing integrity.
  <br><br>
  <sub>Academic Case Study • Software Engineering & Project Management • 2026</sub>
</p>
