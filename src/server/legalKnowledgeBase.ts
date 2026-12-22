import type { LegalAidContact, LegalDomainId } from '../types/legal.ts';
import {
  computeProvisionHash,
  type CanonicalProvisionFields,
  type KnowledgeBaseSourceDatabase,
  type OfficialLegalProvisionSeed,
} from './kbProvenance.ts';

export type { OfficialLegalProvisionSeed };

interface RawLegalProvisionSeed
  extends Omit<
    CanonicalProvisionFields,
    'sourceAuthority' | 'publicationDate' | 'amendmentStatus'
  > {
  sourceDatabase: KnowledgeBaseSourceDatabase;
  jurisdiction: 'Khyber Pakhtunkhwa' | 'Federal / National';
  sourceAuthority?: string | null;
  publicationDate?: string | null;
  amendmentStatus?: OfficialLegalProvisionSeed['amendmentStatus'];
  verifiedDate: string;
  lastReviewedAt?: string | null;
  contentVersion?: number;
}

function buildSeed(raw: RawLegalProvisionSeed): OfficialLegalProvisionSeed {
  const canonical: CanonicalProvisionFields = {
    codeId: raw.codeId,
    domain: raw.domain,
    sourceDatabase: raw.sourceDatabase,
    sourceAuthority: raw.sourceAuthority ?? null,
    actTitle: raw.actTitle,
    sectionRef: raw.sectionRef,
    jurisdiction: raw.jurisdiction,
    authorityName: raw.authorityName,
    authorityAddressGuidance: raw.authorityAddressGuidance,
    authorityContact: raw.authorityContact,
    authorityHours: raw.authorityHours,
    summary: raw.summary,
    procedureSteps: raw.procedureSteps,
    requiredDocuments: raw.requiredDocuments,
    officialUrl: raw.officialUrl,
    publicationDate: raw.publicationDate ?? null,
    amendmentStatus: raw.amendmentStatus ?? 'unverified',
    keywords: raw.keywords,
  };

  return {
    ...canonical,
    sourceDatabase: raw.sourceDatabase,
    jurisdiction: raw.jurisdiction,
    verifiedDate: raw.verifiedDate,
    lastReviewedAt: raw.lastReviewedAt ?? null,
    // No record becomes approved merely by existing in source code.
    reviewStatus: 'pending_review',
    contentVersion: raw.contentVersion ?? 1,
    contentHash: computeProvisionHash(canonical),
  };
}

export const DOMAIN_META: Record<
  LegalDomainId,
  {
    en: string;
    ur: string;
    roman: string;
    shortDescEn: string;
  }
> = {
  identity_docs: {
    en: 'Identity & Govt Docs',
    ur: 'شناختی کارڈ اور سرکاری دستاویزات',
    roman: 'Shanakhti Card aur Sarkari Dastavezat',
    shortDescEn: 'CNIC, B-Form, FRC, and Domicile certificates',
  },
  family_marriage: {
    en: 'Family & Marriage',
    ur: 'خاندانی اور نکاح کے معاملات',
    roman: 'Khandani aur Nikah ke Mamlat',
    shortDescEn: 'Nikahnama, Khula, Talaq notice, and maintenance',
  },
  child_protection: {
    en: 'Child Protection',
    ur: 'بچوں کا تحفظ',
    roman: 'Bachon ka Tahaffuz',
    shortDescEn: 'Child welfare, neglect, missing child alerts',
  },
  harassment_protection: {
    en: 'Harassment & Protection',
    ur: 'ہراسانی اور تحفظ',
    roman: 'Harasani aur Tahaffuz',
    shortDescEn: 'Workplace harassment, domestic violence protection',
  },
  fraud_cybercrime: {
    en: 'Fraud & Cybercrime',
    ur: 'دھوکہ دہی اور سائبر کرائم',
    roman: 'Dhoka Dahi aur Cybercrime',
    shortDescEn: 'Online blackmail, banking scams, impersonation',
  },
  land_property: {
    en: 'Land & Property',
    ur: 'زمین اور جائیداد',
    roman: 'Zameen aur Jaidad',
    shortDescEn: 'Fard, Intiqal (mutation), revenue records, rent disputes',
  },
  inheritance_succession: {
    en: 'Inheritance & Succession',
    ur: 'وراثت اور جانشینی',
    roman: 'Wirasat aur Janashini',
    shortDescEn: 'Succession certificates and Letters of Administration',
  },
  accidents_traffic: {
    en: 'Accidents & Traffic',
    ur: 'حادثات اور ٹریفک',
    roman: 'Hadsat aur Traffic',
    shortDescEn: 'Traffic accidents, medico-legal reports, challans',
  },
  police_fir: {
    en: 'Police & FIR',
    ur: 'پولیس اور ایف آئی آر',
    roman: 'Police aur FIR',
    shortDescEn: 'Filing an FIR, refusal remedies, DRC mediation',
  },
};

