# Product Requirements Document (PRD)

## AVMS VisitGuard Insurance Platform

**Project Title:** Automated Visa Management System (AVMS) -- VisitGuard Insurance Module

**Commissioning Authority:** Nigerian Tourism Development Authority (NTDA), Federal Republic of Nigeria

**Document Version:** 1.0

**Date:** 28 March 2026

**Classification:** Official -- Sensitive

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Product Vision & Goals](#2-product-vision--goals)
3. [User Personas & Roles](#3-user-personas--roles)
4. [Functional Requirements](#4-functional-requirements)
5. [Data Model](#5-data-model)
6. [Revenue Split Model](#6-revenue-split-model)
7. [Non-Functional Requirements](#7-non-functional-requirements)
8. [Technology Stack](#8-technology-stack)
9. [Security Requirements](#9-security-requirements)
10. [UI/UX Requirements](#10-uiux-requirements)
11. [Glossary](#11-glossary)
12. [Appendices](#12-appendices)

---

## 1. Executive Summary

The AVMS VisitGuard Insurance Platform is a digital public-infrastructure system commissioned by the Nigerian Tourism Development Authority (NTDA) to enforce, administer, and monitor mandatory visitor and tourist insurance coverage across all registered accommodation establishments in the Federal Republic of Nigeria.

The platform operates as a multi-portal web application serving five distinct stakeholder groups:

| # | Portal | Primary Stakeholder |
|---|--------|-------------------|
| 1 | Admin Portal | AVMS System Administrator |
| 2 | Hotel Portal | Hotel Managers and Front-Desk Officers |
| 3 | Insurance Portal | Licensed Insurance Partners (NAICOM-regulated) |
| 4 | NTDC Portal | NTDA Compliance Inspectors |
| 5 | Law Enforcement Portal | Intelligence Analysts (DSS, Nigeria Police, INTERPOL NCB) |

The system implements a regulated revenue-split model that distributes insurance premium collections across four beneficiary tiers: insurance partners, the federal government (NTDA), state governments, and the public-private partnership (PPP) technology partner. Visibility of the revenue-split configuration and percentages is restricted exclusively to the Admin Portal.

VisitGuard is designed to serve the dual mandate of (a) protecting visitors through guaranteed insurance coverage and (b) providing the Nigerian government with real-time intelligence on guest movements for national-security and compliance purposes.

---

## 2. Product Vision & Goals

### 2.1 Vision Statement

To establish a world-class, digitally driven visitor-insurance ecosystem that protects every hotel guest in Nigeria while enabling seamless compliance monitoring, intelligence gathering, and equitable revenue distribution for government and private-sector stakeholders.

### 2.2 Strategic Goals

| ID | Goal | Success Metric |
|----|------|---------------|
| G-01 | Ensure all hotel guests in Nigeria carry valid insurance coverage for the duration of their stay | 95%+ coverage compliance rate within 12 months of deployment |
| G-02 | Enable NTDA to monitor hotel compliance in real time | < 2 minute data-refresh latency on compliance dashboards |
| G-03 | Facilitate law-enforcement intelligence on persons of interest (POI) across the hospitality sector | Cross-hotel triangulation search returns results in < 3 seconds |
| G-04 | Automate revenue collection and distribution under the approved split model | Zero manual intervention in premium disbursement after policy issuance |
| G-05 | Provide a single-pane-of-glass dashboard per stakeholder role | Role-specific portal with < 3 click access to any primary function |
| G-06 | Digitise hotel-guest registration records nationwide | 100% of participating hotels submitting records electronically |

### 2.3 Regulatory Alignment

- **NAICOM Regulations:** All insurance partners must hold a valid National Insurance Commission (NAICOM) licence.
- **CAC Registration:** All entities (hotels, insurers) must possess a valid Corporate Affairs Commission (CAC) RC Number.
- **NDPR Compliance:** Guest personal data handling must comply with the Nigeria Data Protection Regulation (NDPR).
- **NTDA Act:** The platform implements NTDA's statutory authority to regulate tourism-sector insurance.

---

## 3. User Personas & Roles

### 3.1 Portal Overview

The platform is organised into five isolated portals. Each portal has its own authentication context, navigation structure, dashboard, and data-access boundary. No portal can access the views or data of another portal except where explicitly specified in this document.

### 3.2 Persona Definitions

#### 3.2.1 Admin Portal -- System Administrator

| Attribute | Detail |
|-----------|--------|
| **Role ID** | `ADMIN` |
| **Job Title** | AVMS System Administrator |
| **Organisation** | NTDA / PPP Technology Partner |
| **Primary Goals** | Full system oversight; user lifecycle management; hotel and insurer registration; revenue-split configuration |
| **Key Privilege** | Only role with visibility into revenue-split percentages and configuration |
| **Access Level** | Unrestricted read/write across all platform entities |

**Narrative:** The System Administrator is responsible for onboarding hotels and insurance companies, managing platform users across all portals, configuring the revenue-split model, and monitoring aggregate system health. This is the only role that can see or modify how premium revenue is divided among stakeholders.

#### 3.2.2 Hotel Portal -- Hotel Manager

| Attribute | Detail |
|-----------|--------|
| **Role ID** | `HOTEL` |
| **Job Title** | Hotel Manager / Front-Desk Officer |
| **Organisation** | Registered Accommodation Establishment |
| **Primary Goals** | Register guest reservations; issue insurance policies; process premium payments; maintain compliance |
| **Key Privilege** | Can issue insurance policies on behalf of guests |
| **Access Level** | Own-hotel data only |

**Narrative:** The Hotel Manager operates from the front desk or back office. When a guest checks in, the manager creates a reservation record, selects the appropriate insurance coverage tier, collects payment, and issues the policy. The hotel portal shows only data belonging to that specific hotel.

#### 3.2.3 Insurance Portal -- Insurance Agent

| Attribute | Detail |
|-----------|--------|
| **Role ID** | `INSURANCE` |
| **Job Title** | Insurance Agent / Portfolio Manager |
| **Organisation** | NAICOM-Licensed Insurance Company |
| **Primary Goals** | Monitor policy portfolio; manage signed hotels; track revenue wallet; generate reports |
| **Key Privilege** | Access to revenue wallet showing the insurer's earnings (amount only, not split percentages) |
| **Access Level** | Policies issued under this insurer only; signed-hotel list |

**Narrative:** The Insurance Agent monitors all policies written under their company, manages relationships with contracted hotels, tracks their earnings in the revenue wallet, and generates periodic reports. Critically, the Insurance Portal displays only the insurer's share amount -- it does not reveal the underlying split percentages or the amounts allocated to other beneficiaries.

#### 3.2.4 NTDC Portal -- NTDA Compliance Inspector

| Attribute | Detail |
|-----------|--------|
| **Role ID** | `NTDC` |
| **Job Title** | NTDA Compliance Inspector / Monitoring Officer |
| **Organisation** | Nigerian Tourism Development Authority |
| **Primary Goals** | Monitor hotel compliance nationwide; review all insurance records and reservations; issue non-compliance notices |
| **Key Privilege** | Platform-wide read access to all hotel, reservation, and insurance data |
| **Access Level** | Read-only across all hotels and policies; write access for compliance notices and alerts |

**Narrative:** The NTDA Inspector has a bird's-eye view of the entire platform. They can drill down into any hotel's compliance status, review all insurance records platform-wide, examine all guest reservations, and issue formal non-compliance notices. They cannot modify hotel or policy data, nor can they view revenue-split configurations.

#### 3.2.5 Law Enforcement Portal -- Intelligence Analyst

| Attribute | Detail |
|-----------|--------|
| **Role ID** | `LAW_ENFORCEMENT` |
| **Job Title** | Intelligence Analyst / DSS Officer |
| **Organisation** | Department of State Services (DSS), Nigeria Police Force (NPF), INTERPOL NCB Abuja |
| **Primary Goals** | Manage watchlists; track persons of interest; locate missing persons; perform guest triangulation searches |
| **Key Privilege** | Cross-hotel guest search and triangulation capabilities; classified alert system |
| **Access Level** | Read access to guest and reservation data across all hotels; write access for watchlists, cases, and alerts |

**Narrative:** The Intelligence Analyst uses the platform as a hospitality-sector intelligence tool. They maintain a watchlist of persons of interest (POI), manage missing-persons cases, and use the triangulation search to cross-reference guest data across every hotel on the platform. All data within this portal is classified and subject to additional access controls.

### 3.3 Demo Credentials

For development, testing, and stakeholder demonstration purposes, each portal shall be pre-seeded with functional demo credentials.

| Portal | Email | Password | Display Name |
|--------|-------|----------|--------------|
| Admin | admin@avms.gov.ng | admin123 | System Administrator |
| Hotel | hotel@avms.gov.ng | hotel123 | Grand Lagos Hotel |
| Insurance | insurance@avms.gov.ng | insurance123 | AXA Mansard Insurance |
| NTDC | ntdc@avms.gov.ng | ntdc123 | NTDA Inspector General |
| Law Enforcement | law@avms.gov.ng | law123 | DSS Intelligence Unit |

> **Note:** Demo credentials are for development and staging environments only. Production deployment must enforce strong-password policies and multi-factor authentication.

---

## 4. Functional Requirements

### 4.1 Authentication & Authorisation

#### 4.1.1 Authentication

| ID | Requirement | Priority |
|----|------------|----------|
| AUTH-01 | The system shall provide a credential-based login page for each portal | P0 |
| AUTH-02 | Each portal shall have a distinct login URL path (e.g., `/admin/login`, `/hotel/login`) | P0 |
| AUTH-03 | Passwords shall be hashed using bcrypt with a minimum cost factor of 10 | P0 |
| AUTH-04 | The system shall issue session tokens upon successful authentication | P0 |
| AUTH-05 | Sessions shall expire after 24 hours of inactivity | P1 |
| AUTH-06 | The system shall display appropriate error messages for invalid credentials | P0 |
| AUTH-07 | Demo credentials (Section 3.3) shall be pre-seeded in the database | P0 |

#### 4.1.2 Authorisation (RBAC)

| ID | Requirement | Priority |
|----|------------|----------|
| RBAC-01 | The system shall implement role-based access control with five roles: `ADMIN`, `HOTEL`, `INSURANCE`, `NTDC`, `LAW_ENFORCEMENT` | P0 |
| RBAC-02 | Each authenticated user shall be assigned exactly one role | P0 |
| RBAC-03 | Portal routes shall be protected by middleware that verifies the user's role matches the portal | P0 |
| RBAC-04 | Unauthorised access attempts shall redirect to the appropriate login page | P0 |
| RBAC-05 | API endpoints shall validate role permissions before processing requests | P0 |
| RBAC-06 | Revenue-split configuration data shall be accessible only to users with the `ADMIN` role | P0 |
| RBAC-07 | Law-enforcement data (POI, missing persons, triangulation) shall be accessible only to users with the `LAW_ENFORCEMENT` role | P0 |

#### 4.1.3 Session Management

| ID | Requirement | Priority |
|----|------------|----------|
| SESS-01 | Sessions shall be managed via NextAuth.js v5 using JWT strategy | P0 |
| SESS-02 | Session tokens shall include user ID, role, and associated entity ID (hotel ID, insurer ID, etc.) | P0 |
| SESS-03 | The system shall provide a logout function that invalidates the current session | P0 |
| SESS-04 | Concurrent sessions from the same user account shall be permitted | P2 |

---

### 4.2 Admin Portal Features

#### 4.2.1 System Dashboard

The Admin dashboard provides a top-level operational summary of the entire platform.

| ID | Requirement | Priority |
|----|------------|----------|
| ADM-DASH-01 | Display total number of registered hotels | P0 |
| ADM-DASH-02 | Display total number of registered insurance companies | P0 |
| ADM-DASH-03 | Display total number of registered guests | P0 |
| ADM-DASH-04 | Display total revenue collected (in NGN) | P0 |
| ADM-DASH-05 | Display total number of platform users | P0 |
| ADM-DASH-06 | Display overall compliance percentage across all hotels | P0 |
| ADM-DASH-07 | Dashboard data shall refresh on page load | P0 |
| ADM-DASH-08 | Display stat cards with coloured top-border indicators | P1 |

#### 4.2.2 User Management

| ID | Requirement | Priority |
|----|------------|----------|
| ADM-USR-01 | List all platform users with role, status, email, and creation date | P0 |
| ADM-USR-02 | Create new user with name, email, password, role, and optional entity association | P0 |
| ADM-USR-03 | Edit existing user details (name, email, role) | P0 |
| ADM-USR-04 | Suspend a user account (prevent login while preserving data) | P0 |
| ADM-USR-05 | Reactivate a suspended user account | P0 |
| ADM-USR-06 | Delete a user account (soft delete) | P1 |
| ADM-USR-07 | Filter users by role | P1 |
| ADM-USR-08 | Search users by name or email | P1 |

#### 4.2.3 Hotel Management

| ID | Requirement | Priority |
|----|------------|----------|
| ADM-HTL-01 | Register a new hotel with: name, address, state, LGA, star rating, total rooms, contact details, CAC RC number | P0 |
| ADM-HTL-02 | List all registered hotels with status and compliance indicators | P0 |
| ADM-HTL-03 | View detailed hotel profile including compliance history | P0 |
| ADM-HTL-04 | Edit hotel details | P1 |
| ADM-HTL-05 | Activate or deactivate a hotel | P0 |
| ADM-HTL-06 | Assign an insurance company to a hotel | P0 |
| ADM-HTL-07 | Monitor per-hotel compliance rate | P1 |

#### 4.2.4 Insurance Company Management

| ID | Requirement | Priority |
|----|------------|----------|
| ADM-INS-01 | Register a new insurance company with: name, NAICOM licence number, CAC RC number, contact details, address | P0 |
| ADM-INS-02 | List all registered insurance companies with status | P0 |
| ADM-INS-03 | View detailed insurer profile including signed hotels and policy count | P0 |
| ADM-INS-04 | Edit insurer details | P1 |
| ADM-INS-05 | Activate or deactivate an insurer | P0 |
| ADM-INS-06 | Validate NAICOM licence number format on registration | P1 |

#### 4.2.5 Revenue Configuration (Admin-Exclusive)

| ID | Requirement | Priority |
|----|------------|----------|
| ADM-REV-01 | Display current revenue-split percentages for all four beneficiary tiers | P0 |
| ADM-REV-02 | Allow modification of split percentages (must total 100%) | P0 |
| ADM-REV-03 | Validate that split percentages sum to exactly 100% before saving | P0 |
| ADM-REV-04 | Display revenue split as: Insurance Partners (55%), NTDA/Federal Govt (20%), State Govt (15%), PPP Tech Partner (10%) by default | P0 |
| ADM-REV-05 | Log all changes to revenue-split configuration with timestamp and user ID | P0 |
| ADM-REV-06 | Require confirmation dialog before saving changes to the split model | P1 |
| ADM-REV-07 | Revenue-split API endpoints shall reject all non-ADMIN requests with HTTP 403 | P0 |
| ADM-REV-08 | Revenue-split page and data shall not appear in any other portal's navigation or API responses | P0 |
| ADM-REV-09 | Changes to revenue split shall require multi-authority approval (minimum two admin users) before taking effect | P2 |

---

### 4.3 Hotel Portal Features

#### 4.3.1 Hotel Dashboard

| ID | Requirement | Priority |
|----|------------|----------|
| HTL-DASH-01 | Display number of guests checked in today | P0 |
| HTL-DASH-02 | Display count of active insurance policies | P0 |
| HTL-DASH-03 | Display count of pending payments | P0 |
| HTL-DASH-04 | Display hotel compliance percentage | P0 |
| HTL-DASH-05 | Display recent reservations list (last 10) | P1 |
| HTL-DASH-06 | All data scoped to the authenticated hotel only | P0 |

#### 4.3.2 Reservation Management

| ID | Requirement | Priority |
|----|------------|----------|
| HTL-RES-01 | Create a new reservation with the following guest details: full name, nationality, date of birth, gender | P0 |
| HTL-RES-02 | Capture guest identification: passport number (for foreign nationals) or NIN (for Nigerian citizens) | P0 |
| HTL-RES-03 | Capture room information: room number, room type | P0 |
| HTL-RES-04 | Capture stay duration: check-in date, check-out date | P0 |
| HTL-RES-05 | Auto-generate a unique reservation reference number | P0 |
| HTL-RES-06 | List all reservations for this hotel with search and filter capabilities | P0 |
| HTL-RES-07 | View reservation detail in a modal dialog | P1 |
| HTL-RES-08 | Edit reservation (before check-out only) | P1 |
| HTL-RES-09 | Cancel reservation with reason | P1 |
| HTL-RES-10 | Capture guest phone number and email (optional) | P1 |
| HTL-RES-11 | Capture guest next-of-kin details (name, phone) | P2 |

#### 4.3.3 Insurance Record Management

| ID | Requirement | Priority |
|----|------------|----------|
| HTL-INS-01 | Issue a new insurance policy linked to an active reservation | P0 |
| HTL-INS-02 | Select coverage type from: Comprehensive, Terrorism & Medical, Terrorism Only | P0 |
| HTL-INS-03 | Auto-calculate premium amount based on coverage type and stay duration | P0 |
| HTL-INS-04 | Auto-generate a unique policy number | P0 |
| HTL-INS-05 | Record the issuing insurance company (from the hotel's assigned insurer) | P0 |
| HTL-INS-06 | Set policy status: Active, Expired, Cancelled | P0 |
| HTL-INS-07 | List all insurance records for this hotel | P0 |
| HTL-INS-08 | View policy detail in a modal dialog | P1 |
| HTL-INS-09 | Display coverage period (aligned with reservation check-in/check-out) | P0 |

**Coverage Type Definitions:**

| Coverage Type | Code | Description |
|--------------|------|-------------|
| Comprehensive | COMP | Full coverage including medical, accident, property, terrorism, and travel disruption |
| Terrorism & Medical | TERR_MED | Coverage for terrorism-related incidents and medical emergencies |
| Terrorism Only | TERR | Minimum mandatory coverage for terrorism-related incidents only |

#### 4.3.4 Payment Processing

| ID | Requirement | Priority |
|----|------------|----------|
| HTL-PAY-01 | Process premium payment for an issued insurance policy | P0 |
| HTL-PAY-02 | Support payment methods: Bank Transfer, Card Payment, USSD, Direct Debit | P0 |
| HTL-PAY-03 | Record payment amount in Nigerian Naira (NGN / ₦) | P0 |
| HTL-PAY-04 | Auto-generate a unique transaction reference | P0 |
| HTL-PAY-05 | Set payment status: Pending, Completed, Failed, Refunded | P0 |
| HTL-PAY-06 | Link payment to the corresponding insurance record | P0 |
| HTL-PAY-07 | Display payment confirmation with receipt details | P1 |

**Payment Method Definitions:**

| Method | Code | Description |
|--------|------|-------------|
| Bank Transfer | BANK_TRANSFER | Direct bank-to-bank transfer via NIBSS |
| Card Payment | CARD | Debit/credit card via payment gateway |
| USSD | USSD | Unstructured Supplementary Service Data mobile payment |
| Direct Debit | DIRECT_DEBIT | Pre-authorised direct debit from bank account |

#### 4.3.5 Transaction History

| ID | Requirement | Priority |
|----|------------|----------|
| HTL-TXN-01 | List all payment transactions for this hotel | P0 |
| HTL-TXN-02 | Filter transactions by date range, status, and payment method | P1 |
| HTL-TXN-03 | Display transaction totals and summary statistics | P1 |
| HTL-TXN-04 | View transaction detail in a modal dialog | P1 |

#### 4.3.6 Hotel Profile Management

| ID | Requirement | Priority |
|----|------------|----------|
| HTL-PRF-01 | View hotel profile details (name, address, star rating, rooms, contact) | P0 |
| HTL-PRF-02 | Edit contact details (phone, email) | P1 |
| HTL-PRF-03 | View assigned insurance company | P0 |
| HTL-PRF-04 | View compliance status and history | P1 |

---

### 4.4 Insurance Portal Features

#### 4.4.1 Portfolio Dashboard

| ID | Requirement | Priority |
|----|------------|----------|
| INS-DASH-01 | Display total count of active policies under this insurer | P0 |
| INS-DASH-02 | Display current wallet balance (insurer's share only) | P0 |
| INS-DASH-03 | Display count of signed (contracted) hotels | P0 |
| INS-DASH-04 | Display total earnings to date (insurer's share only) | P0 |
| INS-DASH-05 | Display recent policy activity (last 10 policies) | P1 |
| INS-DASH-06 | All monetary values displayed as insurer's share amount only; split percentages shall NOT be displayed | P0 |

#### 4.4.2 Guest Records (Policy Portfolio)

| ID | Requirement | Priority |
|----|------------|----------|
| INS-POL-01 | List all insurance policies issued under this insurer | P0 |
| INS-POL-02 | Display guest name, policy number, coverage type, dates, status, and premium amount | P0 |
| INS-POL-03 | Filter by coverage type, status, and date range | P1 |
| INS-POL-04 | Search by guest name or policy number | P1 |
| INS-POL-05 | View policy detail in a modal dialog | P1 |

#### 4.4.3 Signed Hotels

| ID | Requirement | Priority |
|----|------------|----------|
| INS-HTL-01 | List all hotels contracted to this insurer | P0 |
| INS-HTL-02 | Display hotel name, location, star rating, and total policies issued | P0 |
| INS-HTL-03 | Display performance metrics per hotel (policy count, total premiums, compliance rate) | P1 |
| INS-HTL-04 | View hotel detail in a modal dialog | P1 |

#### 4.4.4 Revenue Wallet

| ID | Requirement | Priority |
|----|------------|----------|
| INS-WAL-01 | Display current wallet balance (insurer's share amount in NGN) | P0 |
| INS-WAL-02 | Display transaction history of wallet credits and debits | P0 |
| INS-WAL-03 | Submit withdrawal request for available balance | P1 |
| INS-WAL-04 | Display withdrawal request status (Pending, Approved, Completed, Rejected) | P1 |
| INS-WAL-05 | Display only the insurer's share amount per transaction; do NOT display split percentages | P0 |
| INS-WAL-06 | Do NOT display, reference, or infer the revenue-split model in any wallet view | P0 |

#### 4.4.5 Reports & Analytics

| ID | Requirement | Priority |
|----|------------|----------|
| INS-RPT-01 | Generate coverage-breakdown report (policies by coverage type) | P1 |
| INS-RPT-02 | Generate hotel-performance report (policies per hotel, premiums per hotel) | P1 |
| INS-RPT-03 | Generate monthly earnings summary | P1 |
| INS-RPT-04 | Support report export in CSV format | P2 |

---

### 4.5 NTDC Portal Features

#### 4.5.1 Compliance Dashboard

| ID | Requirement | Priority |
|----|------------|----------|
| NTD-DASH-01 | Display total number of registered hotels platform-wide | P0 |
| NTD-DASH-02 | Display overall compliance rate as a percentage | P0 |
| NTD-DASH-03 | Display count of pending compliance reviews | P0 |
| NTD-DASH-04 | Display count of active non-compliance alerts | P0 |
| NTD-DASH-05 | Display compliance trend (monthly compliance rate) | P1 |
| NTD-DASH-06 | Display geographic distribution of hotels by state | P2 |

#### 4.5.2 Hotel Compliance Monitoring

| ID | Requirement | Priority |
|----|------------|----------|
| NTD-CMP-01 | List all registered hotels with compliance status indicators (Compliant, Non-Compliant, Under Review) | P0 |
| NTD-CMP-02 | View detailed compliance profile per hotel (insurance coverage rate, outstanding policies, last inspection) | P0 |
| NTD-CMP-03 | Send compliance notice to a hotel (formal notification of non-compliance) | P0 |
| NTD-CMP-04 | Filter hotels by compliance status, state, and star rating | P1 |
| NTD-CMP-05 | Search hotels by name or RC number | P1 |
| NTD-CMP-06 | Flag hotel for escalated review | P1 |

#### 4.5.3 All Insurance Records

| ID | Requirement | Priority |
|----|------------|----------|
| NTD-INS-01 | List all insurance records across the entire platform | P0 |
| NTD-INS-02 | Display policy number, guest name, hotel name, insurer, coverage type, status, dates | P0 |
| NTD-INS-03 | Filter by hotel, insurer, coverage type, status, and date range | P1 |
| NTD-INS-04 | Search by policy number or guest name | P1 |
| NTD-INS-05 | View policy detail in a modal dialog | P1 |

#### 4.5.4 All Reservations

| ID | Requirement | Priority |
|----|------------|----------|
| NTD-RES-01 | List all guest reservations across the entire platform | P0 |
| NTD-RES-02 | Display reservation reference, guest name, hotel name, dates, insurance status | P0 |
| NTD-RES-03 | Filter by hotel, date range, insurance status | P1 |
| NTD-RES-04 | Search by guest name, passport number, or NIN | P1 |
| NTD-RES-05 | Identify reservations without associated insurance policies (non-compliant) | P0 |

#### 4.5.5 Non-Compliance Alerts

| ID | Requirement | Priority |
|----|------------|----------|
| NTD-ALT-01 | List all active non-compliance alerts | P0 |
| NTD-ALT-02 | Create a new non-compliance alert for a hotel | P0 |
| NTD-ALT-03 | Set alert severity: Low, Medium, High, Critical | P0 |
| NTD-ALT-04 | Issue formal non-compliance notice (generates a notice reference number) | P0 |
| NTD-ALT-05 | Resolve an alert (mark as addressed) | P0 |
| NTD-ALT-06 | View alert history per hotel | P1 |

#### 4.5.6 Report Downloads

| ID | Requirement | Priority |
|----|------------|----------|
| NTD-RPT-01 | Generate compliance summary report (all hotels, compliance rates) | P1 |
| NTD-RPT-02 | Generate insurance coverage report (policies by type, status, hotel) | P1 |
| NTD-RPT-03 | Generate reservation report (all bookings for a date range) | P1 |
| NTD-RPT-04 | Support export in CSV format | P1 |
| NTD-RPT-05 | Support export in PDF format | P2 |
| NTD-RPT-06 | Support export in Excel (XLSX) format | P2 |

---

### 4.6 Law Enforcement Portal Features

#### 4.6.1 Intelligence Dashboard

| ID | Requirement | Priority |
|----|------------|----------|
| LEA-DASH-01 | Display count of active security alerts | P0 |
| LEA-DASH-02 | Display count of persons of interest (POI) on watchlist | P0 |
| LEA-DASH-03 | Display count of currently tracked guests (guests matching POI or missing-person criteria) | P0 |
| LEA-DASH-04 | Display count of active investigation cases | P0 |
| LEA-DASH-05 | Display recent alert activity feed | P1 |
| LEA-DASH-06 | All data classified as OFFICIAL-SENSITIVE by default | P0 |

#### 4.6.2 Persons of Interest (POI) / Watchlist

| ID | Requirement | Priority |
|----|------------|----------|
| LEA-POI-01 | Maintain a watchlist of persons of interest | P0 |
| LEA-POI-02 | Add a POI with: full name, aliases, nationality, identification numbers (passport/NIN), physical description, photograph reference, reason for interest | P0 |
| LEA-POI-03 | Set POI priority level: Low, Medium, High, Critical | P0 |
| LEA-POI-04 | Set POI status: Active, Resolved, Archived | P0 |
| LEA-POI-05 | Remove or archive a POI from the active watchlist | P0 |
| LEA-POI-06 | Auto-alert when a guest matching POI criteria checks into any hotel | P1 |
| LEA-POI-07 | Link POI records to matching guest reservation records | P1 |
| LEA-POI-08 | Search watchlist by name, nationality, or identification number | P0 |

#### 4.6.3 Missing Persons

| ID | Requirement | Priority |
|----|------------|----------|
| LEA-MIS-01 | Create a missing-person case with: full name, date of birth, last known location, physical description, photograph reference, reporting agency, case reference | P0 |
| LEA-MIS-02 | Set case status: Open, Under Investigation, Located, Closed | P0 |
| LEA-MIS-03 | Set case priority: Low, Medium, High, Critical | P0 |
| LEA-MIS-04 | Generate hotel alerts for missing-person cases (broadcast to hotel-matching engine) | P1 |
| LEA-MIS-05 | Link missing-person record to matching guest reservation if located | P1 |
| LEA-MIS-06 | List all missing-person cases with filters for status and priority | P0 |
| LEA-MIS-07 | Close case with resolution notes | P1 |

#### 4.6.4 Guest Triangulation Search

| ID | Requirement | Priority |
|----|------------|----------|
| LEA-TRI-01 | Provide a search interface that queries guest records across ALL hotels on the platform | P0 |
| LEA-TRI-02 | Search by full name (partial match supported) | P0 |
| LEA-TRI-03 | Search by passport number (exact match) | P0 |
| LEA-TRI-04 | Search by NIN (exact match) | P0 |
| LEA-TRI-05 | Search by nationality | P0 |
| LEA-TRI-06 | Search by date range (check-in period) | P1 |
| LEA-TRI-07 | Display results showing: guest details, hotel name, room number, check-in/out dates, insurance status | P0 |
| LEA-TRI-08 | Highlight results that match active POI or missing-person records | P1 |
| LEA-TRI-09 | Support multi-criteria search (combine name + nationality + date range) | P1 |
| LEA-TRI-10 | Return results in < 3 seconds for datasets up to 100,000 reservation records | P1 |

#### 4.6.5 Hotel Reservations Intelligence

| ID | Requirement | Priority |
|----|------------|----------|
| LEA-RES-01 | Display all hotel reservations platform-wide in a classified intelligence view | P0 |
| LEA-RES-02 | Display guest name, nationality, identification, hotel, room, dates | P0 |
| LEA-RES-03 | Flag reservations matching POI or missing-person criteria | P1 |
| LEA-RES-04 | Filter by hotel, nationality, date range | P1 |
| LEA-RES-05 | Export results in CSV format (classified) | P2 |

#### 4.6.6 Security Alerts

| ID | Requirement | Priority |
|----|------------|----------|
| LEA-ALT-01 | Create a new security alert with: title, description, severity, associated entity (hotel, guest, POI) | P0 |
| LEA-ALT-02 | Set alert severity: Low, Medium, High, Critical | P0 |
| LEA-ALT-03 | Set alert status: Active, Under Investigation, Resolved, Escalated | P0 |
| LEA-ALT-04 | Resolve an alert with resolution notes | P0 |
| LEA-ALT-05 | Escalate an alert (flags for senior analyst review) | P1 |
| LEA-ALT-06 | List all alerts with filters for severity, status, and date | P0 |
| LEA-ALT-07 | Link alert to POI, missing-person, or reservation records | P1 |

#### 4.6.7 Organisation Management

| ID | Requirement | Priority |
|----|------------|----------|
| LEA-ORG-01 | List all agents/analysts within the law-enforcement organisation | P0 |
| LEA-ORG-02 | Add a new agent/analyst with: name, badge number, rank, unit, clearance level | P1 |
| LEA-ORG-03 | Edit agent/analyst details | P1 |
| LEA-ORG-04 | Deactivate an agent/analyst account | P1 |
| LEA-ORG-05 | Assign cases to specific agents/analysts | P2 |

---

## 5. Data Model

### 5.1 Entity Relationship Overview

The following entities form the core data model of the AVMS VisitGuard platform.

```
Users ──────────┐
                 │
Hotels ──────────┼── Reservations ── Insurance Records ── Transactions
                 │         │
Insurers ────────┘         │
                           │
POI ─────────────────── Matches
                           │
Missing Persons ─────── Matches
                           │
Alerts ────────────────────┘

Revenue Config (standalone, admin-only)
```

### 5.2 Entity Definitions

#### 5.2.1 User

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | String (UUID) | PK, auto-generated | Unique user identifier |
| email | String | Unique, required | Login email address |
| password | String | Required, hashed | Bcrypt-hashed password |
| name | String | Required | Display name |
| role | Enum | Required | One of: ADMIN, HOTEL, INSURANCE, NTDC, LAW_ENFORCEMENT |
| status | Enum | Default: ACTIVE | ACTIVE, SUSPENDED, DELETED |
| hotelId | String (UUID) | FK, nullable | Associated hotel (for HOTEL role) |
| insurerId | String (UUID) | FK, nullable | Associated insurer (for INSURANCE role) |
| createdAt | DateTime | Auto-generated | Account creation timestamp |
| updatedAt | DateTime | Auto-updated | Last modification timestamp |

#### 5.2.2 Hotel

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | String (UUID) | PK, auto-generated | Unique hotel identifier |
| name | String | Required | Hotel name |
| address | String | Required | Street address |
| state | String | Required | Nigerian state |
| lga | String | Required | Local Government Area |
| starRating | Integer | 1-5 | Hotel star classification |
| totalRooms | Integer | Required | Total room count |
| contactPhone | String | Required | Primary phone number |
| contactEmail | String | Required | Primary email address |
| rcNumber | String | Unique, required | CAC Registration number |
| insurerId | String (UUID) | FK, nullable | Assigned insurance company |
| status | Enum | Default: ACTIVE | ACTIVE, INACTIVE, SUSPENDED |
| complianceRate | Float | Default: 0.0 | Current compliance percentage |
| createdAt | DateTime | Auto-generated | Registration timestamp |
| updatedAt | DateTime | Auto-updated | Last modification timestamp |

#### 5.2.3 Insurer

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | String (UUID) | PK, auto-generated | Unique insurer identifier |
| name | String | Required | Company name |
| naicomLicense | String | Unique, required | NAICOM licence number |
| rcNumber | String | Unique, required | CAC Registration number |
| address | String | Required | Registered address |
| contactPhone | String | Required | Primary phone number |
| contactEmail | String | Required | Primary email address |
| walletBalance | Float | Default: 0.0 | Current wallet balance (NGN) |
| status | Enum | Default: ACTIVE | ACTIVE, INACTIVE, SUSPENDED |
| createdAt | DateTime | Auto-generated | Registration timestamp |
| updatedAt | DateTime | Auto-updated | Last modification timestamp |

#### 5.2.4 Guest

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | String (UUID) | PK, auto-generated | Unique guest identifier |
| fullName | String | Required | Guest full name |
| nationality | String | Required | Country of nationality |
| dateOfBirth | DateTime | Required | Date of birth |
| gender | Enum | Required | MALE, FEMALE, OTHER |
| passportNumber | String | Nullable | International passport number |
| nin | String | Nullable | National Identification Number (Nigerian citizens) |
| phone | String | Nullable | Phone number |
| email | String | Nullable | Email address |
| nextOfKinName | String | Nullable | Next-of-kin full name |
| nextOfKinPhone | String | Nullable | Next-of-kin phone number |
| createdAt | DateTime | Auto-generated | Record creation timestamp |

> **Validation Rule:** At least one of `passportNumber` or `nin` must be provided.

#### 5.2.5 Reservation

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | String (UUID) | PK, auto-generated | Unique reservation identifier |
| referenceNumber | String | Unique, auto-generated | Human-readable reference (e.g., RES-20260328-0001) |
| hotelId | String (UUID) | FK, required | Hotel where reservation is made |
| guestId | String (UUID) | FK, required | Associated guest record |
| roomNumber | String | Required | Assigned room number |
| roomType | String | Required | Room category (Standard, Deluxe, Suite, etc.) |
| checkInDate | DateTime | Required | Scheduled check-in date |
| checkOutDate | DateTime | Required | Scheduled check-out date |
| status | Enum | Default: CONFIRMED | CONFIRMED, CHECKED_IN, CHECKED_OUT, CANCELLED |
| createdAt | DateTime | Auto-generated | Reservation creation timestamp |
| updatedAt | DateTime | Auto-updated | Last modification timestamp |

#### 5.2.6 InsuranceRecord

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | String (UUID) | PK, auto-generated | Unique policy identifier |
| policyNumber | String | Unique, auto-generated | Human-readable policy number (e.g., VG-20260328-0001) |
| reservationId | String (UUID) | FK, required | Linked reservation |
| guestId | String (UUID) | FK, required | Insured guest |
| hotelId | String (UUID) | FK, required | Issuing hotel |
| insurerId | String (UUID) | FK, required | Underwriting insurer |
| coverageType | Enum | Required | COMPREHENSIVE, TERRORISM_MEDICAL, TERRORISM_ONLY |
| premiumAmount | Float | Required | Premium amount in NGN |
| coverageStartDate | DateTime | Required | Coverage start (aligned with check-in) |
| coverageEndDate | DateTime | Required | Coverage end (aligned with check-out) |
| status | Enum | Default: ACTIVE | ACTIVE, EXPIRED, CANCELLED |
| createdAt | DateTime | Auto-generated | Policy issuance timestamp |

#### 5.2.7 Transaction

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | String (UUID) | PK, auto-generated | Unique transaction identifier |
| referenceNumber | String | Unique, auto-generated | Transaction reference (e.g., TXN-20260328-0001) |
| insuranceRecordId | String (UUID) | FK, required | Linked insurance policy |
| hotelId | String (UUID) | FK, required | Hotel that processed payment |
| amount | Float | Required | Total amount in NGN |
| paymentMethod | Enum | Required | BANK_TRANSFER, CARD, USSD, DIRECT_DEBIT |
| status | Enum | Default: PENDING | PENDING, COMPLETED, FAILED, REFUNDED |
| createdAt | DateTime | Auto-generated | Transaction timestamp |

#### 5.2.8 PersonOfInterest (POI)

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | String (UUID) | PK, auto-generated | Unique POI identifier |
| fullName | String | Required | POI full name |
| aliases | String | Nullable | Known aliases (comma-separated) |
| nationality | String | Required | Country of nationality |
| passportNumber | String | Nullable | Passport number |
| nin | String | Nullable | National Identification Number |
| description | String | Nullable | Physical description / notes |
| reason | String | Required | Reason for interest |
| priority | Enum | Required | LOW, MEDIUM, HIGH, CRITICAL |
| status | Enum | Default: ACTIVE | ACTIVE, RESOLVED, ARCHIVED |
| addedBy | String (UUID) | FK, required | User who added the POI |
| createdAt | DateTime | Auto-generated | Record creation timestamp |
| updatedAt | DateTime | Auto-updated | Last modification timestamp |

#### 5.2.9 MissingPerson

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | String (UUID) | PK, auto-generated | Unique case identifier |
| fullName | String | Required | Missing person's full name |
| dateOfBirth | DateTime | Nullable | Date of birth |
| lastKnownLocation | String | Required | Last known location |
| description | String | Required | Physical description |
| reportingAgency | String | Required | Agency that filed the report |
| caseReference | String | Unique, required | External case reference number |
| priority | Enum | Required | LOW, MEDIUM, HIGH, CRITICAL |
| status | Enum | Default: OPEN | OPEN, UNDER_INVESTIGATION, LOCATED, CLOSED |
| assignedTo | String (UUID) | FK, nullable | Assigned analyst |
| resolutionNotes | String | Nullable | Notes upon case closure |
| createdAt | DateTime | Auto-generated | Case creation timestamp |
| updatedAt | DateTime | Auto-updated | Last modification timestamp |

#### 5.2.10 Alert

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | String (UUID) | PK, auto-generated | Unique alert identifier |
| title | String | Required | Alert title |
| description | String | Required | Alert details |
| type | Enum | Required | COMPLIANCE, SECURITY, SYSTEM |
| severity | Enum | Required | LOW, MEDIUM, HIGH, CRITICAL |
| status | Enum | Default: ACTIVE | ACTIVE, UNDER_INVESTIGATION, RESOLVED, ESCALATED |
| hotelId | String (UUID) | FK, nullable | Associated hotel |
| guestId | String (UUID) | FK, nullable | Associated guest |
| poiId | String (UUID) | FK, nullable | Associated POI |
| missingPersonId | String (UUID) | FK, nullable | Associated missing-person case |
| createdBy | String (UUID) | FK, required | User who created the alert |
| resolvedBy | String (UUID) | FK, nullable | User who resolved the alert |
| resolutionNotes | String | Nullable | Notes upon resolution |
| createdAt | DateTime | Auto-generated | Alert creation timestamp |
| updatedAt | DateTime | Auto-updated | Last modification timestamp |

#### 5.2.11 RevenueConfig

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | String (UUID) | PK, auto-generated | Unique config identifier |
| insurancePercent | Float | Required | Insurance partner share (default: 55.0) |
| ntdaPercent | Float | Required | NTDA/Federal Govt share (default: 20.0) |
| statePercent | Float | Required | State Govt share (default: 15.0) |
| techPercent | Float | Required | PPP Tech Partner share (default: 10.0) |
| isActive | Boolean | Default: true | Whether this config is the active one |
| approvedBy | String | Nullable | Approval authority reference |
| createdAt | DateTime | Auto-generated | Configuration creation timestamp |
| updatedAt | DateTime | Auto-updated | Last modification timestamp |

> **Constraint:** `insurancePercent + ntdaPercent + statePercent + techPercent` must equal `100.0` at all times.

---

## 6. Revenue Split Model

### 6.1 Default Revenue Distribution

When a hotel collects an insurance premium from a guest, the total amount is distributed according to the following default split:

| Beneficiary | Share | Description |
|-------------|-------|-------------|
| Insurance Partners | 55% | The underwriting insurance company |
| NTDA / Federal Government | 20% | Nigerian Tourism Development Authority |
| State Government | 15% | The state in which the hotel is located |
| PPP Technology Partner | 10% | The technology partner operating the AVMS platform |
| **Total** | **100%** | |

### 6.2 Revenue Flow

```
Guest pays premium at hotel
         │
         ▼
   Total Premium (₦)
         │
         ├── 55% ──▶ Insurance Partner Wallet
         ├── 20% ──▶ NTDA Federal Account
         ├── 15% ──▶ State Government Account
         └── 10% ──▶ PPP Tech Partner Account
```

### 6.3 Visibility Rules

| Portal | Can See Split Percentages | Can See Split Amounts | Can See Own Share Amount |
|--------|--------------------------|----------------------|------------------------|
| Admin | Yes | Yes | Yes |
| Hotel | No | No | No (sees total premium only) |
| Insurance | No | No | Yes (own share only) |
| NTDC | No | No | No |
| Law Enforcement | No | No | No |

### 6.4 Revenue Split Modification

- Only the Admin Portal can view or modify the revenue-split configuration.
- Changes to the split percentages must sum to exactly 100%.
- All modifications are logged with timestamp, modifier identity, and previous values.
- In the production environment, changes shall require multi-authority approval (at least two authorised administrators must approve before the new configuration takes effect).
- Historical split configurations are retained for audit purposes.

### 6.5 Insurer Wallet Operations

- Each insurance company has a wallet that accumulates their share of premiums.
- The wallet displays only the NGN amount credited -- never the percentage or the amounts allocated to other beneficiaries.
- Withdrawal requests are submitted through the Insurance Portal and processed by the system administrator.

---

## 7. Non-Functional Requirements

### 7.1 Localisation

| ID | Requirement | Priority |
|----|------------|----------|
| NFR-L01 | All monetary values shall be displayed in Nigerian Naira (NGN) with the ₦ symbol | P0 |
| NFR-L02 | Date format shall be DD/MM/YYYY (Nigerian convention) | P0 |
| NFR-L03 | Time format shall be 24-hour (HH:MM) | P1 |
| NFR-L04 | Phone number fields shall accept Nigerian format (+234 prefix) | P1 |
| NFR-L05 | The platform language shall be English | P0 |

### 7.2 Branding

| ID | Requirement | Priority |
|----|------------|----------|
| NFR-B01 | The platform shall use the Nigerian government colour scheme: green (#006d3c), gold (#b5860d), white (#ffffff) | P0 |
| NFR-B02 | The NTDA logo and the Federal Republic of Nigeria Coat of Arms shall be displayed on login pages | P1 |
| NFR-B03 | Each portal shall display its name and the AVMS VisitGuard brand mark in the header/sidebar | P0 |

### 7.3 Performance

| ID | Requirement | Priority |
|----|------------|----------|
| NFR-P01 | Page load time shall be under 3 seconds on a standard broadband connection | P1 |
| NFR-P02 | Dashboard data aggregation queries shall complete in under 2 seconds | P1 |
| NFR-P03 | Guest triangulation search shall return results in under 3 seconds for up to 100,000 records | P1 |
| NFR-P04 | The system shall support at least 100 concurrent users across all portals | P2 |

### 7.4 Responsiveness

| ID | Requirement | Priority |
|----|------------|----------|
| NFR-R01 | The platform shall be responsive and functional on desktop (1024px+) | P0 |
| NFR-R02 | The platform shall be responsive and functional on tablet (768px-1023px) | P1 |
| NFR-R03 | The platform shall be responsive and functional on mobile (320px-767px) | P2 |

### 7.5 Data Isolation

| ID | Requirement | Priority |
|----|------------|----------|
| NFR-D01 | Hotel Portal users shall only see data belonging to their assigned hotel | P0 |
| NFR-D02 | Insurance Portal users shall only see policies and data from their assigned insurer | P0 |
| NFR-D03 | Revenue-split configuration data shall be inaccessible from all portals except Admin | P0 |
| NFR-D04 | Law-enforcement data (POI, missing persons, triangulation results) shall be inaccessible from all other portals | P0 |

### 7.6 Availability

| ID | Requirement | Priority |
|----|------------|----------|
| NFR-A01 | The platform shall target 99.5% uptime | P1 |
| NFR-A02 | Planned maintenance windows shall be communicated 48 hours in advance | P2 |

---

## 8. Technology Stack

### 8.1 Core Technologies

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| Framework | Next.js | 16.x (App Router) | Full-stack React framework with server-side rendering |
| Language | TypeScript | 5.x | Type-safe application development |
| Styling | Tailwind CSS | 4.x | Utility-first CSS framework |
| ORM | Prisma | 5.x | Database access and schema management |
| Database | SQLite | 3.x | Relational database (development and initial deployment) |
| Authentication | NextAuth.js | 5.x (v5 Beta) | Session-based authentication with JWT strategy |
| Runtime | React | 19.x | UI component library |

### 8.2 Key Dependencies

| Package | Purpose |
|---------|---------|
| `@prisma/client` | Prisma database client |
| `bcryptjs` | Password hashing |
| `@heroicons/react` | Icon library |
| `next-auth` | Authentication framework |
| `@tailwindcss/postcss` | Tailwind CSS PostCSS integration |

### 8.3 Deployment

| Aspect | Choice | Notes |
|--------|--------|-------|
| Hosting | Vercel | Serverless deployment optimised for Next.js |
| CI/CD | Vercel Git Integration | Automatic deployment on push to main branch |
| Database Hosting | Bundled SQLite file | Single-file database suitable for initial deployment; migration to PostgreSQL planned for production scale |

### 8.4 Development Tooling

| Tool | Purpose |
|------|---------|
| ESLint | Code linting and style enforcement |
| TypeScript Compiler | Type checking |
| Prisma CLI | Database migration and seeding |
| PostCSS | CSS processing pipeline |

---

## 9. Security Requirements

### 9.1 Authentication Security

| ID | Requirement | Priority |
|----|------------|----------|
| SEC-AUTH-01 | All passwords shall be hashed using bcrypt with a cost factor of at least 10 | P0 |
| SEC-AUTH-02 | Plaintext passwords shall never be stored or logged | P0 |
| SEC-AUTH-03 | Session tokens shall be cryptographically signed | P0 |
| SEC-AUTH-04 | Login pages shall enforce HTTPS in production | P0 |
| SEC-AUTH-05 | Failed login attempts shall be rate-limited (max 5 per minute per IP) | P1 |
| SEC-AUTH-06 | Production deployment shall enforce multi-factor authentication (MFA) | P2 |

### 9.2 Authorisation Security

| ID | Requirement | Priority |
|----|------------|----------|
| SEC-RBAC-01 | Every API route shall validate the caller's role before processing | P0 |
| SEC-RBAC-02 | Revenue-split endpoints shall reject non-ADMIN requests with HTTP 403 | P0 |
| SEC-RBAC-03 | Law-enforcement endpoints shall reject non-LAW_ENFORCEMENT requests with HTTP 403 | P0 |
| SEC-RBAC-04 | Hotel-scoped endpoints shall verify the caller's hotelId matches the requested resource | P0 |
| SEC-RBAC-05 | Insurer-scoped endpoints shall verify the caller's insurerId matches the requested resource | P0 |
| SEC-RBAC-06 | NTDC read-only endpoints shall reject write operations from NTDC users | P0 |

### 9.3 Data Classification

| Classification | Description | Applicable Data |
|---------------|-------------|-----------------|
| OFFICIAL-SENSITIVE | Restricted government data requiring need-to-know access | Law-enforcement records (POI, missing persons, triangulation), revenue-split configuration |
| OFFICIAL | Standard government operational data | Compliance records, hotel registrations, insurance policies |
| UNCLASSIFIED | Non-sensitive operational data | Public hotel information, generic platform metrics |

### 9.4 Data Protection

| ID | Requirement | Priority |
|----|------------|----------|
| SEC-DAT-01 | Guest personal data (passport, NIN) shall be handled in accordance with NDPR | P0 |
| SEC-DAT-02 | Law-enforcement data shall not be accessible via any portal other than the Law Enforcement Portal | P0 |
| SEC-DAT-03 | Revenue-split percentages and configuration shall not leak into API responses for non-admin users | P0 |
| SEC-DAT-04 | Database backups (if implemented) shall be encrypted at rest | P2 |
| SEC-DAT-05 | Audit logs shall be immutable and retained for a minimum of 7 years | P2 |

### 9.5 Session Security

| ID | Requirement | Priority |
|----|------------|----------|
| SEC-SESS-01 | Sessions shall expire after 24 hours of inactivity | P1 |
| SEC-SESS-02 | Session tokens shall include role and entity scoping | P0 |
| SEC-SESS-03 | Logout shall invalidate the session token immediately | P0 |
| SEC-SESS-04 | Cross-portal session sharing shall not be permitted | P0 |

---

## 10. UI/UX Requirements

### 10.1 Design Tokens

#### 10.1.1 Colour Palette

| Token | Hex Value | Usage |
|-------|-----------|-------|
| Primary Green | `#006d3c` | Primary brand colour, sidebar backgrounds, primary buttons, header elements |
| Gold / Accent | `#b5860d` | Accent highlights, stat-card borders, emphasis elements, secondary actions |
| White | `#ffffff` | Page backgrounds, card backgrounds, text on dark backgrounds |
| Light Grey | `#f3f4f6` | Page background tint, table alternating rows |
| Dark Grey | `#1f2937` | Primary text colour |
| Medium Grey | `#6b7280` | Secondary/muted text |
| Success Green | `#10b981` | Success states, compliant indicators |
| Warning Amber | `#f59e0b` | Warning states, pending indicators |
| Error Red | `#ef4444` | Error states, non-compliant indicators, critical alerts |
| Info Blue | `#3b82f6` | Informational states, links |

#### 10.1.2 Typography

| Token | Font | Usage |
|-------|------|-------|
| Heading Font | DM Sans (Bold, 600-700) | Page titles, card headings, navigation labels |
| Body Font | DM Sans (Regular, 400) | Body text, table content, form labels |
| Monospace Font | DM Mono (Regular, 400) | Reference numbers, policy numbers, code-like values |
| Base Size | 16px | Root font size |
| Scale | 1.25 (Major Third) | Typographic scale ratio |

#### 10.1.3 Spacing & Layout

| Token | Value | Usage |
|-------|-------|-------|
| Page Padding | 24px (1.5rem) | Content area padding |
| Card Padding | 20px (1.25rem) | Internal card padding |
| Grid Gap | 24px (1.5rem) | Gap between dashboard cards |
| Sidebar Width | 256px (16rem) | Fixed sidebar width on desktop |
| Border Radius | 8px (0.5rem) | Card and button corner radius |

### 10.2 Component Patterns

#### 10.2.1 Dashboard Layout

Each portal dashboard shall follow a consistent layout pattern:

```
┌──────────────────────────────────────────────────┐
│  Sidebar (256px)  │  Main Content Area           │
│                   │                               │
│  ┌─────────────┐  │  ┌─────────┐ ┌─────────┐    │
│  │ Brand/Logo  │  │  │ Stat    │ │ Stat    │    │
│  ├─────────────┤  │  │ Card 1  │ │ Card 2  │    │
│  │ Nav Item 1  │  │  └─────────┘ └─────────┘    │
│  │ Nav Item 2  │  │  ┌─────────┐ ┌─────────┐    │
│  │ Nav Item 3  │  │  │ Stat    │ │ Stat    │    │
│  │ Nav Item 4  │  │  │ Card 3  │ │ Card 4  │    │
│  │ Nav Item 5  │  │  └─────────┘ └─────────┘    │
│  │ ...         │  │                               │
│  ├─────────────┤  │  ┌───────────────────────┐    │
│  │ User Info   │  │  │ Data Table / List      │    │
│  │ Logout      │  │  │                        │    │
│  └─────────────┘  │  └───────────────────────┘    │
└──────────────────────────────────────────────────┘
```

#### 10.2.2 Stat Cards

Stat cards shall display key metrics on each dashboard with the following structure:

- Coloured top border (4px) using the accent colour palette
- Icon (from Heroicons) aligned left or top
- Metric label (muted text, small)
- Metric value (large, bold, dark)
- Optional trend indicator or subtitle

#### 10.2.3 Data Tables

- Alternating row backgrounds (white / light grey)
- Column headers with sort indicators where applicable
- Pagination (10/25/50 rows per page)
- Search input above the table
- Filter controls as dropdown selects or chips
- Action buttons in the rightmost column (View, Edit, Delete)

#### 10.2.4 Modal Dialogs

- Overlay backdrop with reduced opacity
- Centred modal card with consistent padding
- Title bar with close button (X)
- Scrollable content area
- Action buttons at the bottom (Cancel / Confirm)
- Focus trap within modal when open

#### 10.2.5 Toast Notifications

- Positioned top-right of the viewport
- Auto-dismiss after 5 seconds
- Colour-coded by type: success (green), error (red), warning (amber), info (blue)
- Dismissible via close button

#### 10.2.6 Forms

- Vertical label-above-input layout
- Input fields with consistent border styling
- Inline validation messages below fields (red text for errors)
- Required field indicators (asterisk)
- Submit and Cancel buttons at the form bottom

### 10.3 Portal-Specific Navigation

#### Admin Portal Sidebar

1. Dashboard
2. User Management
3. Hotel Management
4. Insurance Companies
5. Revenue Configuration
6. System Settings

#### Hotel Portal Sidebar

1. Dashboard
2. Reservations
3. Insurance Records
4. Payments
5. Transaction History
6. Hotel Profile

#### Insurance Portal Sidebar

1. Dashboard
2. Guest Records
3. Signed Hotels
4. Revenue Wallet
5. Reports & Analytics

#### NTDC Portal Sidebar

1. Dashboard
2. Hotel Compliance
3. Insurance Records
4. All Reservations
5. Non-Compliance Alerts
6. Report Downloads

#### Law Enforcement Portal Sidebar

1. Dashboard
2. Persons of Interest
3. Missing Persons
4. Guest Triangulation
5. Hotel Reservations
6. Security Alerts
7. Organisation

### 10.4 Responsive Behaviour

| Breakpoint | Sidebar | Layout | Cards |
|-----------|---------|--------|-------|
| Desktop (1024px+) | Fixed visible | Full grid | 4 columns |
| Tablet (768px-1023px) | Collapsible hamburger menu | Reduced grid | 2 columns |
| Mobile (320px-767px) | Off-canvas drawer | Single column | 1 column stacked |

---

## 11. Glossary

| Term | Definition |
|------|-----------|
| AVMS | Automated Visa Management System |
| CAC | Corporate Affairs Commission -- Nigerian business registration authority |
| DSS | Department of State Services -- Nigeria's primary intelligence agency |
| LGA | Local Government Area -- administrative subdivision of a Nigerian state |
| NAICOM | National Insurance Commission -- Nigerian insurance regulatory body |
| NDPR | Nigeria Data Protection Regulation |
| NGN | Nigerian Naira -- ISO 4217 currency code |
| NIN | National Identification Number -- Nigerian biometric identity number issued by NIMC |
| NIMC | National Identity Management Commission |
| NPF | Nigeria Police Force |
| NTDA | Nigerian Tourism Development Authority |
| NTDC | Nigerian Tourism Development Corporation (predecessor name; used as portal label for legacy compatibility) |
| POI | Person of Interest -- individual flagged for surveillance or investigation |
| PPP | Public-Private Partnership |
| RBAC | Role-Based Access Control |
| RC Number | Registration Certificate Number -- issued by CAC upon company incorporation |
| VisitGuard | Brand name for the mandatory visitor insurance product |

---

## 12. Appendices

### Appendix A: Coverage Type Premium Schedule (Indicative)

| Coverage Type | Daily Rate (NGN) | Minimum Premium (NGN) | Description |
|--------------|-----------------|----------------------|-------------|
| Comprehensive | ₦2,500 | ₦5,000 | Full coverage: medical, accident, property, terrorism, travel disruption |
| Terrorism & Medical | ₦1,500 | ₦3,000 | Terrorism and medical emergencies |
| Terrorism Only | ₦750 | ₦1,500 | Minimum mandatory terrorism coverage |

> **Note:** Premium rates are indicative and subject to NAICOM regulatory approval. Actual rates may vary by insurer and hotel classification.

### Appendix B: Nigerian States Reference

The platform shall support all 36 Nigerian states plus the Federal Capital Territory (FCT):

Abia, Adamawa, Akwa Ibom, Anambra, Bauchi, Bayelsa, Benue, Borno, Cross River, Delta, Ebonyi, Edo, Ekiti, Enugu, FCT Abuja, Gombe, Imo, Jigawa, Kaduna, Kano, Katsina, Kebbi, Kogi, Kwara, Lagos, Nasarawa, Niger, Ogun, Ondo, Osun, Oyo, Plateau, Rivers, Sokoto, Taraba, Yobe, Zamfara.

### Appendix C: Reference Number Formats

| Entity | Format | Example |
|--------|--------|---------|
| Reservation | RES-YYYYMMDD-NNNN | RES-20260328-0001 |
| Insurance Policy | VG-YYYYMMDD-NNNN | VG-20260328-0001 |
| Transaction | TXN-YYYYMMDD-NNNN | TXN-20260328-0001 |
| Compliance Notice | CN-YYYYMMDD-NNNN | CN-20260328-0001 |
| Security Alert | SA-YYYYMMDD-NNNN | SA-20260328-0001 |
| Missing Person Case | MP-YYYYMMDD-NNNN | MP-20260328-0001 |

### Appendix D: Approval History

| Version | Date | Author | Status |
|---------|------|--------|--------|
| 1.0 | 28 March 2026 | AVMS Technical Team | Draft |

---

*This document is the property of the Nigerian Tourism Development Authority (NTDA) and the AVMS Public-Private Partnership. Unauthorised distribution is prohibited.*
