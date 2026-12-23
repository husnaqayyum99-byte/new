# Task 4D — Exact Proposed Legal Knowledge-Base Updates Audit

- **Generated at**: `2026-12-23T11:23:50.411Z`
- **Mode**: READ-ONLY extraction and comparison (no recommendations)
- **Database**: `neondb` (endpoint prefix `ep-proud-morning-bij0sqyr-pooler`, table `public.legal_provisions`)
- **Proposed seed source**: `src/server/legalKnowledgeBase.ts`
- **Scope**: 10 provisions (10/10 matched in both live DB and seed)
- **Formatting**: Exact verbatim values preserved without normalization or correction.

---

## Summary Table — All 10 Proposed Updates

| # | `code_id` | Proposed `actTitle` | DB `officialUrl` | Proposed `officialUrl` | Proposed `sourceAuthority` | Changed Fields (count) |
|---:|---|---|---|---|---|---:|
| 1 | `PK-NADRA-ORD-2000-S10` | National Database and Registration Authority (NADRA) Ordinance, 2000 | https://www.nadra.gov.pk/ | https://www.nadra.gov.pk/ | National Database and Registration Authority (nadra.gov.pk) | 5 (sourceAuthority, authorityContact, lastReviewedAt, contentVersion, contentHash) |
| 2 | `KP-CPWA-2010-S14` | Khyber Pakhtunkhwa Child Protection and Welfare Act, 2010 | https://kpcode.kp.gov.pk/ | https://kpcpwc.gov.pk/ | KP Child Protection and Welfare Commission (kpcpwc.gov.pk) | 5 (sourceAuthority, officialUrl, lastReviewedAt, contentVersion, contentHash) |
| 3 | `PK-ZAINAB-ALERT-2020` | Zainab Alert, Response and Recovery Act, 2020 | https://pakistancode.gov.pk/ | https://zarra.mohr.gov.pk/ | Ministry of Human Rights / ZARRA (zarra.mohr.gov.pk) | 6 (sourceAuthority, authorityContact, officialUrl, lastReviewedAt, contentVersion, contentHash) |
| 4 | `KP-DOMESTIC-VIOLENCE-2021` | Khyber Pakhtunkhwa Domestic Violence Against Women (Prevention and Protection) Act, 2021 | https://kpcode.kp.gov.pk/ | https://swkpk.gov.pk/ | Social Welfare, Special Education & Women Empowerment Dept, KP (swkpk.gov.pk) | 10 (sourceAuthority, sectionRef, authorityContact, authorityHours, procedureSteps, officialUrl, lastReviewedAt, contentVersion, contentHash, keywords) |
| 5 | `PK-PECA-2016-S20-S24` | Prevention of Electronic Crimes Act (PECA), 2016 (as amended by Act No. II of 2025) | https://complaint.fia.gov.pk/ | https://complaint.nccia.gov.pk/ | National Cyber Crime Investigation Agency (nccia.gov.pk) & Parliament of Pakistan (na.gov.pk) | 16 (sourceDatabase, sourceAuthority, actTitle, authorityName, authorityAddressGuidance, authorityContact, authorityHours, summary, procedureSteps, officialUrl, publicationDate, amendmentStatus, lastReviewedAt, contentVersion, contentHash, keywords) |
| 6 | `KP-SUCCESSION-ACT-2021` | Khyber Pakhtunkhwa Letters of Administration and Succession Certificates Act, 2021 | https://www.nadra.gov.pk/succession/ | https://succession.nadra.gov.pk/ | NADRA Succession Facilitation Unit (succession.nadra.gov.pk) | 6 (sourceAuthority, authorityContact, officialUrl, lastReviewedAt, contentVersion, contentHash) |
| 7 | `KP-MVO-1965-TRAFFIC` | Provincial Motor Vehicles Ordinance, 1965 & KP Traffic Rules | https://kppolice.gov.pk/ | https://ptpkp.gov.pk/ | Khyber Pakhtunkhwa Traffic Police (ptpkp.gov.pk) | 5 (sourceAuthority, officialUrl, lastReviewedAt, contentVersion, contentHash) |
| 8 | `PK-CRPC-1898-S154` | Code of Criminal Procedure (CrPC), 1898 | https://pakistancode.gov.pk/ | https://pakistancode.gov.pk/ | Khyber Pakhtunkhwa Police / PAS (kppolice.gov.pk) | 5 (sourceAuthority, authorityContact, lastReviewedAt, contentVersion, contentHash) |
| 9 | `PK-CRPC-1898-S22A` | Code of Criminal Procedure (CrPC), 1898 | https://pakistancode.gov.pk/ | https://pakistancode.gov.pk/ | Khyber Pakhtunkhwa Police / PAS (kppolice.gov.pk) | 5 (sourceAuthority, authorityContact, lastReviewedAt, contentVersion, contentHash) |
| 10 | `KP-POLICE-ACT-2017-DRC` | Khyber Pakhtunkhwa Police Act, 2017 | https://kpcode.kp.gov.pk/ | https://kpcode.kp.gov.pk/ | Khyber Pakhtunkhwa Police / PAS (kppolice.gov.pk) | 5 (sourceAuthority, authorityContact, lastReviewedAt, contentVersion, contentHash) |

---

## Special Check: `kpcpwc.gov.pk` Occurrences

| `code_id` | Location | Field | Exact Value |
|---|---|---|---|
| `KP-CPWA-2010-S14` | `proposedSeed` | `sourceAuthority` | KP Child Protection and Welfare Commission (kpcpwc.gov.pk) |
| `KP-CPWA-2010-S14` | `proposedSeed` | `officialUrl` | https://kpcpwc.gov.pk/ |

---

## Special Check: Entity URLs & Contact Mentions (Proposed Seed)

*(Entities checked: NCCIA, NADRA, ZARRA, Bolo, Madadgar, KP Traffic Police, DRC)*