const RAW_LEGAL_PROVISIONS: RawLegalProvisionSeed[] = [
  {
    codeId: 'PK-NADRA-ORD-2000-S10',
    domain: 'identity_docs',
    sourceDatabase: 'NADRA',
    sourceAuthority: 'National Database and Registration Authority (nadra.gov.pk)',
    actTitle: 'National Database and Registration Authority (NADRA) Ordinance, 2000',
    sectionRef: 'Section 10 & NADRA Registration Regulations',
    jurisdiction: 'Federal / National',
    authorityName: 'NADRA Registration Centre (NRC) / Pak-ID Portal',
    authorityAddressGuidance:
      'Nearest Tehsil or District NADRA Registration Centre (e.g., NRC Chitral / Booni / Peshawar) or Pak-ID online portal for renewals and lost card re-issuance.',
    authorityContact: 'NADRA Helpline: 1777 (mobile) | +92 51 111 786 100 | csd@nadra.gov.pk',
    authorityHours: 'Monday–Saturday standard registration shifts (check district NRC token hours)',
    lastReviewedAt: '2026-12-21',
    contentVersion: 2,
    summary:
      'Every citizen aged 18 or above is entitled to a Computerized National Identity Card (CNIC). Lost, damaged, or expired CNICs can be re-issued or renewed via an NRC or Pak-ID application after biometric verification.',
    procedureSteps: [
      'Gather original supporting identity proofs; if your CNIC was lost, obtain a Roznamcha / Lost Report slip from the nearest Police Station or Police Khidmat Markaz.',
      'Visit your local NADRA Registration Centre (NRC) and collect a queue token, or submit a renewal/reprint request on the Pak-ID mobile app.',
      'Complete biometric fingerprint verification and live photograph capture at the NADRA counter.',
      'Review the printed Urdu/English data form carefully before signing and pay the official category fee (Normal, Urgent, or Executive) at the counter.',
      'Track your Tracking ID via SMS (send Tracking ID to 8400) and collect your card from the same NRC or via courier.',
    ],
    requiredDocuments: [
      'Original expired/damaged CNIC (or Police Lost Report / Roznamcha copy if stolen/lost)',
      'Copy of parent or sibling CNIC for biometric/family verification',
      'Original Birth Certificate or Matriculation Certificate (for first-time applicants)',
      'Attested Gazette Form (only required if no blood relative is present for biometric attestation)',
    ],
    officialUrl: 'https://www.nadra.gov.pk/',
    verifiedDate: '2026-01-15',
    keywords: ['cnic', 'nadra', 'identity card', 'lost id', 'renewal', 'shanakhti card', 'b-form', '8400'],
  },
  {
    codeId: 'KP-DOMICILE-1951-CIT',
    domain: 'identity_docs',
    sourceDatabase: 'KP Code',
    actTitle: 'Pakistan Citizenship Act, 1951 & KP Domicile Rules',
    sectionRef: 'Section 17 & Rule 23 (Pakistan Citizenship Rules 1952)',
    jurisdiction: 'Khyber Pakhtunkhwa',
    authorityName: 'Office of the Deputy Commissioner / Citizen Facilitation Centre (CFC)',
    authorityAddressGuidance:
      'District Citizen Facilitation Centre (CFC) or Deputy Commissioner Office Domicile Branch in your district of permanent residence (e.g., DC Office Lower/Upper Chitral, Peshawar).',
    authorityContact: 'KP Citizen Portal / District DC Office Facilitation Desk',
    authorityHours: 'Monday–Friday, 09:00 AM – 04:00 PM (Unavailable for specific tehsil counter breaks)',
    summary:
      'A Domicile Certificate certifies permanent residence in a specific district of Khyber Pakhtunkhwa for education, provincial quota jobs, and official documentation.',
    procedureSteps: [
      'Download or collect the official Form P-1 (Domicile Application Form) from the District Citizen Facilitation Centre (CFC) or DC Office.',
      'Obtain verification of local residence from your Tehsildar / Patwari or Union Council Secretary as required in your district.',
      'Submit the completed file with father/mother CNIC, utility/land residence proof, and affidavit at the CFC Domicile Counter.',
      'Receive the computerized tracking receipt and collect the signed Domicile Certificate once verified by the Assistant/Additional Deputy Commissioner.',
    ],
    requiredDocuments: [
      'Applicant CNIC or NADRA B-Form (if under 18)',
      'Copies of Father and Mother CNICs',
      'Proof of residence (Property Fard, Registry, Utility Bill, or Rent Agreement)',
      'Educational certificate / Bonafide certificate (if applying as a student)',
      'Oath Commissioner attested Affidavit confirming no prior domicile from another district',
    ],
    officialUrl: 'https://kpcode.kp.gov.pk/',
    verifiedDate: '2026-01-15',
    keywords: ['domicile', 'citizenship', 'dc office', 'cfc', 'kp domicile', 'form p-1', 'residence certificate'],
  },
  {
    codeId: 'PK-NADRA-CRC-BFORM',
    domain: 'identity_docs',
    sourceDatabase: 'NADRA',
    actTitle: 'NADRA Ordinance, 2000 (Child Registration Certificate & FRC)',
    sectionRef: 'Section 9 & Registration of Minors',
    jurisdiction: 'Federal / National',
    authorityName: 'NADRA Registration Centre (NRC) & Union Council',
    authorityAddressGuidance:
      'First register birth at your local Union Council / Tehsil Municipal Administration (TMA), then apply at any NADRA Registration Centre.',
    authorityContact: 'NADRA Helpline: 1777 / 051-111-786-100',
    authorityHours: 'Monday–Saturday during NRC operational hours',
    summary:
      'Children under 18 require a Child Registration Certificate (CRC / B-Form) issued by NADRA after Union Council birth registration. Families can also obtain a Family Registration Certificate (FRC).',
    procedureSteps: [
      'Register the child’s birth at the local Union Council or TMA Office to obtain a computerized Union Council Birth Certificate.',
      'Visit any NADRA Registration Centre with at least one parent holding a valid CNIC.',
      'Provide biometrics of the parent and submit the Union Council Birth Certificate for CRC (B-Form) issuance.',
      'Verify all spelling and dates on the NADRA print slip before final submission.',
    ],
    requiredDocuments: [
      'Computerized Birth Certificate issued by the Union Council / TMA',
      'Original CNICs of both parents (at least one parent must appear in person)',
      'Nikahnama copy (if parents’ marital status is not yet updated in NADRA)',
    ],
    officialUrl: 'https://www.nadra.gov.pk/identity/identity-crc/',
    verifiedDate: '2026-01-15',
    keywords: ['b-form', 'crc', 'birth certificate', 'frc', 'family registration', 'child registration'],
  },
  {
    codeId: 'PK-MFLO-1961-S5-S7',
    domain: 'family_marriage',
    sourceDatabase: 'Pakistan Code',
    actTitle: 'Muslim Family Laws Ordinance, 1961',
    sectionRef: 'Sections 5, 6, 7 & 8',
    jurisdiction: 'Federal / National',
    authorityName: 'Union Council Chairman / Arbitration Council & NADRA',
    authorityAddressGuidance:
      'The Union Council (or Village/Neighbourhood Council in KP) where the Nikah was solemnized or where the wife resides.',
    authorityContact: 'Local Union Council Secretary / TMA Office',
    authorityHours: 'Monday–Friday, 09:00 AM – 03:00 PM',
    summary:
      'Every Muslim marriage must be registered with a licensed Nikah Registrar and Union Council under Section 5. Under Section 7, a husband pronouncing Talaq must send written notice to the Chairman of the Union Council and a copy to the wife, triggering a 90-day Arbitration Council reconciliation period.',
    procedureSteps: [
      'For marriage registration: Ensure the licensed Nikah Khawan submits the Nikahnama to the Union Council to obtain the computerized NADRA Marriage Registration Certificate (MRC).',
      'For Talaq notice (Section 7): Send a written notice of Talaq via registered post to the Union Council Chairman where the wife resides, with a copy to the wife.',
      'Attend Arbitration Council reconciliation notices issued during the statutory 90-day Iddat period.',
      'After 90 days (or completion of pregnancy if pregnant), collect the official Divorce Effectiveness Certificate from the Union Council.',
    ],
    requiredDocuments: [
      'Original signed Nikahnama (Urdu/English columns duly filled)',
      'CNIC copies of Husband, Wife, and Witnesses',
      'Written Notice of Talaq with postal receipt (for divorce effectiveness)',
    ],
    officialUrl: 'https://pakistancode.gov.pk/',
    verifiedDate: '2026-01-15',
    keywords: ['nikah', 'nikahnama', 'marriage', 'talaq', 'divorce', 'union council', 'mflo', '90 days'],
  },
  {
    codeId: 'PK-FCA-1964-S5',
    domain: 'family_marriage',
    sourceDatabase: 'Pakistan Code',
    actTitle: 'West Pakistan Family Courts Act, 1964 & MFLO Section 9',
    sectionRef: 'Section 5 & Schedule (Dissolution/Khula, Maintenance, Dower, Custody)',
    jurisdiction: 'Khyber Pakhtunkhwa',
    authorityName: 'Family Court (Civil Judge / Judge Family Court) at District/Tehsil Headquarters',
    authorityAddressGuidance:
      'District Judicial Complex / Civil Courts in your district (e.g., Judicial Complex Chitral or Peshawar).',
    authorityContact: 'District Bar Free Legal Aid Desk / District Legal Empowerment Committee',
    authorityHours: 'Monday–Saturday, Court Hours 08:30 AM – 02:30 PM',
    summary:
      'Family Courts have exclusive jurisdiction over Khula (dissolution of marriage by wife), child maintenance (Nan-o-Nafqa), dower (Haq Mehr), dowry articles, and child custody/guardianship.',
    procedureSteps: [
      'Prepare a family plaint specifying the relief sought (Khula, monthly maintenance, Haq Mehr recovery, or custody) with supporting facts.',
      'File the plaint before the Senior Civil Judge / Judge Family Court having jurisdiction where the wife resides or marriage took place.',
      'Attend mandatory pre-trial reconciliation proceedings conducted by the Family Judge.',
      'If reconciliation fails in a Khula suit, the court passes a dissolution decree; for maintenance, the court fixes interim and final monthly support.',
      'Send the Family Court Khula decree to the Union Council Chairman for issuance of the Divorce Certificate.',
    ],
    requiredDocuments: [
      'Copy of Nikahnama and Marriage Registration Certificate',
      'Applicant CNIC copy',
      'Birth certificates / B-Forms of minor children (if claiming maintenance or custody)',
      'List of dowry articles or receipts (if claiming recovery of dowry)',
    ],
    officialUrl: 'https://pakistancode.gov.pk/',
    verifiedDate: '2026-01-15',
    keywords: ['khula', 'family court', 'maintenance', 'custody', 'haq mehr', 'dowry', 'wife', 'child support'],
  },
  {
    codeId: 'KP-CPWA-2010-S14',
    domain: 'child_protection',
    sourceDatabase: 'KP Code',
    sourceAuthority: 'KP Child Protection and Welfare Commission (kpcpwc.gov.pk)',
    actTitle: 'Khyber Pakhtunkhwa Child Protection and Welfare Act, 2010',
    sectionRef: 'Sections 14, 15, 25 & Child Protection Units',
    jurisdiction: 'Khyber Pakhtunkhwa',
    authorityName: 'KP Child Protection & Welfare Commission (CPWC) & Child Protection Court',
    authorityAddressGuidance:
      'District Child Protection Unit (CPU) in KP districts (including Chitral, Peshawar, Swat, Mardan, Abbottabad) or emergency toll-free ZamungKor / Meri Awaz helpline.',
    authorityContact: 'KP Child Protection Helpline: 1121 | Police Emergency: 15',
    authorityHours: 'Helpline 1121 operates 24/7; District CPU offices operate Mon–Fri 09:00 AM – 04:00 PM',
    summary:
      'Protects children at risk of abuse, abandonment, exploitation, hazardous child labour, or neglect across Khyber Pakhtunkhwa. Child Protection Officers can rescue at-risk children and seek care orders from the Child Protection Court.',
    procedureSteps: [
      'In immediate danger or abuse, call the KP Child Protection Helpline 1121 or Police 15 right away.',
      'Provide the child’s location, suspected harm or abandonment details, and any identifying information.',
      'A Child Protection Officer from the District Child Protection Unit (CPU) initiates assessment and rescue/protective custody if needed.',
      'For formal guardianship, custody, or prosecution of abuse, the matter is placed before the designated Child Protection Court.',
    ],
    requiredDocuments: [
      'Caller/reporter CNIC (confidentiality protections apply for good-faith reports)',
      'Child B-Form / Birth Certificate or school record (if available)',
      'Any photos, messages, or medical records evidencing neglect or abuse (if safe to preserve)',
    ],
    officialUrl: 'https://kpcpwc.gov.pk/',
    verifiedDate: '2026-01-15',
    lastReviewedAt: '2026-12-21',
    contentVersion: 2,
    keywords: ['child', 'child abuse', 'child labour', '1121', 'cpwc', 'orphan', 'neglect', 'minor'],
  },
  {
    codeId: 'PK-ZAINAB-ALERT-2020',
    domain: 'child_protection',
    sourceDatabase: 'Pakistan Code',
    sourceAuthority: 'Ministry of Human Rights / ZARRA (zarra.mohr.gov.pk)',
    actTitle: 'Zainab Alert, Response and Recovery Act, 2020',
    sectionRef: 'Sections 4, 5 & 6 (Mandatory Immediate Alert & FIR)',
    jurisdiction: 'Federal / National',
    authorityName: 'Local Police Station & Zainab Alert Response & Recovery Agency (ZARRA)',
    authorityAddressGuidance:
      'Nearest Police Station (immediate FIR without 24-hour waiting period) and ZARRA / Helpline 1099.',
    authorityContact: 'Police: 15 | MoHR / ZARRA Helpline: 1099 | KP Child Helpline: 1121',
    authorityHours: '24/7 Emergency Response',
    summary:
      'Police are legally required to register an FIR immediately upon report of a missing or abducted child—there is NO 24-hour waiting rule. Triggers immediate nationwide ZARRA alerts.',
    procedureSteps: [
      'Call Police 15 and Ministry of Human Rights Helpline 1099 immediately upon discovering a child is missing.',
      'Go to the nearest Police Station and insist on immediate registration of an FIR under the Zainab Alert Act 2020 (police cannot ask you to wait 24 hours).',
      'Provide a recent clear photograph, physical description, clothing worn, and last known location.',
      'Obtain the FIR copy and ZARRA alert tracking number from the Station House Officer (SHO).',
    ],
    requiredDocuments: [
      'Recent photograph of the missing child',
      'Child B-Form / Birth Certificate (if readily available, do not delay reporting if unavailable)',
      'Reporter’s CNIC and active phone number',
    ],
    officialUrl: 'https://zarra.mohr.gov.pk/',
    verifiedDate: '2026-01-15',
    lastReviewedAt: '2026-12-21',
    contentVersion: 2,
    keywords: ['missing child', 'abducted', 'kidnapping', 'zainab alert', '1099', 'lost child'],
  },
  {
    codeId: 'PK-HARASSMENT-2010-S8',
    domain: 'harassment_protection',
    sourceDatabase: 'Pakistan Code',
    actTitle: 'Protection Against Harassment of Women at the Workplace Act, 2010',
    sectionRef: 'Sections 3, 4 & 8 (Inquiry Committee & Ombudsperson)',
    jurisdiction: 'Khyber Pakhtunkhwa',
    authorityName: 'Ombudsperson Khyber Pakhtunkhwa (Protection Against Harassment) / Organizational Inquiry Committee',
    authorityAddressGuidance:
      'Office of the Provincial Ombudsperson KP (Peshawar) or online portal; Federal Ombudsperson Secretariat (FOSPAH) for federal institutions.',
    authorityContact: 'FOSPAH / KP Ombudsperson & Human Rights Helpline: 1099',
    authorityHours: 'Monday–Friday, 09:00 AM – 04:00 PM (Online complaints accepted 24/7)',
    summary:
      'Protects women (and employees) from workplace sexual harassment, intimidation, or hostile work environments. Complainants may either file with their employer’s mandatory 3-member Inquiry Committee or directly with the Provincial/Federal Ombudsperson.',
    procedureSteps: [
      'Preserve all evidence: emails, WhatsApp/SMS screenshots, call logs, CCTV dates, and names of witnesses.',
      'Submit a written complaint either to your organization’s Internal Inquiry Committee OR directly to the Provincial Ombudsperson KP (if the organization lacks a committee or the accused is senior management).',
      'Upon filing with the Ombudsperson, notices are issued to the respondent within 3 days and an inquiry is conducted confidentially.',
      'Seek interim protection against retaliation or adverse transfer while the inquiry is pending.',
    ],
    requiredDocuments: [
      'Written signed complaint detailing incidents, dates, and locations',
      'Copy of complainant’s CNIC and proof of employment/engagement',
      'Supporting digital or documentary evidence (messages, emails, witness statements)',
    ],
    officialUrl: 'https://pakistancode.gov.pk/',
    verifiedDate: '2026-01-15',
    keywords: ['harassment', 'workplace', 'ombudsperson', 'fospah', 'sexual harassment', 'intimidation'],
  },
  {
    codeId: 'KP-DOMESTIC-VIOLENCE-2021',
    domain: 'harassment_protection',
    sourceDatabase: 'KP Code',
    sourceAuthority: 'Social Welfare, Special Education & Women Empowerment Dept, KP (swkpk.gov.pk)',
    actTitle: 'Khyber Pakhtunkhwa Domestic Violence Against Women (Prevention and Protection) Act, 2021',
    sectionRef: 'Sections 4, 7, 10, 11(a) & Protection Orders',
    jurisdiction: 'Khyber Pakhtunkhwa',
    authorityName: 'District Protection Committee / Judicial Magistrate / Dar-ul-Aman KP',
    authorityAddressGuidance:
      'District Social Welfare Office / District Protection Committee or nearest Judicial Magistrate Court & Police Women Desk.',
    authorityContact:
      'KP Bolo Helpline (Govt of KP): 0800-22227 | Madadgar National Helpline (LHRLA): 1098 | Police: 15 | MoHR: 1099',
    authorityHours: 'Helplines 15, 0800-22227 (KP Bolo), 1098 (Madadgar), and 1099 operate 24/7',
    summary:
      'Criminalizes physical, psychological, and economic domestic abuse in Khyber Pakhtunkhwa and empowers Judicial Magistrates to issue immediate Protection Orders, Residence Orders, and Interim Monetary Relief.',
    procedureSteps: [
      'If in immediate physical danger, call Police 15, KP Bolo Helpline 0800-22227 (Govt of KP Social Welfare Department), or Madadgar National Helpline 1098 (LHRLA) and move to a safe location or District Dar-ul-Aman.',
      'Report to the nearest Police Station Women Help Desk and request a Medico-Legal Examination (MLC) at a government hospital if physically assaulted.',
      'File a petition (directly or via the District Protection Committee / Social Welfare Officer) before the Judicial Magistrate for a Protection Order.',
      'The Magistrate must fix a hearing within statutory urgent timelines and can bar the respondent from contacting or approaching the survivor.',
    ],
    requiredDocuments: [
      'Applicant CNIC (if safe to retrieve; emergency protection does not wait for documents)',
      'Medico-Legal Certificate (MLC) from government hospital for physical injuries',
      'Copy of Police report / Roznamcha or photos of injuries/messages',
    ],
    officialUrl: 'https://swkpk.gov.pk/',
    verifiedDate: '2026-01-15',
    lastReviewedAt: '2026-12-21',
    contentVersion: 2,
    keywords: [
      'domestic violence',
      'abuse',
      'wife beating',
      'protection order',
      'dar ul aman',
      'bolo',
      '0800-22227',
      'madadgar',
      '1098',
      'kp',
    ],
  },
  {
    codeId: 'PK-PECA-2016-S20-S24',
    domain: 'fraud_cybercrime',
    sourceDatabase: 'NCCIA',
    sourceAuthority: 'National Cyber Crime Investigation Agency (nccia.gov.pk) & Parliament of Pakistan (na.gov.pk)',
    actTitle: 'Prevention of Electronic Crimes Act (PECA), 2016 (as amended by Act No. II of 2025)',
    sectionRef: 'Sections 14, 20, 21, 24 & 37 (Cyber Harassment, Blackmail & Online Fraud)',
    jurisdiction: 'Federal / National',
    authorityName: 'National Cyber Crime Investigation Agency (NCCIA)',
    authorityAddressGuidance:
      'Nearest NCCIA regional Cyber Crime Reporting Centre (formerly FIA Cyber Crime Wing) or online complaint submission via the NCCIA Complaint Portal (complaint.nccia.gov.pk).',
    authorityContact: 'NCCIA Helpline: 1799 | Email: helpdesk@nccia.gov.pk | Portal: https://complaint.nccia.gov.pk/',
    authorityHours: 'Helpline 1799 & online portal available; check regional NCCIA office hours',
    summary:
      'Covers online blackmail, non-consensual sharing of private images (Section 21), cyberstalking (Section 24), online harassment/impersonation, and digital fraud. Investigation duties transitioned from the FIA Cyber Crime Wing to NCCIA; PECA was further amended by Act No. II of 2025 (assented January 29, 2025).',
    procedureSteps: [
      'Do NOT delete chats, screenshots, URLs, or bank transaction IDs—capture clear screenshots showing timestamps, profile URLs, usernames, and phone numbers.',
      'Call the NCCIA Helpline 1799 or register an official complaint on the NCCIA online portal (https://complaint.nccia.gov.pk/).',
      'If financial fraud occurred via mobile wallet/bank (JazzCash, Easypaisa, bank transfer), immediately call your bank’s fraud helpline to dispute/freeze the transaction and note the complaint ticket.',
      'For immediate physical danger or threats, call Police Emergency 15. Keep your printed evidence and CNIC ready for follow-up with the assigned NCCIA office.',
    ],
    requiredDocuments: [
      'Original CNIC and copy',
      'Printed screenshots of harassing messages, fake profiles, URLs, or blackmail threats',
      'Bank statement / TID / transaction receipts (for online financial scams)',
      'Written application summarizing chronological events',
    ],
    officialUrl: 'https://complaint.nccia.gov.pk/',
    publicationDate: '2025-01-29',
    amendmentStatus: 'amended',
    verifiedDate: '2026-01-15',
    lastReviewedAt: '2026-12-21',
    contentVersion: 2,
    keywords: [
      'cybercrime',
      'nccia',
      '1799',
      'fia',
      'peca',
      'peca 2025',
      'blackmail',
      'hacked',
      'online fraud',
      'scam',
      'whatsapp',
      'easypaisa',
    ],
  },
  {
    codeId: 'PK-PPC-420-FRAUD',
    domain: 'fraud_cybercrime',
    sourceDatabase: 'Pakistan Code',
    actTitle: 'Pakistan Penal Code (PPC), 1860 & KP Consumer Protection Act, 1997',
    sectionRef: 'Sections 415, 420 PPC (Cheating) & Consumer Court Remedies',
    jurisdiction: 'Khyber Pakhtunkhwa',
    authorityName: 'Local Police Station (Criminal Fraud) / KP District Consumer Court',
    authorityAddressGuidance:
      'Nearest Police Station for criminal cheating/forged documents, or District Consumer Court (DC / Judicial Complex) for defective goods or service fraud.',
    authorityContact: 'Police 15 | KP Consumer Protection Desk',
    authorityHours: 'Police Station 24/7; Consumer Court Mon–Sat 08:30 AM – 02:30 PM',
    summary:
      'Provides criminal remedies against financial cheating and dishonored cheques/fraudulent property or job scams (PPC 420/489-F), and civil compensation via KP Consumer Courts for defective goods or misleading commercial services.',
    procedureSteps: [
      'Collect all written agreements, payment receipts, bank transfer slips, or dishonored cheque memos.',
      'For consumer/service disputes: Send a formal 15-day written legal notice to the seller/service provider demanding refund or replacement.',
      'For criminal cheating/fraud (fake job offers, land scams, bounced cheques): Submit a written application to the local SHO for FIR registration under PPC 420 / 489-F.',
      'If consumer notice goes unanswered, file a claim in the District Consumer Court (no lawyer is strictly mandatory for straightforward consumer claims).',
    ],
    requiredDocuments: [
      'Applicant CNIC copy',
      'Receipts, invoices, agreements, or bank deposit proofs',
      'Original dishonored cheque and bank return memo (for cheque bounce cases)',
      'Copy of 15-day notice and courier receipt (for Consumer Court)',
    ],
    officialUrl: 'https://pakistancode.gov.pk/',
    verifiedDate: '2026-01-15',
    keywords: ['fraud', 'scam', 'cheque bounce', '420', '489-f', 'consumer court', 'refund', 'fake job'],
  },
  {
    codeId: 'KP-REVENUE-1967-S42',
    domain: 'land_property',
    sourceDatabase: 'KP Revenue',
    actTitle: 'West Pakistan / KP Land Revenue Act, 1967',
    sectionRef: 'Sections 39, 42, 44 & 52 (Record of Rights, Fard & Intiqal)',
    jurisdiction: 'Khyber Pakhtunkhwa',
    authorityName: 'Tehsildar / Patwari Circle & Service Delivery Centre (Arazi Record / Zamin Portal)',
    authorityAddressGuidance:
      'Tehsil Revenue Office / Service Delivery Centre (SDC) or Patwari Halqa of the Mauza where the land is situated.',
    authorityContact: 'KP Board of Revenue / District Revenue Officer (DRO) / Assistant Commissioner Office',
    authorityHours: 'Monday–Friday, 09:00 AM – 04:00 PM',
    summary:
      'Governs land ownership records (Jamabandi), issuance of certified Fard, and recording of property transfers/mutations (Intiqal) under Section 42. Disputed entries can be challenged before the Revenue Officer (Tehsildar/AC) or Civil Court.',
    procedureSteps: [
      'Identify the exact Mauza (village/estate), Khasra number, and Khata number of the land.',
      'Apply for a certified Fard (record of rights) at the KP Service Delivery Centre (SDC) or through the Halqa Patwari.',
      'For Mutation (Intiqal) after sale, gift, or inheritance: Report the acquisition to the Patwari/SDC under Section 42 within 3 months and appear before the Revenue Officer (Tehsildar/Naib Tehsildar) with witnesses for attestation.',
      'If a wrong entry or illegal possession dispute exists, file a correction/appeal application before the Assistant Commissioner / Collector or a civil suit for declaration.',
    ],
    requiredDocuments: [
      'Original CNICs of buyer, seller, or legal heirs and two witnesses',
      'Copy of existing Fard Jamabandi / Khasra details',
      'Registered Sale Deed (Registry) or Inheritance Mutation documents',
      'Bank challan receipt for official Government Stamp Duty / Mutation Fee (exact fee depends on DC Valuation Table—check at SDC)',
    ],
    officialUrl: 'https://kp.gov.pk/',
    verifiedDate: '2026-01-15',
    keywords: ['fard', 'intiqal', 'mutation', 'patwari', 'tehsildar', 'land', 'property', 'revenue', 'khasra', 'zameen'],
  },
  {
    codeId: 'KP-RENTED-PREMISES-RENT',
    domain: 'land_property',
    sourceDatabase: 'KP Code',
    actTitle: 'KP Urban Rent Restriction Ordinance, 1959 (as applicable in KP)',
    sectionRef: 'Sections 13 & 15 (Eviction & Rent Controller)',
    jurisdiction: 'Khyber Pakhtunkhwa',
    authorityName: 'Rent Controller (Civil Judge) & Local Police Station (Tenant Registration)',
    authorityAddressGuidance:
      'Court of the Rent Controller (Civil Courts) in the district where the rented property is located.',
    authorityContact: 'District Courts / KP Police Tenant Registration Desk',
    authorityHours: 'Monday–Saturday, Court Hours 08:30 AM – 02:30 PM',
    summary:
      'Regulates landlord-tenant rights, fair rent, and lawful eviction. A landlord cannot forcibly throw out a tenant without an order from the Rent Controller, and tenants in KP must register tenancy details with local Police.',
    procedureSteps: [
      'Ensure a written Tenancy Agreement exists and is registered with the local Police Station (mandatory under KP security regulations).',
      'If a landlord threatens illegal forced eviction or cuts utilities, send a written notice and file an application before the Rent Controller or seek police protection against illegal dispossession.',
      'If a landlord seeks eviction for unpaid rent or personal bona fide need, file an ejectment petition before the Rent Controller under Section 13.',
      'Always pay rent through bank transfer or signed receipts so payment proof is undeniable.',
    ],
    requiredDocuments: [
      'Written Tenancy / Rent Agreement',
      'Police Tenant Registration slip',
      'Rent payment receipts or bank transfer statements',
      'CNIC copies of landlord and tenant',
    ],
    officialUrl: 'https://kpcode.kp.gov.pk/',
    verifiedDate: '2026-01-15',
    keywords: ['rent', 'tenant', 'landlord', 'eviction', 'kiraya', 'house rent', 'shop'],
  },
  {
    codeId: 'KP-SUCCESSION-ACT-2021',
    domain: 'inheritance_succession',
    sourceDatabase: 'KP Code',
    sourceAuthority: 'NADRA Succession Facilitation Unit (succession.nadra.gov.pk)',
    actTitle: 'Khyber Pakhtunkhwa Letters of Administration and Succession Certificates Act, 2021',
    sectionRef: 'Sections 3, 5 & 6 (NADRA Succession Facilitation Unit)',
    jurisdiction: 'Khyber Pakhtunkhwa',
    authorityName: 'NADRA Succession Facilitation Unit (SFU)',
    authorityAddressGuidance:
      'Designated NADRA Succession Facilitation Unit in KP (e.g., Peshawar, Abbottabad, Swat, Mardan) for uncontested inheritance cases.',
    authorityContact: 'NADRA Helpline: 1777 | +92 51 111 786 100 | csd@nadra.gov.pk',
    authorityHours: 'Monday–Friday during SFU working hours',
    summary:
      'Allows legal heirs in Khyber Pakhtunkhwa to obtain Succession Certificates (for bank accounts/shares) and Letters of Administration (for immovable property) rapidly through NADRA Succession Facilitation Units within ~15–30 days when there is no dispute among heirs.',
    procedureSteps: [
      'Verify that all legal heirs agree on the inheritance distribution (if contested, proceed to Civil Court under the Succession Act 1925).',
      'Obtain the deceased’s Union Council Death Certificate and a NADRA Family Registration Certificate (FRC) listing all legal heirs.',
      'Visit a NADRA Succession Facilitation Unit (SFU) with one applicant heir to submit the asset details (bank accounts, property Fard/Registry) and list of heirs.',
      'NADRA publishes a public notice in newspapers/portal (14-day objection window) and captures biometric verification from all legal heirs (including overseas heirs via NADRA centers/embassies).',
      'If no objection is filed, NADRA issues the official Succession Certificate / Letter of Administration.',
    ],
    requiredDocuments: [
      'Original Death Certificate of the deceased (Union Council / NADRA)',
      'Deceased’s cancelled CNIC and NADRA Family Registration Certificate (FRC)',
      'CNIC copies of all legal heirs',
      'Bank account statements / property ownership documents (Fard, Registry, Vehicle Book)',
    ],
    officialUrl: 'https://succession.nadra.gov.pk/',
    verifiedDate: '2026-01-15',
    lastReviewedAt: '2026-12-21',
    contentVersion: 2,
    keywords: ['inheritance', 'wirasat', 'succession certificate', 'letter of administration', 'deceased', 'heirs', 'nadra sfu'],
  },
  {
    codeId: 'PK-SUCCESSION-1925-S372',
    domain: 'inheritance_succession',
    sourceDatabase: 'Pakistan Code',
    actTitle: 'Succession Act, 1925',
    sectionRef: 'Section 372 (Contested Succession & Civil Court)',
    jurisdiction: 'Federal / National',
    authorityName: 'Senior Civil Judge / District Judge Court',
    authorityAddressGuidance:
      'Civil Courts at District Headquarters where the deceased resided or where property is located.',
    authorityContact: 'District Bar Free Legal Aid Committee',
    authorityHours: 'Monday–Saturday, Court Hours 08:30 AM – 02:30 PM',
    summary:
      'Applies whenever an inheritance matter involves a dispute among legal heirs, missing/uncooperative heirs, or complex estate claims that cannot be resolved via NADRA’s uncontested Succession Facilitation Unit.',
    procedureSteps: [
      'Compile a complete family tree (Shajra-e-Nasab) and list of all movable and immovable assets.',
      'File a Succession Petition under Section 372 before the Senior Civil Judge / District Judge (or a civil suit for partition/declaration of legal share).',
      'The court issues notices to all heirs and publishes a proclamation in a local newspaper.',
      'Present evidence/witnesses (including Patwari record for land or bank balance certificates) to obtain the Court Decree / Succession Certificate.',
    ],
    requiredDocuments: [
      'Union Council Death Certificate and NADRA FRC',
      'CNIC copies of petitioner and witnesses',
      'Asset proofs (Bank balance certificate, Fard Jamabandi, vehicle documents)',
    ],
    officialUrl: 'https://pakistancode.gov.pk/',
    verifiedDate: '2026-01-15',
    keywords: ['disputed inheritance', 'civil court', 'succession 1925', 'section 372', 'property share', 'sister share'],
  },
  {
    codeId: 'PK-PPC-320-337G',
    domain: 'accidents_traffic',
    sourceDatabase: 'Pakistan Code',
    actTitle: 'Pakistan Penal Code (PPC), 1860 (Traffic Injuries & Fatalities)',
    sectionRef: 'Sections 279, 320 & 337-G',
    jurisdiction: 'Federal / National',
    authorityName: 'Local Police Station, Traffic Police & Government Hospital (MLC)',
    authorityAddressGuidance:
      'Nearest Police Station having jurisdiction over the accident site and the District Headquarters (DHQ) / Tehsil Headquarters (THQ) Government Hospital.',
    authorityContact: 'Police: 15 | Rescue: 1122 | Motorway Police: 130',
    authorityHours: '24/7 Emergency Services',
    summary:
      'Covers rash and negligent driving causing injury (Section 337-G) or death (Section 320). Requires immediate emergency care, Police reporting, and a Medico-Legal Certificate (MLC) from a government hospital for legal prosecution or insurance/Diyat claims.',
    procedureSteps: [
      'Call Rescue 1122 for medical emergency and Police 15 (or Motorway Police 130 if on a Motorway/National Highway) immediately.',
      'Record vehicle registration numbers, driver details if safe, and contact details of any eyewitnesses.',
      'Ensure injured persons are examined at a Government Hospital (THQ/DHQ) and obtain an official Medico-Legal Certificate (MLC) via the police docket.',
      'File a formal application at the concerned Police Station to register an FIR under Sections 279 / 337-G / 320 PPC.',
    ],
    requiredDocuments: [
      'Victim / complainant CNIC',
      'Official Medico-Legal Certificate (MLC) / Post-mortem report from Government Hospital',
      'Vehicle registration number, photos of accident scene, and witness details',
    ],
    officialUrl: 'https://pakistancode.gov.pk/',
    verifiedDate: '2026-01-15',
    keywords: ['accident', 'traffic', 'hit and run', 'mlc', '1122', 'motorway', '130', 'rash driving', 'injury'],
  },
  {
    codeId: 'KP-MVO-1965-TRAFFIC',
    domain: 'accidents_traffic',
    sourceDatabase: 'KP Police',
    sourceAuthority: 'Khyber Pakhtunkhwa Traffic Police (ptpkp.gov.pk)',
    actTitle: 'Provincial Motor Vehicles Ordinance, 1965 & KP Traffic Rules',
    sectionRef: 'Traffic Citations, Licence Verification & E-Challan',
    jurisdiction: 'Khyber Pakhtunkhwa',
    authorityName: 'KP Traffic Police Office / Traffic Magistrate Court',
    authorityAddressGuidance:
      'District Traffic Police Headquarters (e.g., Chitral / Peshawar Traffic Wardens Office) or Traffic Magistrate Court.',
    authorityContact: 'KP Traffic Helpline: 1915 | Police 15',
    authorityHours: 'Helpline 1915; Traffic offices Mon–Sat 09:00 AM – 04:00 PM',
    summary:
      'Governs driving licences, traffic violations, impounded vehicles, and contesting disputed traffic challans in Khyber Pakhtunkhwa.',
    procedureSteps: [
      'Inspect the official traffic challan slip or e-challan ticket for the exact section cited and fine amount.',
      'If paying the fine: Deposit the challan amount at the designated bank branch, mobile wallet app, or KP Traffic Police kiosk and retain the paid receipt to retrieve impounded documents/vehicle.',
      'If contesting an unjust challan or seeking release of an impounded vehicle: Appear before the District Traffic Magistrate with vehicle registration, valid driving licence, and challan copy.',
    ],
    requiredDocuments: [
      'Original Driving Licence and CNIC',
      'Vehicle Registration Book / Smart Card',
      'Copy of Traffic Challan / Impoundment Memo',
    ],
    officialUrl: 'https://ptpkp.gov.pk/',
    verifiedDate: '2026-01-15',
    lastReviewedAt: '2026-12-21',
    contentVersion: 2,
    keywords: ['challan', 'traffic police', 'licence', 'impounded', '1915', 'kp traffic', 'fine'],
  },
  {
    codeId: 'PK-CRPC-1898-S154',
    domain: 'police_fir',
    sourceDatabase: 'Pakistan Code',
    sourceAuthority: 'Khyber Pakhtunkhwa Police / PAS (kppolice.gov.pk)',
    actTitle: 'Code of Criminal Procedure (CrPC), 1898',
    sectionRef: 'Section 154 (Registration of FIR for Cognizable Offences)',
    jurisdiction: 'Federal / National',
    authorityName: 'Concerned Police Station (Station House Officer - SHO) / Police Assistance Line',
    authorityAddressGuidance:
      'Police Station in whose territorial jurisdiction the crime occurred (or nearest Police Khidmat Markaz / District Police Officer Complaint Cell).',
    authorityContact: 'Police Emergency: 15 | KP Police Access Service (PAS): 0800-00400 | SMS: 0315-9007777 | pas@kppolice.gov.pk',
    authorityHours: 'Police Stations operate 24/7',
    summary:
      'Under Section 154 CrPC, the Officer In-Charge of a Police Station (SHO) is legally bound to enter every report of a cognizable offence into the FIR register, read it over to the complainant, and provide a free signed copy.',
    procedureSteps: [
      'Write a clear, factual application addressed to the SHO of the concerned Police Station stating date, time, place, persons involved (if known), and what happened.',
      'Submit the application in person at the Police Station Front Desk and ask for a signed receiving diary number (or report via KP Police Access Service if delayed).',
      'Once the FIR is registered, carefully read the Urdu/English FIR text before signing to ensure all facts are accurate.',
      'Collect your free signed copy of the FIR immediately (Section 154 entitles the informant to a copy free of cost).',
    ],
    requiredDocuments: [
      'Written signed application addressed to the SHO',
      'Complainant CNIC copy',
      'Any supporting evidence (photos, medical slip, stolen item IMEI/serial numbers, witness names)',
    ],
    officialUrl: 'https://pakistancode.gov.pk/',
    verifiedDate: '2026-01-15',
    lastReviewedAt: '2026-12-21',
    contentVersion: 2,
    keywords: ['fir', 'police', 'sho', 'theft', 'robbery', 'assault', 'section 154', 'crpc', 'complaint'],
  },
  {
    codeId: 'PK-CRPC-1898-S22A',
    domain: 'police_fir',
    sourceDatabase: 'Pakistan Code',
    sourceAuthority: 'Khyber Pakhtunkhwa Police / PAS (kppolice.gov.pk)',
    actTitle: 'Code of Criminal Procedure (CrPC), 1898',
    sectionRef: 'Section 22-A (6) & 22-B (Ex-Officio Justice of Peace Remedy)',
    jurisdiction: 'Federal / National',
    authorityName: 'District & Sessions Judge (Ex-Officio Justice of Peace) & District Police Officer (DPO)',
    authorityAddressGuidance:
      'District Police Officer (DPO) Complaint Cell or Court of the Additional Sessions Judge / Ex-Officio Justice of Peace at District Judicial Complex.',
    authorityContact: 'KP Police Access Service (PAS): 0800-00400 | pas@kppolice.gov.pk | District Bar Free Legal Aid Desk',
    authorityHours: 'DPO Office Mon–Sat 09:00 AM – 04:00 PM; Sessions Court 08:30 AM – 02:30 PM',
    summary:
      'If a Police Station refuses or delays registering an FIR for a cognizable offence, citizens can escalate to the DPO Complaint Cell or file a petition under Section 22-A(6) CrPC before the Sessions Judge / Ex-Officio Justice of Peace for a court order directing FIR registration.',
    procedureSteps: [
      'Keep proof that you already approached the local Police Station (dated receiving slip from Front Desk or KP Police Access Service complaint number).',
      'Escalate first to the District Police Officer (DPO) / SP Complaint Cell with your stamped application.',
      'If the police still fail to register the FIR, file a simple petition under Section 22-A(6) CrPC before the Sessions Judge (Ex-Officio Justice of Peace).',
      'The Court calls for police comments and, if a cognizable offence is disclosed, orders the SHO to register the FIR.',
    ],
    requiredDocuments: [
      'Copy of original written application submitted to the SHO with receiving stamp/diary number',
      'Complainant CNIC copy',
      'Proof of escalation to DPO / Police Helpline complaint ID (if any)',
      'Supporting evidence (medical report, video, witness affidavits)',
    ],
    officialUrl: 'https://pakistancode.gov.pk/',
    verifiedDate: '2026-01-15',
    lastReviewedAt: '2026-12-21',
    contentVersion: 2,
    keywords: ['police refused fir', 'sho refused', '22-a', '22a', 'justice of peace', 'sessions judge', 'dpo'],
  },
  {
    codeId: 'KP-POLICE-ACT-2017-DRC',
    domain: 'police_fir',
    sourceDatabase: 'KP Code',
    sourceAuthority: 'Khyber Pakhtunkhwa Police / PAS (kppolice.gov.pk)',
    actTitle: 'Khyber Pakhtunkhwa Police Act, 2017',
    sectionRef: 'Section 73 (Dispute Resolution Councils — DRC)',
    jurisdiction: 'Khyber Pakhtunkhwa',
    authorityName: 'Dispute Resolution Council (DRC) at District/Sub-Division Police Office',
    authorityAddressGuidance:
      'DRC Office at District Police Lines or Sub-Divisional Police Officer (SDPO) compound (e.g., DRC Chitral, Drosh, Peshawar).',
    authorityContact: 'District Police Office | KP Police Access Service (PAS): 0800-00400 | pas@kppolice.gov.pk',
    authorityHours: 'Monday–Saturday during District DRC session hours',
    summary:
      'In Khyber Pakhtunkhwa, Dispute Resolution Councils (DRCs) offer free, community-led amicable mediation and fact-finding for petty non-cognizable civil, neighbourhood, debt, or family disputes without expensive litigation.',
    procedureSteps: [
      'Submit a brief written application to the local Police Station or directly to the District DRC Secretary describing the dispute.',
      'Both parties are invited voluntarily before a neutral panel of respected community elders/members.',
      'Note: DRCs are strictly voluntary mediation bodies—criminal offences (assault, domestic violence, theft) still require an FIR, not forced compromise.',
      'If both parties reach a mutual settlement, it is recorded in writing by the DRC.',
    ],
    requiredDocuments: [
      'Written application summarizing the dispute',
      'Applicant CNIC copy',
      'Supporting agreements, receipts, or community witnesses (if applicable)',
    ],
    officialUrl: 'https://kpcode.kp.gov.pk/',
    verifiedDate: '2026-01-15',
    lastReviewedAt: '2026-12-21',
    contentVersion: 2,
    keywords: ['drc', 'dispute resolution council', 'mediation', 'compromise', 'kp police', 'chitral', 'neighbourhood dispute'],
  },
];

