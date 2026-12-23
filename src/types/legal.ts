export type AppLanguage = 'en' | 'ur' | 'roman';

export type LegalDomainId =
  | 'identity_docs'
  | 'family_marriage'
  | 'child_protection'
  | 'harassment_protection'
  | 'fraud_cybercrime'
  | 'land_property'
  | 'inheritance_succession'
  | 'accidents_traffic'
  | 'police_fir';

export type VerificationStatus = 'Verified' | 'Unavailable';

export type SafetySignalLevel = 'none' | 'elevated_threat' | 'urgent';

export type EvidenceTier =
  | 'verified_source'
  | 'official_reference_pending_review'
  | 'external_official_reference'
  | 'unverified_ai_guidance'
  | 'unavailable';

export type SourceOrigin = 'internal_kb' | 'external_official_search';

export type ReviewStatus = 'pending_review' | 'approved' | 'rejected' | 'deprecated';

export type AmendmentStatus =
  | 'unverified'
  | 'original_in_force'
  | 'amended'
  | 'superseded'
  | 'repealed';

export interface ClarificationQuestion {
  id: string;
  question: string;
  options: string[];
  required: boolean;
}

export interface ClarificationQA {
  id: string;
  question: string;
  answer: string;
}

export interface ExternalOfficialReference {
  id: string;
  title: string;
  officialUrl: string;
  domain: string;
  snippet: string;
  retrievedAt: string;
  sourceOrigin: 'external_official_search';
  evidenceTier: 'external_official_reference';
  reviewStatus: 'pending_review';
}

export interface LegalCitation {
  codeId: string;
  sourceDatabase: string;
  sourceAuthority?: string;
  sourceOrigin?: SourceOrigin;
  evidenceTier?: EvidenceTier;
  actTitle: string;
  sectionRef: string;
  jurisdiction: string;
  officialUrl: string;
  publicationDate?: string | null;
  amendmentStatus?: AmendmentStatus;
  verifiedDate: string;
  lastReviewedAt?: string | null;
  retrievedAt?: string | null;
  reviewStatus?: ReviewStatus;
  contentVersion?: number;
  contentHash?: string | null;
  verificationStatus: VerificationStatus;
  excerpt: string;
}

export interface RoadmapStep {
  stepNumber: number;
  title: string;
  description: string;
  estimatedTime: string;
  officeOrPortal: string;
  verificationStatus: VerificationStatus;
  evidenceTier?: EvidenceTier;
  citationCodeId?: string;
  supportingExcerpt?: string;
  unverifiedReasons?: string[];
}

export interface RequiredDocumentItem {
  id: string;
  name: string;
  details: string;
  mandatory: boolean;
  verificationStatus: VerificationStatus;
  evidenceTier?: EvidenceTier;
  citationCodeId?: string;
  unverifiedReasons?: string[];
}

export interface AuthorityDetails {
  departmentName: string;
  officeLevel: string;
  addressGuidance: string;
  contactNumber: string;
  officeHours: string;
  portalUrl: string;
  verificationStatus: VerificationStatus;
  evidenceTier?: EvidenceTier;
  sourceCodeId?: string;
}

export interface LegalAidContact {
  id: string;
  name: string;
  coverage: string;
  phone: string;
  category: 'Emergency' | 'KP & Chitral' | 'National';
  services: string;
  address?: string;
}

export interface UnverifiedNotice {
  topic: string;
  reason: string;
  status: 'Unavailable';
}

export interface RoadmapPayload {
  summaryTitle: string;
  plainLanguageSummary: string;
  domain: LegalDomainId;
  domainLabel: string;
  jurisdiction: string;
  district: string;
  urgency: 'Routine' | 'Priority' | 'Urgent';
  safetyLevel?: SafetySignalLevel;
  safetyReasons?: string[];
  safetyGuidance?: string[];
  disclaimer: string;
  overallVerification: VerificationStatus;
  overallEvidenceTier?: EvidenceTier;
  authority: AuthorityDetails;
  steps: RoadmapStep[];
  documents: RequiredDocumentItem[];
  citations: LegalCitation[];
  externalReferences?: ExternalOfficialReference[];
  unavailableClaims: UnverifiedNotice[];
  legalAidContacts: LegalAidContact[];
  clarificationContext?: ClarificationQA[];
  researchGapReasons?: string[];
  agentTrace: {
    classifierDomain: LegalDomainId;
    retrievedProvisionCount: number;
    usedCitationCount?: number;
    verifiedCitationCount: number;
    externalReferenceCount?: number;
    externalSearchTriggered?: boolean;
    strippedUnverifiedCount: number;
    safetyLevel?: SafetySignalLevel;
  };
}

export interface NavigateResponse {
  status: 'clarification_needed' | 'roadmap_ready';
  domain: LegalDomainId;
  urgency?: 'Routine' | 'Priority' | 'Urgent';
  safetyLevel?: SafetySignalLevel;
  safetyReasons?: string[];
  safetyGuidance?: string[];
  urgentContacts?: LegalAidContact[];
  clarifications?: ClarificationQuestion[];
  roadmap?: RoadmapPayload;
  savedRoadmapId?: number;
}

export interface SavedRoadmapRecord {
  id: number;
  title: string;
  queryText: string;
  language: AppLanguage;
  province: string;
  district: string;
  domain: LegalDomainId;
  clarifications: Record<string, string> | null;
  roadmapJson: RoadmapPayload;
  checkedDocuments: string[];
  completedSteps: number[];
  createdAt: string;
  updatedAt: string;
}