### NCCIA (12 field mentions)
| `code_id` | Field | Exact Text |
|---|---|---|
| `PK-PECA-2016-S20-S24` | `sourceDatabase` | NCCIA |
| `PK-PECA-2016-S20-S24` | `sourceAuthority` | National Cyber Crime Investigation Agency (nccia.gov.pk) & Parliament of Pakistan (na.gov.pk) |
| `PK-PECA-2016-S20-S24` | `authorityName` | National Cyber Crime Investigation Agency (NCCIA) |
| `PK-PECA-2016-S20-S24` | `authorityAddressGuidance` | Nearest NCCIA regional Cyber Crime Reporting Centre (formerly FIA Cyber Crime Wing) or online complaint submission via the NCCIA Complaint Portal (complaint.nccia.gov.pk). |
| `PK-PECA-2016-S20-S24` | `authorityContact` | NCCIA Helpline: 1799 | Email: helpdesk@nccia.gov.pk | Portal: https://complaint.nccia.gov.pk/ |
| `PK-PECA-2016-S20-S24` | `authorityHours` | Helpline 1799 & online portal available; check regional NCCIA office hours |
| `PK-PECA-2016-S20-S24` | `summary` | Covers online blackmail, non-consensual sharing of private images (Section 21), cyberstalking (Section 24), online harassment/impersonation, and digital fraud. Investigation duties transitioned from the FIA Cyber Crime Wing to NCCIA; PECA was further amended by Act No. II of 2025 (assented January 29, 2025). |
| `PK-PECA-2016-S20-S24` | `procedureSteps[1]` | Call the NCCIA Helpline 1799 or register an official complaint on the NCCIA online portal (https://complaint.nccia.gov.pk/). |
| `PK-PECA-2016-S20-S24` | `procedureSteps[3]` | For immediate physical danger or threats, call Police Emergency 15. Keep your printed evidence and CNIC ready for follow-up with the assigned NCCIA office. |
| `PK-PECA-2016-S20-S24` | `officialUrl` | https://complaint.nccia.gov.pk/ |
| `PK-PECA-2016-S20-S24` | `keywords[1]` | nccia |
| `PK-PECA-2016-S20-S24` | `keywords[2]` | 1799 |

### NADRA (28 field mentions)
| `code_id` | Field | Exact Text |
|---|---|---|
| `PK-NADRA-ORD-2000-S10` | `sourceDatabase` | NADRA |
| `PK-NADRA-ORD-2000-S10` | `sourceAuthority` | National Database and Registration Authority (nadra.gov.pk) |
| `PK-NADRA-ORD-2000-S10` | `actTitle` | National Database and Registration Authority (NADRA) Ordinance, 2000 |
| `PK-NADRA-ORD-2000-S10` | `sectionRef` | Section 10 & NADRA Registration Regulations |
| `PK-NADRA-ORD-2000-S10` | `authorityName` | NADRA Registration Centre (NRC) / Pak-ID Portal |
| `PK-NADRA-ORD-2000-S10` | `authorityAddressGuidance` | Nearest Tehsil or District NADRA Registration Centre (e.g., NRC Chitral / Booni / Peshawar) or Pak-ID online portal for renewals and lost card re-issuance. |
| `PK-NADRA-ORD-2000-S10` | `authorityContact` | NADRA Helpline: 1777 (mobile) | +92 51 111 786 100 | csd@nadra.gov.pk |
| `PK-NADRA-ORD-2000-S10` | `summary` | Every citizen aged 18 or above is entitled to a Computerized National Identity Card (CNIC). Lost, damaged, or expired CNICs can be re-issued or renewed via an NRC or Pak-ID application after biometric verification. |
| `PK-NADRA-ORD-2000-S10` | `procedureSteps[1]` | Visit your local NADRA Registration Centre (NRC) and collect a queue token, or submit a renewal/reprint request on the Pak-ID mobile app. |
| `PK-NADRA-ORD-2000-S10` | `procedureSteps[2]` | Complete biometric fingerprint verification and live photograph capture at the NADRA counter. |
| `PK-NADRA-ORD-2000-S10` | `procedureSteps[4]` | Track your Tracking ID via SMS (send Tracking ID to 8400) and collect your card from the same NRC or via courier. |
| `PK-NADRA-ORD-2000-S10` | `officialUrl` | https://www.nadra.gov.pk/ |
| `PK-NADRA-ORD-2000-S10` | `keywords[1]` | nadra |
| `PK-NADRA-ORD-2000-S10` | `keywords[7]` | 8400 |
| `KP-SUCCESSION-ACT-2021` | `sourceAuthority` | NADRA Succession Facilitation Unit (succession.nadra.gov.pk) |
| `KP-SUCCESSION-ACT-2021` | `sectionRef` | Sections 3, 5 & 6 (NADRA Succession Facilitation Unit) |
| `KP-SUCCESSION-ACT-2021` | `authorityName` | NADRA Succession Facilitation Unit (SFU) |
| `KP-SUCCESSION-ACT-2021` | `authorityAddressGuidance` | Designated NADRA Succession Facilitation Unit in KP (e.g., Peshawar, Abbottabad, Swat, Mardan) for uncontested inheritance cases. |
| `KP-SUCCESSION-ACT-2021` | `authorityContact` | NADRA Helpline: 1777 | +92 51 111 786 100 | csd@nadra.gov.pk |
| `KP-SUCCESSION-ACT-2021` | `summary` | Allows legal heirs in Khyber Pakhtunkhwa to obtain Succession Certificates (for bank accounts/shares) and Letters of Administration (for immovable property) rapidly through NADRA Succession Facilitation Units within ~15–30 days when there is no dispute among heirs. |
| `KP-SUCCESSION-ACT-2021` | `procedureSteps[1]` | Obtain the deceased’s Union Council Death Certificate and a NADRA Family Registration Certificate (FRC) listing all legal heirs. |
| `KP-SUCCESSION-ACT-2021` | `procedureSteps[2]` | Visit a NADRA Succession Facilitation Unit (SFU) with one applicant heir to submit the asset details (bank accounts, property Fard/Registry) and list of heirs. |
| `KP-SUCCESSION-ACT-2021` | `procedureSteps[3]` | NADRA publishes a public notice in newspapers/portal (14-day objection window) and captures biometric verification from all legal heirs (including overseas heirs via NADRA centers/embassies). |
| `KP-SUCCESSION-ACT-2021` | `procedureSteps[4]` | If no objection is filed, NADRA issues the official Succession Certificate / Letter of Administration. |
| `KP-SUCCESSION-ACT-2021` | `requiredDocuments[0]` | Original Death Certificate of the deceased (Union Council / NADRA) |
| `KP-SUCCESSION-ACT-2021` | `requiredDocuments[1]` | Deceased’s cancelled CNIC and NADRA Family Registration Certificate (FRC) |
| `KP-SUCCESSION-ACT-2021` | `officialUrl` | https://succession.nadra.gov.pk/ |
| `KP-SUCCESSION-ACT-2021` | `keywords[6]` | nadra sfu |

### ZARRA (7 field mentions)
| `code_id` | Field | Exact Text |
|---|---|---|
| `PK-ZAINAB-ALERT-2020` | `sourceAuthority` | Ministry of Human Rights / ZARRA (zarra.mohr.gov.pk) |
| `PK-ZAINAB-ALERT-2020` | `authorityName` | Local Police Station & Zainab Alert Response & Recovery Agency (ZARRA) |
| `PK-ZAINAB-ALERT-2020` | `authorityAddressGuidance` | Nearest Police Station (immediate FIR without 24-hour waiting period) and ZARRA / Helpline 1099. |
| `PK-ZAINAB-ALERT-2020` | `authorityContact` | Police: 15 | MoHR / ZARRA Helpline: 1099 | KP Child Helpline: 1121 |
| `PK-ZAINAB-ALERT-2020` | `summary` | Police are legally required to register an FIR immediately upon report of a missing or abducted child—there is NO 24-hour waiting rule. Triggers immediate nationwide ZARRA alerts. |
| `PK-ZAINAB-ALERT-2020` | `procedureSteps[3]` | Obtain the FIR copy and ZARRA alert tracking number from the Station House Officer (SHO). |
| `PK-ZAINAB-ALERT-2020` | `officialUrl` | https://zarra.mohr.gov.pk/ |

### Bolo (7 field mentions)
| `code_id` | Field | Exact Text |
|---|---|---|
| `KP-DOMESTIC-VIOLENCE-2021` | `sourceAuthority` | Social Welfare, Special Education & Women Empowerment Dept, KP (swkpk.gov.pk) |
| `KP-DOMESTIC-VIOLENCE-2021` | `authorityContact` | KP Bolo Helpline (Govt of KP): 0800-22227 | Madadgar National Helpline (LHRLA): 1098 | Police: 15 | MoHR: 1099 |
| `KP-DOMESTIC-VIOLENCE-2021` | `authorityHours` | Helplines 15, 0800-22227 (KP Bolo), 1098 (Madadgar), and 1099 operate 24/7 |
| `KP-DOMESTIC-VIOLENCE-2021` | `procedureSteps[0]` | If in immediate physical danger, call Police 15, KP Bolo Helpline 0800-22227 (Govt of KP Social Welfare Department), or Madadgar National Helpline 1098 (LHRLA) and move to a safe location or District Dar-ul-Aman. |
| `KP-DOMESTIC-VIOLENCE-2021` | `officialUrl` | https://swkpk.gov.pk/ |
| `KP-DOMESTIC-VIOLENCE-2021` | `keywords[5]` | bolo |
| `KP-DOMESTIC-VIOLENCE-2021` | `keywords[6]` | 0800-22227 |

### Madadgar (5 field mentions)
| `code_id` | Field | Exact Text |
|---|---|---|
| `KP-DOMESTIC-VIOLENCE-2021` | `authorityContact` | KP Bolo Helpline (Govt of KP): 0800-22227 | Madadgar National Helpline (LHRLA): 1098 | Police: 15 | MoHR: 1099 |
| `KP-DOMESTIC-VIOLENCE-2021` | `authorityHours` | Helplines 15, 0800-22227 (KP Bolo), 1098 (Madadgar), and 1099 operate 24/7 |
| `KP-DOMESTIC-VIOLENCE-2021` | `procedureSteps[0]` | If in immediate physical danger, call Police 15, KP Bolo Helpline 0800-22227 (Govt of KP Social Welfare Department), or Madadgar National Helpline 1098 (LHRLA) and move to a safe location or District Dar-ul-Aman. |
| `KP-DOMESTIC-VIOLENCE-2021` | `keywords[7]` | madadgar |
| `KP-DOMESTIC-VIOLENCE-2021` | `keywords[8]` | 1098 |

### KP_Traffic_Police (9 field mentions)
| `code_id` | Field | Exact Text |
|---|---|---|
| `KP-MVO-1965-TRAFFIC` | `sourceAuthority` | Khyber Pakhtunkhwa Traffic Police (ptpkp.gov.pk) |
| `KP-MVO-1965-TRAFFIC` | `actTitle` | Provincial Motor Vehicles Ordinance, 1965 & KP Traffic Rules |
| `KP-MVO-1965-TRAFFIC` | `authorityName` | KP Traffic Police Office / Traffic Magistrate Court |
| `KP-MVO-1965-TRAFFIC` | `authorityContact` | KP Traffic Helpline: 1915 | Police 15 |
| `KP-MVO-1965-TRAFFIC` | `authorityHours` | Helpline 1915; Traffic offices Mon–Sat 09:00 AM – 04:00 PM |
| `KP-MVO-1965-TRAFFIC` | `procedureSteps[1]` | If paying the fine: Deposit the challan amount at the designated bank branch, mobile wallet app, or KP Traffic Police kiosk and retain the paid receipt to retrieve impounded documents/vehicle. |
| `KP-MVO-1965-TRAFFIC` | `officialUrl` | https://ptpkp.gov.pk/ |
| `KP-MVO-1965-TRAFFIC` | `keywords[4]` | 1915 |
| `KP-MVO-1965-TRAFFIC` | `keywords[5]` | kp traffic |

### DRC (9 field mentions)
| `code_id` | Field | Exact Text |
|---|---|---|
| `KP-POLICE-ACT-2017-DRC` | `sectionRef` | Section 73 (Dispute Resolution Councils — DRC) |
| `KP-POLICE-ACT-2017-DRC` | `authorityName` | Dispute Resolution Council (DRC) at District/Sub-Division Police Office |
| `KP-POLICE-ACT-2017-DRC` | `authorityAddressGuidance` | DRC Office at District Police Lines or Sub-Divisional Police Officer (SDPO) compound (e.g., DRC Chitral, Drosh, Peshawar). |
| `KP-POLICE-ACT-2017-DRC` | `authorityHours` | Monday–Saturday during District DRC session hours |
| `KP-POLICE-ACT-2017-DRC` | `summary` | In Khyber Pakhtunkhwa, Dispute Resolution Councils (DRCs) offer free, community-led amicable mediation and fact-finding for petty non-cognizable civil, neighbourhood, debt, or family disputes without expensive litigation. |
| `KP-POLICE-ACT-2017-DRC` | `procedureSteps[0]` | Submit a brief written application to the local Police Station or directly to the District DRC Secretary describing the dispute. |
| `KP-POLICE-ACT-2017-DRC` | `procedureSteps[3]` | If both parties reach a mutual settlement, it is recorded in writing by the DRC. |
| `KP-POLICE-ACT-2017-DRC` | `keywords[0]` | drc |
| `KP-POLICE-ACT-2017-DRC` | `keywords[1]` | dispute resolution council |

---

## Detailed Provision-by-Provision Comparison (All 10)

### 1. `PK-NADRA-ORD-2000-S10` (DB row `id=1`)

- **Existing DB Title**: National Database and Registration Authority (NADRA) Ordinance, 2000
- **Proposed Seed Title**: National Database and Registration Authority (NADRA) Ordinance, 2000
- **Source Database (DB → Seed)**: NADRA → NADRA
- **Source Authority (DB → Seed)**: `null` → National Database and Registration Authority (nadra.gov.pk)
- **Official URL (DB → Seed)**: https://www.nadra.gov.pk/ → https://www.nadra.gov.pk/
- **Proposed Full URLs**: `https://www.nadra.gov.pk/`
- **Proposed Standalone Domain Mentions**: `nadra.gov.pk`
- **Proposed Phone Numbers / Helplines**: `1777`, `+92 51 111 786 100`, `8400`
- **Proposed Email Addresses**: `csd@nadra.gov.pk`
- **Added in Seed Only (URLs)**: None
- **Removed from DB (URLs)**: None
- **Added in Seed Only (Domains)**: `nadra.gov.pk`
- **Added in Seed Only (Phones)**: `+92 51 111 786 100`
- **Removed from DB (Phones)**: `051-111-786-100`
- **Added in Seed Only (Emails)**: `csd@nadra.gov.pk`
- **Removed from DB (Emails)**: None
- **Peshawar-specific mentions (Proposed)**: `authorityAddressGuidance`: Nearest Tehsil or District NADRA Registration Centre (e.g., NRC Chitral / Booni / Peshawar) or Pak-ID online portal for renewals and lost card re-issuance.
- **Chitral-specific mentions (Proposed)**: `authorityAddressGuidance`: Nearest Tehsil or District NADRA Registration Centre (e.g., NRC Chitral / Booni / Peshawar) or Pak-ID online portal for renewals and lost card re-issuance.

#### Field-by-Field Diff (Existing Production DB vs. Proposed Seed)

| Field (`db_column`) | Status | Existing DB Value | Proposed Seed Value |
|---|---|---|---|
| `sourceAuthority` (`source_authority`) | `added_in_seed_only` | `null` | National Database and Registration Authority (nadra.gov.pk) |
| `authorityContact` (`authority_contact`) | `modified` | NADRA Helpline: 1777 (mobile) or 051-111-786-100 | NADRA Helpline: 1777 (mobile) | +92 51 111 786 100 | csd@nadra.gov.pk |
| `lastReviewedAt` (`last_reviewed_at`) | `added_in_seed_only` | `null` | 2026-12-21 |
| `contentVersion` (`content_version`) | `modified` | 1 | 2 |
| `contentHash` (`content_hash`) | `modified` | 78d0bd0ea67762513a185f096a7e706e53fcbc76a42452a4d30a1ee41a521e56 | ae955f4484ee9df99ba178e5194d028e7de545435bb94fdf999a122b79423474 |

#### Full Proposed Authority & Legal Claims

- **Authority Name**: NADRA Registration Centre (NRC) / Pak-ID Portal
- **Authority Address Guidance**: Nearest Tehsil or District NADRA Registration Centre (e.g., NRC Chitral / Booni / Peshawar) or Pak-ID online portal for renewals and lost card re-issuance.
- **Authority Contact**: NADRA Helpline: 1777 (mobile) | +92 51 111 786 100 | csd@nadra.gov.pk
- **Authority Hours**: Monday–Saturday standard registration shifts (check district NRC token hours)
- **Section Ref**: Section 10 & NADRA Registration Regulations
- **Summary**: Every citizen aged 18 or above is entitled to a Computerized National Identity Card (CNIC). Lost, damaged, or expired CNICs can be re-issued or renewed via an NRC or Pak-ID application after biometric verification.
- **Procedure Steps**:
  1. Gather original supporting identity proofs; if your CNIC was lost, obtain a Roznamcha / Lost Report slip from the nearest Police Station or Police Khidmat Markaz.
  2. Visit your local NADRA Registration Centre (NRC) and collect a queue token, or submit a renewal/reprint request on the Pak-ID mobile app.
  3. Complete biometric fingerprint verification and live photograph capture at the NADRA counter.
  4. Review the printed Urdu/English data form carefully before signing and pay the official category fee (Normal, Urgent, or Executive) at the counter.
  5. Track your Tracking ID via SMS (send Tracking ID to 8400) and collect your card from the same NRC or via courier.
- **Required Documents**:
  - Original expired/damaged CNIC (or Police Lost Report / Roznamcha copy if stolen/lost)
  - Copy of parent or sibling CNIC for biometric/family verification
  - Original Birth Certificate or Matriculation Certificate (for first-time applicants)
  - Attested Gazette Form (only required if no blood relative is present for biometric attestation)

### 2. `KP-CPWA-2010-S14` (DB row `id=6`)

- **Existing DB Title**: Khyber Pakhtunkhwa Child Protection and Welfare Act, 2010
- **Proposed Seed Title**: Khyber Pakhtunkhwa Child Protection and Welfare Act, 2010
- **Source Database (DB → Seed)**: KP Code → KP Code
- **Source Authority (DB → Seed)**: `null` → KP Child Protection and Welfare Commission (kpcpwc.gov.pk)
- **Official URL (DB → Seed)**: https://kpcode.kp.gov.pk/ → https://kpcpwc.gov.pk/
- **Proposed Full URLs**: `https://kpcpwc.gov.pk/`
- **Proposed Standalone Domain Mentions**: `kpcpwc.gov.pk`
- **Proposed Phone Numbers / Helplines**: `1121`, `15`
- **Proposed Email Addresses**: None
- **Added in Seed Only (URLs)**: `https://kpcpwc.gov.pk/`
- **Removed from DB (URLs)**: `https://kpcode.kp.gov.pk/`
- **Added in Seed Only (Domains)**: `kpcpwc.gov.pk`
- **Added in Seed Only (Phones)**: None
- **Removed from DB (Phones)**: None
- **Added in Seed Only (Emails)**: None
- **Removed from DB (Emails)**: None
- **Peshawar-specific mentions (Proposed)**: `authorityAddressGuidance`: District Child Protection Unit (CPU) in KP districts (including Chitral, Peshawar, Swat, Mardan, Abbottabad) or emergency toll-free ZamungKor / Meri Awaz helpline.
- **Chitral-specific mentions (Proposed)**: `authorityAddressGuidance`: District Child Protection Unit (CPU) in KP districts (including Chitral, Peshawar, Swat, Mardan, Abbottabad) or emergency toll-free ZamungKor / Meri Awaz helpline.

#### Field-by-Field Diff (Existing Production DB vs. Proposed Seed)

| Field (`db_column`) | Status | Existing DB Value | Proposed Seed Value |
|---|---|---|---|
| `sourceAuthority` (`source_authority`) | `added_in_seed_only` | `null` | KP Child Protection and Welfare Commission (kpcpwc.gov.pk) |
| `officialUrl` (`official_url`) | `modified` | https://kpcode.kp.gov.pk/ | https://kpcpwc.gov.pk/ |
| `lastReviewedAt` (`last_reviewed_at`) | `added_in_seed_only` | `null` | 2026-12-21 |
| `contentVersion` (`content_version`) | `modified` | 1 | 2 |
| `contentHash` (`content_hash`) | `modified` | 7405294b129b4599935cbb935db07a61ad2cb85b1664488f82bd4308aa19242f | e7cf4fc75fda5911c4e2dd0f63437d37323f6cdc2ce05b0bc1587ccb0d7cbf77 |

#### Full Proposed Authority & Legal Claims

- **Authority Name**: KP Child Protection & Welfare Commission (CPWC) & Child Protection Court
- **Authority Address Guidance**: District Child Protection Unit (CPU) in KP districts (including Chitral, Peshawar, Swat, Mardan, Abbottabad) or emergency toll-free ZamungKor / Meri Awaz helpline.
- **Authority Contact**: KP Child Protection Helpline: 1121 | Police Emergency: 15
- **Authority Hours**: Helpline 1121 operates 24/7; District CPU offices operate Mon–Fri 09:00 AM – 04:00 PM
- **Section Ref**: Sections 14, 15, 25 & Child Protection Units
- **Summary**: Protects children at risk of abuse, abandonment, exploitation, hazardous child labour, or neglect across Khyber Pakhtunkhwa. Child Protection Officers can rescue at-risk children and seek care orders from the Child Protection Court.
- **Procedure Steps**:
  1. In immediate danger or abuse, call the KP Child Protection Helpline 1121 or Police 15 right away.
  2. Provide the child’s location, suspected harm or abandonment details, and any identifying information.
  3. A Child Protection Officer from the District Child Protection Unit (CPU) initiates assessment and rescue/protective custody if needed.
  4. For formal guardianship, custody, or prosecution of abuse, the matter is placed before the designated Child Protection Court.
- **Required Documents**:
  - Caller/reporter CNIC (confidentiality protections apply for good-faith reports)
  - Child B-Form / Birth Certificate or school record (if available)
  - Any photos, messages, or medical records evidencing neglect or abuse (if safe to preserve)

### 3. `PK-ZAINAB-ALERT-2020` (DB row `id=7`)

- **Existing DB Title**: Zainab Alert, Response and Recovery Act, 2020
- **Proposed Seed Title**: Zainab Alert, Response and Recovery Act, 2020
- **Source Database (DB → Seed)**: Pakistan Code → Pakistan Code
- **Source Authority (DB → Seed)**: `null` → Ministry of Human Rights / ZARRA (zarra.mohr.gov.pk)
- **Official URL (DB → Seed)**: https://pakistancode.gov.pk/ → https://zarra.mohr.gov.pk/
- **Proposed Full URLs**: `https://zarra.mohr.gov.pk/`
- **Proposed Standalone Domain Mentions**: `zarra.mohr.gov.pk`
- **Proposed Phone Numbers / Helplines**: `1099`, `1121`, `15`
- **Proposed Email Addresses**: None
- **Added in Seed Only (URLs)**: `https://zarra.mohr.gov.pk/`
- **Removed from DB (URLs)**: `https://pakistancode.gov.pk/`
- **Added in Seed Only (Domains)**: `zarra.mohr.gov.pk`
- **Added in Seed Only (Phones)**: None
- **Removed from DB (Phones)**: None
- **Added in Seed Only (Emails)**: None
- **Removed from DB (Emails)**: None
- **Peshawar-specific mentions (Proposed)**: None
- **Chitral-specific mentions (Proposed)**: None

#### Field-by-Field Diff (Existing Production DB vs. Proposed Seed)

| Field (`db_column`) | Status | Existing DB Value | Proposed Seed Value |
|---|---|---|---|
| `sourceAuthority` (`source_authority`) | `added_in_seed_only` | `null` | Ministry of Human Rights / ZARRA (zarra.mohr.gov.pk) |
| `authorityContact` (`authority_contact`) | `modified` | Police: 15 | ZARRA / Human Rights Helpline: 1099 | KP Child Helpline: 1121 | Police: 15 | MoHR / ZARRA Helpline: 1099 | KP Child Helpline: 1121 |
| `officialUrl` (`official_url`) | `modified` | https://pakistancode.gov.pk/ | https://zarra.mohr.gov.pk/ |
| `lastReviewedAt` (`last_reviewed_at`) | `added_in_seed_only` | `null` | 2026-12-21 |
| `contentVersion` (`content_version`) | `modified` | 1 | 2 |
| `contentHash` (`content_hash`) | `modified` | 54f5e8be32a93bccd60f90629729080522654cd7c834b3552aed29d3e6d38d7a | 8f680f6ad8e59fc7ee523eb88f29a3eb6c9347f0b6c25e9092a01febd5a929c0 |

#### Full Proposed Authority & Legal Claims

- **Authority Name**: Local Police Station & Zainab Alert Response & Recovery Agency (ZARRA)
- **Authority Address Guidance**: Nearest Police Station (immediate FIR without 24-hour waiting period) and ZARRA / Helpline 1099.
- **Authority Contact**: Police: 15 | MoHR / ZARRA Helpline: 1099 | KP Child Helpline: 1121
- **Authority Hours**: 24/7 Emergency Response
- **Section Ref**: Sections 4, 5 & 6 (Mandatory Immediate Alert & FIR)
- **Summary**: Police are legally required to register an FIR immediately upon report of a missing or abducted child—there is NO 24-hour waiting rule. Triggers immediate nationwide ZARRA alerts.
- **Procedure Steps**:
  1. Call Police 15 and Ministry of Human Rights Helpline 1099 immediately upon discovering a child is missing.
  2. Go to the nearest Police Station and insist on immediate registration of an FIR under the Zainab Alert Act 2020 (police cannot ask you to wait 24 hours).
  3. Provide a recent clear photograph, physical description, clothing worn, and last known location.
  4. Obtain the FIR copy and ZARRA alert tracking number from the Station House Officer (SHO).
- **Required Documents**:
  - Recent photograph of the missing child
  - Child B-Form / Birth Certificate (if readily available, do not delay reporting if unavailable)
  - Reporter’s CNIC and active phone number

### 4. `KP-DOMESTIC-VIOLENCE-2021` (DB row `id=9`)

- **Existing DB Title**: Khyber Pakhtunkhwa Domestic Violence Against Women (Prevention and Protection) Act, 2021
- **Proposed Seed Title**: Khyber Pakhtunkhwa Domestic Violence Against Women (Prevention and Protection) Act, 2021
- **Source Database (DB → Seed)**: KP Code → KP Code
- **Source Authority (DB → Seed)**: `null` → Social Welfare, Special Education & Women Empowerment Dept, KP (swkpk.gov.pk)
- **Official URL (DB → Seed)**: https://kpcode.kp.gov.pk/ → https://swkpk.gov.pk/
- **Proposed Full URLs**: `https://swkpk.gov.pk/`
- **Proposed Standalone Domain Mentions**: `swkpk.gov.pk`
- **Proposed Phone Numbers / Helplines**: `0800-22227`, `1098`, `1099`, `15`
- **Proposed Email Addresses**: None
- **Added in Seed Only (URLs)**: `https://swkpk.gov.pk/`
- **Removed from DB (URLs)**: `https://kpcode.kp.gov.pk/`
- **Added in Seed Only (Domains)**: `swkpk.gov.pk`
- **Added in Seed Only (Phones)**: `0800-22227`
- **Removed from DB (Phones)**: None
- **Added in Seed Only (Emails)**: None
- **Removed from DB (Emails)**: None
- **Peshawar-specific mentions (Proposed)**: None
- **Chitral-specific mentions (Proposed)**: None

#### Field-by-Field Diff (Existing Production DB vs. Proposed Seed)

| Field (`db_column`) | Status | Existing DB Value | Proposed Seed Value |
|---|---|---|---|
| `sourceAuthority` (`source_authority`) | `added_in_seed_only` | `null` | Social Welfare, Special Education & Women Empowerment Dept, KP (swkpk.gov.pk) |
| `sectionRef` (`section_ref`) | `modified` | Sections 4, 7, 10 & Protection Orders | Sections 4, 7, 10, 11(a) & Protection Orders |
| `authorityContact` (`authority_contact`) | `modified` | KP Bolo / Madadgar Helpline: 1098 | Police 15 | Human Rights 1099 | KP Bolo Helpline (Govt of KP): 0800-22227 | Madadgar National Helpline (LHRLA): 1098 | Police: 15 | MoHR: 1099 |
| `authorityHours` (`authority_hours`) | `modified` | Helplines 15, 1098, 1099 operate 24/7 | Helplines 15, 0800-22227 (KP Bolo), 1098 (Madadgar), and 1099 operate 24/7 |
| `procedureSteps` (`procedure_steps`) | `modified` | ["If in immediate physical danger, call Police 15 or Madadgar 1098 and move to a safe location or District Dar-ul-Aman.","Report to the nearest Police Station Women Help Desk and request a Medico-Legal Examination (MLC) at a government hospital if physically assaulted.","File a petition (directly or via the District Protection Committee / Social Welfare Officer) before the Judicial Magistrate for a Protection Order.","The Magistrate must fix a hearing within statutory urgent timelines and can bar the respondent from contacting or approaching the survivor."] | ["If in immediate physical danger, call Police 15, KP Bolo Helpline 0800-22227 (Govt of KP Social Welfare Department), or Madadgar National Helpline 1098 (LHRLA) and move to a safe location or District Dar-ul-Aman.","Report to the nearest Police Station Women Help Desk and request a Medico-Legal Examination (MLC) at a government hospital if physically assaulted.","File a petition (directly or via the District Protection Committee / Social Welfare Officer) before the Judicial Magistrate for a Protection Order.","The Magistrate must fix a hearing within statutory urgent timelines and can bar the respondent from contacting or approaching the survivor."] |
| `officialUrl` (`official_url`) | `modified` | https://kpcode.kp.gov.pk/ | https://swkpk.gov.pk/ |
| `lastReviewedAt` (`last_reviewed_at`) | `added_in_seed_only` | `null` | 2026-12-21 |
| `contentVersion` (`content_version`) | `modified` | 1 | 2 |
| `contentHash` (`content_hash`) | `modified` | 8e5b6085424a33247b9cf94cf4c2d1e968ffde2656563b01e90dabbf46b09dbb | e7f982b800cccfe626e8dd953912597438df5a2a567ea94683d300d888659ddf |
| `keywords` (`keywords`) | `modified` | ["domestic violence","abuse","wife beating","protection order","dar ul aman","1098","kp"] | ["domestic violence","abuse","wife beating","protection order","dar ul aman","bolo","0800-22227","madadgar","1098","kp"] |

#### Full Proposed Authority & Legal Claims

- **Authority Name**: District Protection Committee / Judicial Magistrate / Dar-ul-Aman KP
- **Authority Address Guidance**: District Social Welfare Office / District Protection Committee or nearest Judicial Magistrate Court & Police Women Desk.
- **Authority Contact**: KP Bolo Helpline (Govt of KP): 0800-22227 | Madadgar National Helpline (LHRLA): 1098 | Police: 15 | MoHR: 1099
- **Authority Hours**: Helplines 15, 0800-22227 (KP Bolo), 1098 (Madadgar), and 1099 operate 24/7
- **Section Ref**: Sections 4, 7, 10, 11(a) & Protection Orders
- **Summary**: Criminalizes physical, psychological, and economic domestic abuse in Khyber Pakhtunkhwa and empowers Judicial Magistrates to issue immediate Protection Orders, Residence Orders, and Interim Monetary Relief.
- **Procedure Steps**:
  1. If in immediate physical danger, call Police 15, KP Bolo Helpline 0800-22227 (Govt of KP Social Welfare Department), or Madadgar National Helpline 1098 (LHRLA) and move to a safe location or District Dar-ul-Aman.
  2. Report to the nearest Police Station Women Help Desk and request a Medico-Legal Examination (MLC) at a government hospital if physically assaulted.
  3. File a petition (directly or via the District Protection Committee / Social Welfare Officer) before the Judicial Magistrate for a Protection Order.
  4. The Magistrate must fix a hearing within statutory urgent timelines and can bar the respondent from contacting or approaching the survivor.
- **Required Documents**:
  - Applicant CNIC (if safe to retrieve; emergency protection does not wait for documents)
  - Medico-Legal Certificate (MLC) from government hospital for physical injuries
  - Copy of Police report / Roznamcha or photos of injuries/messages

### 5. `PK-PECA-2016-S20-S24` (DB row `id=10`)

- **Existing DB Title**: Prevention of Electronic Crimes Act (PECA), 2016
- **Proposed Seed Title**: Prevention of Electronic Crimes Act (PECA), 2016 (as amended by Act No. II of 2025)
- **Source Database (DB → Seed)**: Pakistan Code → NCCIA
- **Source Authority (DB → Seed)**: `null` → National Cyber Crime Investigation Agency (nccia.gov.pk) & Parliament of Pakistan (na.gov.pk)
- **Official URL (DB → Seed)**: https://complaint.fia.gov.pk/ → https://complaint.nccia.gov.pk/
- **Proposed Full URLs**: `https://complaint.nccia.gov.pk/`
- **Proposed Standalone Domain Mentions**: `nccia.gov.pk`, `na.gov.pk`, `complaint.nccia.gov.pk`
- **Proposed Phone Numbers / Helplines**: `1799`, `15`
- **Proposed Email Addresses**: `helpdesk@nccia.gov.pk`
- **Added in Seed Only (URLs)**: `https://complaint.nccia.gov.pk/`
- **Removed from DB (URLs)**: `https://complaint.fia.gov.pk/`
- **Added in Seed Only (Domains)**: `nccia.gov.pk`, `na.gov.pk`, `complaint.nccia.gov.pk`
- **Added in Seed Only (Phones)**: `1799`, `15`
- **Removed from DB (Phones)**: `1991`
- **Added in Seed Only (Emails)**: `helpdesk@nccia.gov.pk`
- **Removed from DB (Emails)**: `helpdesk@nr3c.gov.pk`
- **Peshawar-specific mentions (Proposed)**: None
- **Chitral-specific mentions (Proposed)**: None

#### Field-by-Field Diff (Existing Production DB vs. Proposed Seed)

| Field (`db_column`) | Status | Existing DB Value | Proposed Seed Value |
|---|---|---|---|
| `sourceDatabase` (`source_database`) | `modified` | Pakistan Code | NCCIA |
| `sourceAuthority` (`source_authority`) | `added_in_seed_only` | `null` | National Cyber Crime Investigation Agency (nccia.gov.pk) & Parliament of Pakistan (na.gov.pk) |
| `actTitle` (`act_title`) | `modified` | Prevention of Electronic Crimes Act (PECA), 2016 | Prevention of Electronic Crimes Act (PECA), 2016 (as amended by Act No. II of 2025) |
| `authorityName` (`authority_name`) | `modified` | FIA Cyber Crime Reporting Centre (NR3C) / National Cyber Crime Investigation Agency | National Cyber Crime Investigation Agency (NCCIA) |
| `authorityAddressGuidance` (`authority_address_guidance`) | `modified` | FIA Cyber Crime Reporting Centre Peshawar (for KP & Chitral) or online complaint submission via FIA NR3C Complaint Portal. | Nearest NCCIA regional Cyber Crime Reporting Centre (formerly FIA Cyber Crime Wing) or online complaint submission via the NCCIA Complaint Portal (complaint.nccia.gov.pk). |
| `authorityContact` (`authority_contact`) | `modified` | FIA Cybercrime Helpline: 1991 | Email: helpdesk@nr3c.gov.pk | NCCIA Helpline: 1799 | Email: helpdesk@nccia.gov.pk | Portal: https://complaint.nccia.gov.pk/ |
| `authorityHours` (`authority_hours`) | `modified` | Helpline 1991 available 24/7; Regional Cyber Crime offices Mon–Fri 09:00 AM – 04:00 PM | Helpline 1799 & online portal available; check regional NCCIA office hours |
| `summary` (`summary`) | `modified` | Covers online blackmail, non-consensual sharing of private images (Section 21), cyberstalking (Section 24), online defamation/harassment (Section 20), unauthorized SIM/bank account fraud, and fake profiles. | Covers online blackmail, non-consensual sharing of private images (Section 21), cyberstalking (Section 24), online harassment/impersonation, and digital fraud. Investigation duties transitioned from the FIA Cyber Crime Wing to NCCIA; PECA was further amended by Act No. II of 2025 (assented January 29, 2025). |
| `procedureSteps` (`procedure_steps`) | `modified` | ["Do NOT delete chats, screenshots, URLs, or bank transaction IDs—capture clear screenshots showing timestamps, profile URLs, and phone numbers.","Call FIA Cybercrime Helpline 1991 or register an official complaint on the FIA NR3C online portal (complaint.fia.gov.pk).","If financial fraud occurred via mobile wallet/bank (JazzCash, Easypaisa, bank transfer), immediately call your bank’s fraud helpline to dispute/freeze the transaction and note the complaint ticket.","Visit the nearest FIA Cyber Crime Reporting Centre (e.g., Peshawar Circle for KP) with printed evidence and your CNIC to record your statement for formal inquiry/FIR."] | ["Do NOT delete chats, screenshots, URLs, or bank transaction IDs—capture clear screenshots showing timestamps, profile URLs, usernames, and phone numbers.","Call the NCCIA Helpline 1799 or register an official complaint on the NCCIA online portal (https://complaint.nccia.gov.pk/).","If financial fraud occurred via mobile wallet/bank (JazzCash, Easypaisa, bank transfer), immediately call your bank’s fraud helpline to dispute/freeze the transaction and note the complaint ticket.","For immediate physical danger or threats, call Police Emergency 15. Keep your printed evidence and CNIC ready for follow-up with the assigned NCCIA office."] |
| `officialUrl` (`official_url`) | `modified` | https://complaint.fia.gov.pk/ | https://complaint.nccia.gov.pk/ |
| `publicationDate` (`publication_date`) | `added_in_seed_only` | `null` | 2025-01-29 |
| `amendmentStatus` (`amendment_status`) | `modified` | unverified | amended |
| `lastReviewedAt` (`last_reviewed_at`) | `added_in_seed_only` | `null` | 2026-12-21 |
| `contentVersion` (`content_version`) | `modified` | 1 | 2 |
| `contentHash` (`content_hash`) | `modified` | 0675252edf1d0527f33beb312a2042769a38366cfa11b6caaee8effdcde2a2f7 | 6e5093791a9dd8a9cadb7b5dde41ac985ea0801a172d39ce922bc0ae369e5b57 |
| `keywords` (`keywords`) | `modified` | ["cybercrime","fia","1991","peca","blackmail","hacked","online fraud","scam","whatsapp","easypaisa"] | ["cybercrime","nccia","1799","fia","peca","peca 2025","blackmail","hacked","online fraud","scam","whatsapp","easypaisa"] |

#### Full Proposed Authority & Legal Claims

- **Authority Name**: National Cyber Crime Investigation Agency (NCCIA)
- **Authority Address Guidance**: Nearest NCCIA regional Cyber Crime Reporting Centre (formerly FIA Cyber Crime Wing) or online complaint submission via the NCCIA Complaint Portal (complaint.nccia.gov.pk).
- **Authority Contact**: NCCIA Helpline: 1799 | Email: helpdesk@nccia.gov.pk | Portal: https://complaint.nccia.gov.pk/
- **Authority Hours**: Helpline 1799 & online portal available; check regional NCCIA office hours
- **Section Ref**: Sections 14, 20, 21, 24 & 37 (Cyber Harassment, Blackmail & Online Fraud)
- **Summary**: Covers online blackmail, non-consensual sharing of private images (Section 21), cyberstalking (Section 24), online harassment/impersonation, and digital fraud. Investigation duties transitioned from the FIA Cyber Crime Wing to NCCIA; PECA was further amended by Act No. II of 2025 (assented January 29, 2025).
- **Procedure Steps**:
  1. Do NOT delete chats, screenshots, URLs, or bank transaction IDs—capture clear screenshots showing timestamps, profile URLs, usernames, and phone numbers.
  2. Call the NCCIA Helpline 1799 or register an official complaint on the NCCIA online portal (https://complaint.nccia.gov.pk/).
  3. If financial fraud occurred via mobile wallet/bank (JazzCash, Easypaisa, bank transfer), immediately call your bank’s fraud helpline to dispute/freeze the transaction and note the complaint ticket.
  4. For immediate physical danger or threats, call Police Emergency 15. Keep your printed evidence and CNIC ready for follow-up with the assigned NCCIA office.
- **Required Documents**:
  - Original CNIC and copy
  - Printed screenshots of harassing messages, fake profiles, URLs, or blackmail threats
  - Bank statement / TID / transaction receipts (for online financial scams)
  - Written application summarizing chronological events

### 6. `KP-SUCCESSION-ACT-2021` (DB row `id=14`)

- **Existing DB Title**: Khyber Pakhtunkhwa Letters of Administration and Succession Certificates Act, 2021
- **Proposed Seed Title**: Khyber Pakhtunkhwa Letters of Administration and Succession Certificates Act, 2021
- **Source Database (DB → Seed)**: KP Code → KP Code
- **Source Authority (DB → Seed)**: `null` → NADRA Succession Facilitation Unit (succession.nadra.gov.pk)
- **Official URL (DB → Seed)**: https://www.nadra.gov.pk/succession/ → https://succession.nadra.gov.pk/
- **Proposed Full URLs**: `https://succession.nadra.gov.pk/`
- **Proposed Standalone Domain Mentions**: `succession.nadra.gov.pk`
- **Proposed Phone Numbers / Helplines**: `1777`, `+92 51 111 786 100`
- **Proposed Email Addresses**: `csd@nadra.gov.pk`
- **Added in Seed Only (URLs)**: `https://succession.nadra.gov.pk/`
- **Removed from DB (URLs)**: `https://www.nadra.gov.pk/succession/`
- **Added in Seed Only (Domains)**: `succession.nadra.gov.pk`
- **Added in Seed Only (Phones)**: `+92 51 111 786 100`
- **Removed from DB (Phones)**: `051-111-786-100`
- **Added in Seed Only (Emails)**: `csd@nadra.gov.pk`
- **Removed from DB (Emails)**: None
- **Peshawar-specific mentions (Proposed)**: `authorityAddressGuidance`: Designated NADRA Succession Facilitation Unit in KP (e.g., Peshawar, Abbottabad, Swat, Mardan) for uncontested inheritance cases.
- **Chitral-specific mentions (Proposed)**: None

#### Field-by-Field Diff (Existing Production DB vs. Proposed Seed)

| Field (`db_column`) | Status | Existing DB Value | Proposed Seed Value |
|---|---|---|---|
| `sourceAuthority` (`source_authority`) | `added_in_seed_only` | `null` | NADRA Succession Facilitation Unit (succession.nadra.gov.pk) |
| `authorityContact` (`authority_contact`) | `modified` | NADRA Helpline: 1777 / 051-111-786-100 | NADRA Helpline: 1777 | +92 51 111 786 100 | csd@nadra.gov.pk |
| `officialUrl` (`official_url`) | `modified` | https://www.nadra.gov.pk/succession/ | https://succession.nadra.gov.pk/ |
| `lastReviewedAt` (`last_reviewed_at`) | `added_in_seed_only` | `null` | 2026-12-21 |
| `contentVersion` (`content_version`) | `modified` | 1 | 2 |
| `contentHash` (`content_hash`) | `modified` | 2f59d81d369115a07f832d462772ade630e2ebcc422f17423b1e8eb36dc835a6 | c8183768574d1228425a27bcbf383b72406468dcfa465e9c6184a60d5080da9a |

#### Full Proposed Authority & Legal Claims

- **Authority Name**: NADRA Succession Facilitation Unit (SFU)
- **Authority Address Guidance**: Designated NADRA Succession Facilitation Unit in KP (e.g., Peshawar, Abbottabad, Swat, Mardan) for uncontested inheritance cases.
- **Authority Contact**: NADRA Helpline: 1777 | +92 51 111 786 100 | csd@nadra.gov.pk
- **Authority Hours**: Monday–Friday during SFU working hours
- **Section Ref**: Sections 3, 5 & 6 (NADRA Succession Facilitation Unit)
- **Summary**: Allows legal heirs in Khyber Pakhtunkhwa to obtain Succession Certificates (for bank accounts/shares) and Letters of Administration (for immovable property) rapidly through NADRA Succession Facilitation Units within ~15–30 days when there is no dispute among heirs.
- **Procedure Steps**:
  1. Verify that all legal heirs agree on the inheritance distribution (if contested, proceed to Civil Court under the Succession Act 1925).
  2. Obtain the deceased’s Union Council Death Certificate and a NADRA Family Registration Certificate (FRC) listing all legal heirs.
  3. Visit a NADRA Succession Facilitation Unit (SFU) with one applicant heir to submit the asset details (bank accounts, property Fard/Registry) and list of heirs.
  4. NADRA publishes a public notice in newspapers/portal (14-day objection window) and captures biometric verification from all legal heirs (including overseas heirs via NADRA centers/embassies).
  5. If no objection is filed, NADRA issues the official Succession Certificate / Letter of Administration.
- **Required Documents**:
  - Original Death Certificate of the deceased (Union Council / NADRA)
  - Deceased’s cancelled CNIC and NADRA Family Registration Certificate (FRC)
  - CNIC copies of all legal heirs
  - Bank account statements / property ownership documents (Fard, Registry, Vehicle Book)

### 7. `KP-MVO-1965-TRAFFIC` (DB row `id=17`)

- **Existing DB Title**: Provincial Motor Vehicles Ordinance, 1965 & KP Traffic Rules
- **Proposed Seed Title**: Provincial Motor Vehicles Ordinance, 1965 & KP Traffic Rules
- **Source Database (DB → Seed)**: KP Police → KP Police
- **Source Authority (DB → Seed)**: `null` → Khyber Pakhtunkhwa Traffic Police (ptpkp.gov.pk)
- **Official URL (DB → Seed)**: https://kppolice.gov.pk/ → https://ptpkp.gov.pk/
- **Proposed Full URLs**: `https://ptpkp.gov.pk/`
- **Proposed Standalone Domain Mentions**: `ptpkp.gov.pk`
- **Proposed Phone Numbers / Helplines**: `1915`, `15`
- **Proposed Email Addresses**: None
- **Added in Seed Only (URLs)**: `https://ptpkp.gov.pk/`
- **Removed from DB (URLs)**: `https://kppolice.gov.pk/`
- **Added in Seed Only (Domains)**: `ptpkp.gov.pk`
- **Added in Seed Only (Phones)**: None
- **Removed from DB (Phones)**: None
- **Added in Seed Only (Emails)**: None
- **Removed from DB (Emails)**: None
- **Peshawar-specific mentions (Proposed)**: `authorityAddressGuidance`: District Traffic Police Headquarters (e.g., Chitral / Peshawar Traffic Wardens Office) or Traffic Magistrate Court.
- **Chitral-specific mentions (Proposed)**: `authorityAddressGuidance`: District Traffic Police Headquarters (e.g., Chitral / Peshawar Traffic Wardens Office) or Traffic Magistrate Court.

#### Field-by-Field Diff (Existing Production DB vs. Proposed Seed)

| Field (`db_column`) | Status | Existing DB Value | Proposed Seed Value |
|---|---|---|---|
| `sourceAuthority` (`source_authority`) | `added_in_seed_only` | `null` | Khyber Pakhtunkhwa Traffic Police (ptpkp.gov.pk) |
| `officialUrl` (`official_url`) | `modified` | https://kppolice.gov.pk/ | https://ptpkp.gov.pk/ |
| `lastReviewedAt` (`last_reviewed_at`) | `added_in_seed_only` | `null` | 2026-12-21 |
| `contentVersion` (`content_version`) | `modified` | 1 | 2 |
| `contentHash` (`content_hash`) | `modified` | c5ff20a9e29e2749345d4a3604af0531f1573f3bd616416969356f7001af5cca | 28a7fd8ba356887bd55b06ec0809a51da935c822bebe9f13cd582c6466243c38 |

#### Full Proposed Authority & Legal Claims

- **Authority Name**: KP Traffic Police Office / Traffic Magistrate Court
- **Authority Address Guidance**: District Traffic Police Headquarters (e.g., Chitral / Peshawar Traffic Wardens Office) or Traffic Magistrate Court.
- **Authority Contact**: KP Traffic Helpline: 1915 | Police 15
- **Authority Hours**: Helpline 1915; Traffic offices Mon–Sat 09:00 AM – 04:00 PM
- **Section Ref**: Traffic Citations, Licence Verification & E-Challan
- **Summary**: Governs driving licences, traffic violations, impounded vehicles, and contesting disputed traffic challans in Khyber Pakhtunkhwa.
- **Procedure Steps**:
  1. Inspect the official traffic challan slip or e-challan ticket for the exact section cited and fine amount.
  2. If paying the fine: Deposit the challan amount at the designated bank branch, mobile wallet app, or KP Traffic Police kiosk and retain the paid receipt to retrieve impounded documents/vehicle.
  3. If contesting an unjust challan or seeking release of an impounded vehicle: Appear before the District Traffic Magistrate with vehicle registration, valid driving licence, and challan copy.
- **Required Documents**:
  - Original Driving Licence and CNIC
  - Vehicle Registration Book / Smart Card
  - Copy of Traffic Challan / Impoundment Memo

### 8. `PK-CRPC-1898-S154` (DB row `id=18`)

- **Existing DB Title**: Code of Criminal Procedure (CrPC), 1898
- **Proposed Seed Title**: Code of Criminal Procedure (CrPC), 1898
- **Source Database (DB → Seed)**: Pakistan Code → Pakistan Code
- **Source Authority (DB → Seed)**: `null` → Khyber Pakhtunkhwa Police / PAS (kppolice.gov.pk)
- **Official URL (DB → Seed)**: https://pakistancode.gov.pk/ → https://pakistancode.gov.pk/
- **Proposed Full URLs**: `https://pakistancode.gov.pk/`
- **Proposed Standalone Domain Mentions**: `kppolice.gov.pk`
- **Proposed Phone Numbers / Helplines**: `0800-00400`, `0315-9007777`, `15`
- **Proposed Email Addresses**: `pas@kppolice.gov.pk`
- **Added in Seed Only (URLs)**: None
- **Removed from DB (URLs)**: None
- **Added in Seed Only (Domains)**: `kppolice.gov.pk`
- **Added in Seed Only (Phones)**: `0800-00400`, `0315-9007777`
- **Removed from DB (Phones)**: `091-111-727-727`
- **Added in Seed Only (Emails)**: `pas@kppolice.gov.pk`
- **Removed from DB (Emails)**: None
- **Peshawar-specific mentions (Proposed)**: None
- **Chitral-specific mentions (Proposed)**: None

#### Field-by-Field Diff (Existing Production DB vs. Proposed Seed)

| Field (`db_column`) | Status | Existing DB Value | Proposed Seed Value |
|---|---|---|---|
| `sourceAuthority` (`source_authority`) | `added_in_seed_only` | `null` | Khyber Pakhtunkhwa Police / PAS (kppolice.gov.pk) |
| `authorityContact` (`authority_contact`) | `modified` | Police Emergency: 15 | KP Police Access Service (PAS): 091-111-727-727 | Police Emergency: 15 | KP Police Access Service (PAS): 0800-00400 | SMS: 0315-9007777 | pas@kppolice.gov.pk |
| `lastReviewedAt` (`last_reviewed_at`) | `added_in_seed_only` | `null` | 2026-12-21 |
| `contentVersion` (`content_version`) | `modified` | 1 | 2 |
| `contentHash` (`content_hash`) | `modified` | 6d7bc9f7ad388181f3cebf5ec7d87a3b6ab06eba37a9a4bfeff944080f8bf481 | 9a404f81ed58f3a79a8cfb10dae36e09d3cb331ec4ef8c1e6c722fc655b9810c |

#### Full Proposed Authority & Legal Claims

- **Authority Name**: Concerned Police Station (Station House Officer - SHO) / Police Assistance Line
- **Authority Address Guidance**: Police Station in whose territorial jurisdiction the crime occurred (or nearest Police Khidmat Markaz / District Police Officer Complaint Cell).
- **Authority Contact**: Police Emergency: 15 | KP Police Access Service (PAS): 0800-00400 | SMS: 0315-9007777 | pas@kppolice.gov.pk
- **Authority Hours**: Police Stations operate 24/7
- **Section Ref**: Section 154 (Registration of FIR for Cognizable Offences)
- **Summary**: Under Section 154 CrPC, the Officer In-Charge of a Police Station (SHO) is legally bound to enter every report of a cognizable offence into the FIR register, read it over to the complainant, and provide a free signed copy.
- **Procedure Steps**:
  1. Write a clear, factual application addressed to the SHO of the concerned Police Station stating date, time, place, persons involved (if known), and what happened.
  2. Submit the application in person at the Police Station Front Desk and ask for a signed receiving diary number (or report via KP Police Access Service if delayed).
  3. Once the FIR is registered, carefully read the Urdu/English FIR text before signing to ensure all facts are accurate.
  4. Collect your free signed copy of the FIR immediately (Section 154 entitles the informant to a copy free of cost).
- **Required Documents**:
  - Written signed application addressed to the SHO
  - Complainant CNIC copy
  - Any supporting evidence (photos, medical slip, stolen item IMEI/serial numbers, witness names)

### 9. `PK-CRPC-1898-S22A` (DB row `id=19`)

- **Existing DB Title**: Code of Criminal Procedure (CrPC), 1898
- **Proposed Seed Title**: Code of Criminal Procedure (CrPC), 1898
- **Source Database (DB → Seed)**: Pakistan Code → Pakistan Code
- **Source Authority (DB → Seed)**: `null` → Khyber Pakhtunkhwa Police / PAS (kppolice.gov.pk)
- **Official URL (DB → Seed)**: https://pakistancode.gov.pk/ → https://pakistancode.gov.pk/
- **Proposed Full URLs**: `https://pakistancode.gov.pk/`
- **Proposed Standalone Domain Mentions**: `kppolice.gov.pk`
- **Proposed Phone Numbers / Helplines**: `0800-00400`
- **Proposed Email Addresses**: `pas@kppolice.gov.pk`
- **Added in Seed Only (URLs)**: None
- **Removed from DB (URLs)**: None
- **Added in Seed Only (Domains)**: `kppolice.gov.pk`
- **Added in Seed Only (Phones)**: `0800-00400`
- **Removed from DB (Phones)**: `091-111-727-727`
- **Added in Seed Only (Emails)**: `pas@kppolice.gov.pk`
- **Removed from DB (Emails)**: None
- **Peshawar-specific mentions (Proposed)**: None
- **Chitral-specific mentions (Proposed)**: None

#### Field-by-Field Diff (Existing Production DB vs. Proposed Seed)

| Field (`db_column`) | Status | Existing DB Value | Proposed Seed Value |
|---|---|---|---|
| `sourceAuthority` (`source_authority`) | `added_in_seed_only` | `null` | Khyber Pakhtunkhwa Police / PAS (kppolice.gov.pk) |
| `authorityContact` (`authority_contact`) | `modified` | KP Police Access Service: 091-111-727-727 | District Bar Free Legal Aid Desk | KP Police Access Service (PAS): 0800-00400 | pas@kppolice.gov.pk | District Bar Free Legal Aid Desk |
| `lastReviewedAt` (`last_reviewed_at`) | `added_in_seed_only` | `null` | 2026-12-21 |
| `contentVersion` (`content_version`) | `modified` | 1 | 2 |
| `contentHash` (`content_hash`) | `modified` | c009b3f01f98015b8f044c43f8c44be6e0f07dc4292073f0aeac3b645aa75b0c | 5f2240ff6a3c64b039ba0cd99c0e8f13ce058dbe01605e2a4aa1b4b6d0885c75 |

#### Full Proposed Authority & Legal Claims

- **Authority Name**: District & Sessions Judge (Ex-Officio Justice of Peace) & District Police Officer (DPO)
- **Authority Address Guidance**: District Police Officer (DPO) Complaint Cell or Court of the Additional Sessions Judge / Ex-Officio Justice of Peace at District Judicial Complex.
- **Authority Contact**: KP Police Access Service (PAS): 0800-00400 | pas@kppolice.gov.pk | District Bar Free Legal Aid Desk
- **Authority Hours**: DPO Office Mon–Sat 09:00 AM – 04:00 PM; Sessions Court 08:30 AM – 02:30 PM
- **Section Ref**: Section 22-A (6) & 22-B (Ex-Officio Justice of Peace Remedy)
- **Summary**: If a Police Station refuses or delays registering an FIR for a cognizable offence, citizens can escalate to the DPO Complaint Cell or file a petition under Section 22-A(6) CrPC before the Sessions Judge / Ex-Officio Justice of Peace for a court order directing FIR registration.
- **Procedure Steps**:
  1. Keep proof that you already approached the local Police Station (dated receiving slip from Front Desk or KP Police Access Service complaint number).
  2. Escalate first to the District Police Officer (DPO) / SP Complaint Cell with your stamped application.
  3. If the police still fail to register the FIR, file a simple petition under Section 22-A(6) CrPC before the Sessions Judge (Ex-Officio Justice of Peace).
  4. The Court calls for police comments and, if a cognizable offence is disclosed, orders the SHO to register the FIR.
- **Required Documents**:
  - Copy of original written application submitted to the SHO with receiving stamp/diary number
  - Complainant CNIC copy
  - Proof of escalation to DPO / Police Helpline complaint ID (if any)
  - Supporting evidence (medical report, video, witness affidavits)

### 10. `KP-POLICE-ACT-2017-DRC` (DB row `id=20`)

- **Existing DB Title**: Khyber Pakhtunkhwa Police Act, 2017
- **Proposed Seed Title**: Khyber Pakhtunkhwa Police Act, 2017
- **Source Database (DB → Seed)**: KP Code → KP Code
- **Source Authority (DB → Seed)**: `null` → Khyber Pakhtunkhwa Police / PAS (kppolice.gov.pk)
- **Official URL (DB → Seed)**: https://kpcode.kp.gov.pk/ → https://kpcode.kp.gov.pk/
- **Proposed Full URLs**: `https://kpcode.kp.gov.pk/`
- **Proposed Standalone Domain Mentions**: `kppolice.gov.pk`
- **Proposed Phone Numbers / Helplines**: `0800-00400`
- **Proposed Email Addresses**: `pas@kppolice.gov.pk`
- **Added in Seed Only (URLs)**: None
- **Removed from DB (URLs)**: None
- **Added in Seed Only (Domains)**: `kppolice.gov.pk`
- **Added in Seed Only (Phones)**: `0800-00400`
- **Removed from DB (Phones)**: `091-111-727-727`
- **Added in Seed Only (Emails)**: `pas@kppolice.gov.pk`
- **Removed from DB (Emails)**: None
- **Peshawar-specific mentions (Proposed)**: `authorityAddressGuidance`: DRC Office at District Police Lines or Sub-Divisional Police Officer (SDPO) compound (e.g., DRC Chitral, Drosh, Peshawar).
- **Chitral-specific mentions (Proposed)**: `authorityAddressGuidance`: DRC Office at District Police Lines or Sub-Divisional Police Officer (SDPO) compound (e.g., DRC Chitral, Drosh, Peshawar). | `keywords[5]`: chitral

#### Field-by-Field Diff (Existing Production DB vs. Proposed Seed)

| Field (`db_column`) | Status | Existing DB Value | Proposed Seed Value |
|---|---|---|---|
| `sourceAuthority` (`source_authority`) | `added_in_seed_only` | `null` | Khyber Pakhtunkhwa Police / PAS (kppolice.gov.pk) |
| `authorityContact` (`authority_contact`) | `modified` | District Police Office / KP Police Access Service: 091-111-727-727 | District Police Office | KP Police Access Service (PAS): 0800-00400 | pas@kppolice.gov.pk |
| `lastReviewedAt` (`last_reviewed_at`) | `added_in_seed_only` | `null` | 2026-12-21 |
| `contentVersion` (`content_version`) | `modified` | 1 | 2 |
| `contentHash` (`content_hash`) | `modified` | 366f49aaeac72501ca1cfa3ede29a9d9da9ec7ace5f88126728908afad249271 | 45d94ecf826bc5d87eee8d27b789efee757d8f85f7eebc29be510e8d6957f2d7 |

#### Full Proposed Authority & Legal Claims

- **Authority Name**: Dispute Resolution Council (DRC) at District/Sub-Division Police Office
- **Authority Address Guidance**: DRC Office at District Police Lines or Sub-Divisional Police Officer (SDPO) compound (e.g., DRC Chitral, Drosh, Peshawar).
- **Authority Contact**: District Police Office | KP Police Access Service (PAS): 0800-00400 | pas@kppolice.gov.pk
- **Authority Hours**: Monday–Saturday during District DRC session hours
- **Section Ref**: Section 73 (Dispute Resolution Councils — DRC)
- **Summary**: In Khyber Pakhtunkhwa, Dispute Resolution Councils (DRCs) offer free, community-led amicable mediation and fact-finding for petty non-cognizable civil, neighbourhood, debt, or family disputes without expensive litigation.
- **Procedure Steps**:
  1. Submit a brief written application to the local Police Station or directly to the District DRC Secretary describing the dispute.
  2. Both parties are invited voluntarily before a neutral panel of respected community elders/members.
  3. Note: DRCs are strictly voluntary mediation bodies—criminal offences (assault, domestic violence, theft) still require an FIR, not forced compromise.
  4. If both parties reach a mutual settlement, it is recorded in writing by the DRC.
- **Required Documents**:
  - Written application summarizing the dispute
  - Applicant CNIC copy
  - Supporting agreements, receipts, or community witnesses (if applicable)