export const OFFICIAL_LEGAL_PROVISIONS: OfficialLegalProvisionSeed[] =
  RAW_LEGAL_PROVISIONS.map(buildSeed);

export const LEGAL_AID_DIRECTORY: LegalAidContact[] = [
  {
    id: 'aid-police-15',
    name: 'Police Emergency Response',
    coverage: 'All Pakistan & KP',
    phone: '15',
    category: 'Emergency',
    services: 'Immediate police dispatch, crime reporting, missing persons',
  },
  {
    id: 'aid-rescue-1122',
    name: 'Rescue 1122 Emergency Service',
    coverage: 'Khyber Pakhtunkhwa & Punjab',
    phone: '1122',
    category: 'Emergency',
    services: 'Road accident ambulance, fire, disaster rescue',
  },
  {
    id: 'aid-nccia-1799',
    name: 'National Cyber Crime Investigation Agency (NCCIA)',
    coverage: 'National (Pakistan)',
    phone: '1799',
    category: 'National',
    services:
      'Online harassment, blackmail, digital fraud, fake accounts (complaint.nccia.gov.pk | helpdesk@nccia.gov.pk)',
    address: 'NCCIA Regional Cyber Crime Reporting Centre (formerly FIA Cyber Crime Wing)',
  },
  {
    id: 'aid-mohr-1099',
    name: 'Ministry of Human Rights Legal Helpline',
    coverage: 'National (Pakistan)',
    phone: '1099',
    category: 'National',
    services: 'Free legal advice, human rights violations, Zainab Alert / ZARRA referrals',
  },
  {
    id: 'aid-cpwc-1121',
    name: 'KP Child Protection & Welfare Commission Helpline',
    coverage: 'Khyber Pakhtunkhwa',
    phone: '1121',
    category: 'KP & Chitral',
    services: 'Child abuse, neglect, child labour rescue & Child Protection Units (kpcpwc.gov.pk)',
  },
  {
    id: 'aid-kp-bolo-0800-22227',
    name: 'KP Bolo Helpline (Social Welfare Dept, Govt of KP)',
    coverage: 'Khyber Pakhtunkhwa',
    phone: '0800-22227',
    category: 'KP & Chitral',
    services:
      '24/7 toll-free KP government helpline for GBV, domestic violence (KP Act 2021 s.11(a)), and persons with disabilities: counselling, legal aid & shelter/police referral (swkpk.gov.pk)',
  },
  {
    id: 'aid-madadgar-1098',
    name: 'Madadgar National Helpline (LHRLA — NGO)',
    coverage: 'National (Pakistan)',
    phone: '1098',
    category: 'National',
    services:
      '24/7 toll-free NGO-operated helpline (Lawyers for Human Rights and Legal Aid) for women and children: crisis counselling, legal aid & referral (distinct from KP Bolo 0800-22227)',
  },
  {
    id: 'aid-kp-pas',
    name: 'KP Police Access Service (PAS)',
    coverage: 'Khyber Pakhtunkhwa',
    phone: '0800-00400',
    category: 'KP & Chitral',
    services:
      'Automated complaint management & FIR escalation (SMS: 0315-9007777 | pas@kppolice.gov.pk | pas.kppolice.gov.pk)',
  },
  {
    id: 'aid-chitral-dlec',
    name: 'District Legal Empowerment Committee (DLEC) — Chitral',
    coverage: 'Lower & Upper Chitral (KP)',
    phone: 'Unavailable (Visit District Judicial Complex)',
    category: 'KP & Chitral',
    services: 'Free state-funded legal aid for indigent citizens in Civil, Family & Criminal cases',
    address: 'Office of the District & Sessions Judge, Judicial Complex Chitral',
  },
  {
    id: 'aid-chitral-bar',
    name: 'Chitral Bar Association Free Legal Aid Desk',
    coverage: 'Lower & Upper Chitral (KP)',
    phone: 'Unavailable (In-person desk at Bar Room)',
    category: 'KP & Chitral',
    services: 'Pro-bono lawyer referrals for vulnerable citizens, women, and minorities',
    address: 'Bar Room, District Courts Chitral',
  },
  {
    id: 'aid-nadra-1777',
    name: 'NADRA Citizens Helpline',
    coverage: 'National (Pakistan)',
    phone: '1777',
    category: 'National',
    services:
      'CNIC tracking, B-Form, FRC, and Succession Facilitation Unit (+92 51 111 786 100 | csd@nadra.gov.pk | succession.nadra.gov.pk)',
  },
];
