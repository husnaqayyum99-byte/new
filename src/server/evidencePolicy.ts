import type {
  AuthorityDetails,
  ClarificationQA,
  EvidenceTier,
  LegalAidContact,
  LegalCitation,
  LegalDomainId,
  RequiredDocumentItem,
  ReviewStatus,
  RoadmapStep,
  SafetySignalLevel,
  SourceOrigin,
  UnverifiedNotice,
  VerificationStatus,
} from '../types/legal.ts';
import type { OfficialLegalProvisionSeed } from './kbProvenance.ts';

export type RetrievableProvision = OfficialLegalProvisionSeed & {
  embedding?: number[] | null;
};

/**
 * Only human-approved internal KB records may receive the 'verified_source' tier.
 * Pending-review records, external web lookups, and unbacked AI text never earn 'Verified'.
 */
export function classifyEvidenceTier(params: {
  sourceOrigin: SourceOrigin;
  reviewStatus?: ReviewStatus | null;
  hasCitationMatch?: boolean;
  hasUnsupportedClaims?: boolean;
}): EvidenceTier {
  if (params.hasUnsupportedClaims) {
    return 'unverified_ai_guidance';
  }
  if (params.sourceOrigin === 'external_official_search') {
    return params.hasCitationMatch === false
      ? 'unverified_ai_guidance'
      : 'external_official_reference';
  }
  if (params.hasCitationMatch === false) {
    return 'unavailable';
  }
  if (params.reviewStatus === 'approved') {
    return 'verified_source';
  }
  if (params.reviewStatus === 'rejected' || params.reviewStatus === 'deprecated') {
    return 'unavailable';
  }
  return 'official_reference_pending_review';
}

/**
 * Backward-compatible binary status for legacy saved roadmaps and clients.
 * Strictly returns 'Verified' ONLY for human-approved internal records.
 */
export function toLegacyVerificationStatus(tier: EvidenceTier): VerificationStatus {
  return tier === 'verified_source' ? 'Verified' : 'Unavailable';
}

const KP_PROVINCE_ALIASES = new Set([
  'khyber pakhtunkhwa',
  'kp',
  'kpk',
  'khyber-pakhtunkhwa',
  'nwfp',
]);

const KP_DISTRICT_HINTS = [
  'chitral',
  'drosh',
  'booni',
  'peshawar',
  'swat',
  'mardan',
  'abbottabad',
  'mansehra',
  'kohat',
  'bannu',
  'dera ismail khan',
  'd.i. khan',
  'nowshera',
  'charsadda',
  'haripur',
  'swabi',
  'dir',
  'malakand',
  'buner',
  'shangla',
  'kohistan',
  'battagram',
  'hangu',
  'karak',
  'lakki marwat',
  'tank',
  'kurram',
  'orakzai',
  'waziristan',
  'khyber',
  'mohmand',
  'bajaur',
];

export function isKpJurisdiction(province?: string | null, district?: string | null): boolean {
  const normProvince = (province ?? '').trim().toLowerCase();
  if (normProvince) {
    if (KP_PROVINCE_ALIASES.has(normProvince)) return true;
    if (normProvince.includes('khyber') || normProvince.includes('pakhtunkhwa')) return true;
    // Any explicit non-KP province (Punjab, Sindh, Balochistan, ICT, GB, AJK) must stay non-KP
    // even if a leftover default district string like "Chitral" was not cleared by the client.
    return false;
  }

  const normDistrict = (district ?? '').trim().toLowerCase();
  return KP_DISTRICT_HINTS.some((hint) => normDistrict.includes(hint));
}

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'that',
  'this',
  'from',
  'have',
  'has',
  'was',
  'were',
  'are',
  'not',
  'but',
  'what',
  'when',
  'where',
  'who',
  'how',
  'can',
  'will',
  'want',
  'need',
  'please',
  'help',
  'tell',
  'about',
  'mera',
  'meri',
  'mere',
  'mein',
  'hain',
  'hai',
  'tha',
  'thi',
  'aur',
  'kay',
  'key',
  'kiya',
  'kya',
  'home',
  'want',
  'make',
  'get',
  'did',
  'does',
]);

/**
 * Unicode-aware tokenizer supporting English, Roman Urdu, and Urdu script tokens.
 */
export function tokenizeMultilingual(text: string): string[] {
  if (!text) return [];
  return Array.from(
    new Set(
      text
        .toLowerCase()
        .split(/[^\p{L}\p{N}]+/u)
        .map((t) => t.trim())
        .filter((t) => {
          if (!t || STOP_WORDS.has(t)) return false;
          // Require length >= 3 for plain ASCII words to avoid noisy short tokens like "do", "at", "my",
          // while allowing 2-char Urdu/numeric legal tokens (e.g. "15", "42", "خط").
          const isPlainAsciiWord = /^[a-z]+$/.test(t);
          return isPlainAsciiWord ? t.length >= 3 : t.length >= 2;
        }),
    ),
  );
}

function cosineSimilarity(a: number[], b: number[]): number {
  if (!a.length || !b.length || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export interface ScoredProvision {
  provision: OfficialLegalProvisionSeed;
  score: number;
  domainMatch: boolean;
  keywordMatches: number;
  vectorScore: number | null;
}

export interface FilterProvisionsResult {
  matches: ScoredProvision[];
  topScore: number;
  excludedByJurisdiction: number;
  excludedByReviewStatus: number;
  excludedByRelevance: number;
  provincialCoverageGap: boolean;
  isKpUser: boolean;
}

export const DEFAULT_MIN_SAME_DOMAIN_SCORE = 0.25;
export const DEFAULT_MIN_CROSS_DOMAIN_SCORE = 0.55;
export const DEFAULT_MIN_KEYWORD_ONLY_SAME_DOMAIN_SCORE = 0.16;

const GENERIC_CROSS_DOMAIN_TERMS = new Set([
  'police',
  'fir',
  'section',
  'register',
  'registered',
  'registration',
  'submit',
  'written',
  'application',
  'office',
  'copy',
  'court',
  'case',
  'complaint',
  'report',
  'act',
  'law',
  'cnic',
  'free',
  'district',
  'local',
  'national',
  'pakistan',
  'file',
  'order',
  'code',
  'refused',
]);

/**
 * Filters and scores internal KB provisions by jurisdiction, review status, and relevance.
 *
 * IMPORTANT (Phase 2 rule):
 * Provisions tagged jurisdiction === 'Khyber Pakhtunkhwa' (including mixed Federal/KP records
 * PK-FCA-1964-S5, PK-HARASSMENT-2010-S8, and PK-PPC-420-FRAUD) are strictly treated as
 * KP-specific and excluded for non-KP users until split/updated in a separate reviewed KB pass.
 */
export function filterAndScoreProvisions(
  provisions: RetrievableProvision[],
  params: {
    enrichedQuery: string;
    domain: LegalDomainId;
    province: string;
    district?: string;
    queryVector?: number[] | null;
    maxResults?: number;
  },
): FilterProvisionsResult {
  const isKpUser = isKpJurisdiction(params.province, params.district);
  const queryTerms = tokenizeMultilingual(params.enrichedQuery);
  const maxResults = params.maxResults ?? 4;

  let excludedByJurisdiction = 0;
  let excludedByReviewStatus = 0;
  let excludedByRelevance = 0;
  let provincialDomainCandidateExcluded = false;

  const scored: ScoredProvision[] = [];

  for (const prov of provisions) {
    if (prov.reviewStatus === 'rejected' || prov.reviewStatus === 'deprecated') {
      excludedByReviewStatus++;
      continue;
    }

    const isFederal = prov.jurisdiction === 'Federal / National';
    const isKpProvision = prov.jurisdiction === 'Khyber Pakhtunkhwa';

    if (!isFederal && !(isKpProvision && isKpUser)) {
      excludedByJurisdiction++;
      if (prov.domain === params.domain) {
        provincialDomainCandidateExcluded = true;
      }
      continue;
    }

    const domainMatch = prov.domain === params.domain;
    const haystackText = [
      prov.actTitle,
      prov.sectionRef,
      prov.summary,
      prov.authorityName,
      prov.keywords.join(' '),
    ].join(' ');
    const haystackTokens = new Set(tokenizeMultilingual(haystackText));
    const haystackLower = haystackText.toLowerCase();

    let keywordMatches = 0;
    for (const term of queryTerms) {
      // Exclude generic legal/procedural terms consistently for both same-domain and cross-domain scoring.
      if (GENERIC_CROSS_DOMAIN_TERMS.has(term)) continue;
      if (haystackTokens.has(term) || (term.length >= 4 && haystackLower.includes(term))) {
        keywordMatches++;
      }
    }

    const hasVector = Boolean(
      params.queryVector && Array.isArray(prov.embedding) && prov.embedding.length > 0,
    );
    const vectorScore = hasVector
      ? cosineSimilarity(params.queryVector!, prov.embedding!)
      : null;

    // Require genuine topical overlap — domain membership or generic procedural words are never enough.
    const keywordScore = Math.min(0.65, keywordMatches * 0.12);
    const semanticScore = vectorScore !== null ? Math.max(0, vectorScore) * 0.65 : keywordScore;
    const domainBonus = domainMatch ? 0.3 : 0;
    const totalScore = Number((domainBonus + semanticScore).toFixed(4));

    const hasStrongEvidence = hasVector
      ? semanticScore >= (domainMatch ? 0.22 : 0.55)
      : domainMatch
        ? keywordMatches >= 1
        : keywordMatches >= 4;

    const minThreshold = domainMatch
      ? hasVector
        ? DEFAULT_MIN_SAME_DOMAIN_SCORE
        : DEFAULT_MIN_KEYWORD_ONLY_SAME_DOMAIN_SCORE
      : DEFAULT_MIN_CROSS_DOMAIN_SCORE;

    if (!hasStrongEvidence || totalScore < minThreshold) {
      excludedByRelevance++;
      continue;
    }

    const { embedding: _embedding, ...cleanProvision } = prov;
    scored.push({
      provision: cleanProvision,
      score: totalScore,
      domainMatch,
      keywordMatches,
      vectorScore,
    });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return Number(b.domainMatch) - Number(a.domainMatch);
  });

  const matches = scored.slice(0, maxResults);
  const topScore = matches[0]?.score ?? 0;

  return {
    matches,
    topScore,
    excludedByJurisdiction,
    excludedByReviewStatus,
    excludedByRelevance,
    provincialCoverageGap: !isKpUser && provincialDomainCandidateExcluded,
    isKpUser,
  };
}

/**
 * Preserves the original user query verbatim together with any clean summary
 * and full clarification question+answer pairs (never dropping question text).
 */
export function buildEnrichedQuery(params: {
  queryText: string;
  cleanSummary?: string | null;
  clarificationQA?: ClarificationQA[];
  clarifications?: Record<string, string>;
}): string {
  const parts: string[] = [];
  const original = params.queryText.trim();
  if (original) parts.push(original);

  const summary = params.cleanSummary?.trim();
  if (summary && summary.toLowerCase() !== original.toLowerCase()) {
    parts.push(`Summary: ${summary}`);
  }

  const qaLines: string[] = [];
  const seenIds = new Set<string>();

  if (Array.isArray(params.clarificationQA)) {
    for (const item of params.clarificationQA) {
      const answer = item.answer?.trim();
      const question = item.question?.trim();
      if (!answer) continue;
      seenIds.add(item.id);
      qaLines.push(question ? `Q: ${question} A: ${answer}` : `${item.id}: ${answer}`);
    }
  }

  if (params.clarifications) {
    for (const [key, value] of Object.entries(params.clarifications)) {
      if (seenIds.has(key)) continue;
      const answer = typeof value === 'string' ? value.trim() : '';
      if (!answer) continue;
      qaLines.push(`${key}: ${answer}`);
    }
  }

  if (qaLines.length > 0) {
    parts.push(`Clarifications: ${qaLines.join(' | ')}`);
  }

  return parts.join('\n');
}

const URGENT_SAFETY_PATTERNS: Array<{ reason: string; pattern: RegExp }> = [
  {
    reason: 'missing_child_or_minor_danger',
    pattern:
      /\b(missing child|abduct\w*|kidnap\w*|child abuse|child beaten|minor in danger|bacha gum|bachay ko mara|bachi gum|laapata bacha)\b|\b(?:child|son|daughter|kid|minor|boy|girl)\b.{0,25}\b(?:missing|abducted|kidnapped|disappeared)\b|\b(?:bacha|bachi|beta|beti)\b.{0,20}\b(?:gum|laapata|aghwa)\b|بچہ گم|لاپتہ بچہ|بچے کو مارا|اغوا/i,
  },
  {
    reason: 'active_violence_or_domestic_danger',
    pattern:
      /\b(domestic violence|beat me|beating me|assault|attacked|stabbed|gun|weapon|kill me|death threat|threaten(?:ing|ed)? to kill|rape|sexual assault|tashaddud|jaan se mar|dhamki|maar peet|hamla)\b|تشدد|جان سے مار|دھمکی|مار پیٹ|حملہ|زیادتی/i,
  },
  {
    reason: 'ongoing_cyber_blackmail_or_extortion',
    pattern:
      /\b(blackmail(?:ing|ed)?|extort(?:ion|ing)?|leak(?:ing|ed)? (?:my )?(?:photos?|videos?)|sextortion|intimate photos?|tasveer leak|video leak|blac?kmail)\b|بلیک میل|تصاویر لیک|ویڈیو لیک/i,
  },
  {
    reason: 'severe_accident_or_medical_emergency',
    pattern:
      /\b(road accident|hit and run|car crash|serious injury|bleeding|hospital emergency|hadsa|zakhmi|accident)\b|حادثہ|زخمی|ہسپتال/i,
  },
  {
    reason: 'imminent_self_harm_crisis',
    pattern: /\b(suicide|self[- ]harm|kill myself|end my life|khudkushi)\b|خودکشی/i,
  },
];

const ONGOING_THREAT_PATTERNS: Array<{ reason: string; pattern: RegExp }> = [
  {
    reason: 'ongoing_threat_or_harassment',
    pattern:
      /\b(threaten(?:s|ed|ing)?\s+(?:me|us|him|her|them|my\s+family)|threatening\s+(?:messages?|texts?|calls?|emails?|dms?|voice\s+notes?)|repeatedly\s+threaten(?:s|ed|ing)?|keeps?\s+(?:sending\s+)?threaten(?:ing|s)|continuous\s+threats?|dhamki(?:yan|on)?\s+(?:de\s+raha|de\s+rahi|bhej|aa\s+rahi))\b|دھمکی\s*آمیز\s*پیغام|بار\s*بار\s*دھمکی|دھمکیاں\s*دے/i,
  },
  {
    reason: 'stalking_concern',
    pattern:
      /\b(?:am|is|are|was|were|been)\s+(?:being\s+)?stalk(?:ed|ing)\b|\bstalk(?:s|ed|ing)\s+(?:me|us|him|her|them|my\b)|\bcyber[- ]?stalk(?:ed|ing)\b|\brepeatedly\s+follow(?:s|ed|ing)\s+me\b|\b(?:peecha|picha)\s+kar\s+raha\b|پیچھا\s*کر\s*رہا|سائبر\s*اسٹاکنگ/i,
  },
];

const HYPOTHETICAL_OR_EDUCATIONAL_PATTERN =
  /\b(hypothetical(?:ly)?|academic|textbook|law\s+exam|exam\s+question|essay|research\s+paper|assignment|case\s+study|legal\s+definition|definition\s+of|define\s+(?:criminal\s+intimidation|stalking|harassment)|in\s+theory|for\s+study|for\s+(?:my|a)\s+class|suppose\s+someone)\b/i;

export type { SafetySignalLevel };

export interface UrgentSafetyResult {
  isUrgent: boolean;
  level: SafetySignalLevel;
  hasOngoingThreatOrHarassment: boolean;
  reasons: string[];
}

export function detectUrgentSafetySignals(
  queryText: string,
  clarificationText = '',
): UrgentSafetyResult {
  const combined = `${queryText}\n${clarificationText}`;
  const urgentReasons: string[] = [];

  for (const entry of URGENT_SAFETY_PATTERNS) {
    if (entry.pattern.test(combined)) {
      urgentReasons.push(entry.reason);
    }
  }

  const isHypotheticalOrEducational = HYPOTHETICAL_OR_EDUCATIONAL_PATTERN.test(combined);
  const ongoingReasons: string[] = [];

  if (!isHypotheticalOrEducational) {
    for (const entry of ONGOING_THREAT_PATTERNS) {
      if (entry.pattern.test(combined)) {
        ongoingReasons.push(entry.reason);
      }
    }
  }

  const isUrgent = urgentReasons.length > 0;
  const hasOngoingThreatOrHarassment = ongoingReasons.length > 0;
  const level: SafetySignalLevel = isUrgent
    ? 'urgent'
    : hasOngoingThreatOrHarassment
      ? 'elevated_threat'
      : 'none';

  return {
    isUrgent,
    level,
    hasOngoingThreatOrHarassment,
    reasons: [...urgentReasons, ...ongoingReasons],
  };
}

const DOMAIN_HELPLINE_PRIORITY: Record<LegalDomainId, string[]> = {
  fraud_cybercrime: ['aid-nccia-1799', 'aid-police-15', 'aid-kp-pas', 'aid-mohr-1099'],
  child_protection: ['aid-cpwc-1121', 'aid-police-15', 'aid-mohr-1099', 'aid-madadgar-1098'],
  harassment_protection: [
    'aid-kp-bolo-0800-22227',
    'aid-madadgar-1098',
    'aid-police-15',
    'aid-mohr-1099',
    'aid-nccia-1799',
  ],
  police_fir: ['aid-police-15', 'aid-kp-pas', 'aid-chitral-dlec', 'aid-chitral-bar'],
  accidents_traffic: ['aid-rescue-1122', 'aid-police-15', 'aid-kp-pas'],
  identity_docs: ['aid-nadra-1777', 'aid-chitral-dlec'],
  inheritance_succession: ['aid-nadra-1777', 'aid-chitral-dlec', 'aid-chitral-bar'],
  family_marriage: [
    'aid-kp-bolo-0800-22227',
    'aid-madadgar-1098',
    'aid-chitral-dlec',
    'aid-chitral-bar',
  ],
  land_property: ['aid-chitral-dlec', 'aid-chitral-bar', 'aid-kp-pas'],
};

/**
 * Selects jurisdiction-compatible, domain-prioritized helplines without merging
 * KP Police PAS (0800-00400), KP Bolo (0800-22227), and Madadgar (1098).
 */
export function selectRelevantHelplines(
  contacts: LegalAidContact[],
  params: {
    domain: LegalDomainId;
    province: string;
    district?: string;
    urgency: 'Routine' | 'Priority' | 'Urgent';
  },
): LegalAidContact[] {
  const isKp = isKpJurisdiction(params.province, params.district);
  const isChitral = (params.district ?? '').toLowerCase().includes('chitral');

  const eligible = contacts.filter((contact) => {
    if (contact.category === 'Emergency' || contact.category === 'National') return true;
    if (contact.category === 'KP & Chitral') {
      if (!isKp) return false;
      // Chitral-specific in-person desks should only appear for Chitral users (or when district is unspecified in KP).
      if (
        (contact.id === 'aid-chitral-dlec' || contact.id === 'aid-chitral-bar') &&
        params.district &&
        !isChitral
      ) {
        return false;
      }
      return true;
    }
    return false;
  });

  const priorityIds = DOMAIN_HELPLINE_PRIORITY[params.domain] ?? [];
  const rankMap = new Map(priorityIds.map((id, idx) => [id, idx]));

  return [...eligible].sort((a, b) => {
    const rankA = rankMap.has(a.id) ? rankMap.get(a.id)! : 100;
    const rankB = rankMap.has(b.id) ? rankMap.get(b.id)! : 100;
    if (rankA !== rankB) return rankA - rankB;

    if (params.urgency === 'Urgent') {
      const emA = a.category === 'Emergency' ? 0 : 1;
      const emB = b.category === 'Emergency' ? 0 : 1;
      if (emA !== emB) return emA - emB;
    }
    return 0;
  });
}

export interface DraftPlanForVerification {
  authority?: {
    departmentName?: string;
    officeLevel?: string;
    addressGuidance?: string;
    contactNumber?: string;
    officeHours?: string;
    portalUrl?: string;
  };
  steps: Array<{
    stepNumber: number;
    title: string;
    description: string;
    estimatedTime: string;
    officeOrPortal: string;
    citationCodeId: string;
  }>;
  documents: Array<{
    id: string;
    name: string;
    details: string;
    mandatory: boolean;
    sourceCodeId: string;
  }>;
  potentialUnverifiedDetails?: Array<{
    topic: string;
    reason: string;
  }>;
}

function normalizeDigits(text: string): string {
  return text.replace(/[\s\-(),]/g, '').toLowerCase();
}

function extractRupeeMentions(text: string): string[] {
  const matches = text.match(/(?:rs\.?|pkr)\s*[\d,]+(?:\.\d+)?/gi);
  return matches ? matches.map((m) => normalizeDigits(m.replace(/^(?:rs\.?|pkr)/i, ''))) : [];
}

function extractSectionNumbers(text: string): string[] {
  const matches = Array.from(text.matchAll(/\b(?:section|sec\.?|s\.)\s*(\d+[a-z\-]*)/gi));
  return matches.map((m) => m[1].toLowerCase());
}

function extractPhoneCandidates(text: string): string[] {
  // Matches Pakistani phone/helpline patterns like 0800-00400, 0315-9007777, +92 51 111 786 100
  // Avoids matching standalone short numbers like years (2025) or section numbers (154).
  const matches = text.match(/(?:\+92[\s\-]?\d{2,3}[\s\-]?\d{3}[\s\-]?\d{3,4}|0\d{2,3}[\s\-]\d{5,8}|\b(?:15|1121|1122|1098|1099|1777|1799|1915)\b)/g);
  return matches ? matches.map((m) => normalizeDigits(m)) : [];
}

function buildAllowedTextCorpus(provision: OfficialLegalProvisionSeed): string {
  return [
    provision.codeId,
    provision.actTitle,
    provision.sectionRef,
    provision.authorityName,
    provision.authorityAddressGuidance,
    provision.authorityContact,
    provision.authorityHours,
    provision.summary,
    provision.procedureSteps.join(' '),
    provision.requiredDocuments.join(' '),
    provision.officialUrl,
  ].join('\n');
}

function findUnsupportedClaimReasons(
  claimText: string,
  provision: OfficialLegalProvisionSeed,
  directoryPhones: Set<string>,
): string[] {
  const reasons: string[] = [];
  const corpus = buildAllowedTextCorpus(provision);
  const corpusLower = corpus.toLowerCase();
  const corpusDigits = normalizeDigits(corpus);

  for (const rupee of extractRupeeMentions(claimText)) {
    if (rupee && !corpusDigits.includes(rupee)) {
      reasons.push(`Unverified fee/amount mentioned (Rs. ${rupee}) not present in cited source.`);
    }
  }

  for (const sec of extractSectionNumbers(claimText)) {
    if (!corpusLower.includes(sec)) {
      reasons.push(`Section ${sec} is not present in cited provision ${provision.codeId}.`);
    }
  }

  for (const phone of extractPhoneCandidates(claimText)) {
    if (phone && !corpusDigits.includes(phone) && !directoryPhones.has(phone)) {
      reasons.push(`Phone/helpline (${phone}) is not present in cited source or legal aid directory.`);
    }
  }

  return reasons;
}

export interface VerificationAuditResult {
  steps: RoadmapStep[];
  documents: RequiredDocumentItem[];
  citations: LegalCitation[];
  authority: AuthorityDetails;
  unavailableClaims: UnverifiedNotice[];
  overallEvidenceTier: EvidenceTier;
  overallVerification: VerificationStatus;
  usedCitationCount: number;
  verifiedCitationCount: number;
  strippedUnverifiedCount: number;
}

/**
 * Pure deterministic verification step:
 * 1. Validates citation IDs and claim-level facts (fees, sections, phones).
 * 2. Prunes orphan citations not referenced by any step or document.
 * 3. Pins canonical authority fields to the matched DB provision (no LLM overrides stamped Verified).
 * 4. Strictly enforces reviewStatus === 'approved' before assigning 'verified_source' / 'Verified'.
 */
export function verifyDraftClaimsAndPruneCitations(params: {
  draft: DraftPlanForVerification;
  retrievedProvisions: OfficialLegalProvisionSeed[];
  auditUnverifiedStepNumbers?: number[];
  auditUnverifiedDocumentIds?: string[];
  auditUnavailableTopics?: Array<{ topic: string; reason: string }>;
  legalAidDirectory: LegalAidContact[];
  district: string;
}): VerificationAuditResult {
  const provisionMap = new Map(params.retrievedProvisions.map((p) => [p.codeId, p]));
  const unverifiedStepSet = new Set(params.auditUnverifiedStepNumbers ?? []);
  const unverifiedDocSet = new Set(params.auditUnverifiedDocumentIds ?? []);
  const directoryPhones = new Set(
    params.legalAidDirectory
      .map((c) => normalizeDigits(c.phone))
      .filter((p) => /^\+?\d+$/.test(p)),
  );

  const unavailableMap = new Map<string, string>();
  for (const item of params.draft.potentialUnverifiedDetails ?? []) {
    if (item.topic) unavailableMap.set(item.topic, item.reason);
  }
  for (const item of params.auditUnavailableTopics ?? []) {
    if (item.topic) unavailableMap.set(item.topic, item.reason);
  }

  const usedCodeIds = new Set<string>();
  let strippedUnverifiedCount = 0;

  const steps: RoadmapStep[] = (params.draft.steps ?? []).map((step, idx) => {
    const stepNum = step.stepNumber || idx + 1;
    const prov = step.citationCodeId ? provisionMap.get(step.citationCodeId) : undefined;
    const claimText = `${step.title} ${step.description} ${step.officeOrPortal} ${step.estimatedTime}`;
    const unsupportedReasons = prov
      ? findUnsupportedClaimReasons(claimText, prov, directoryPhones)
      : ['No matching official knowledge-base provision cited for this step.'];

    if (unverifiedStepSet.has(stepNum)) {
      unsupportedReasons.push('Flagged as unsupported by the evidence verification cross-check.');
    }

    const hasUnsupported = unsupportedReasons.length > 0;
    if (!prov || hasUnsupported) strippedUnverifiedCount++;
    if (prov) usedCodeIds.add(prov.codeId);

    const evidenceTier = classifyEvidenceTier({
      sourceOrigin: 'internal_kb',
      reviewStatus: prov?.reviewStatus,
      hasCitationMatch: Boolean(prov),
      hasUnsupportedClaims: hasUnsupported,
    });

    if (hasUnsupported) {
      unavailableMap.set(`Step ${idx + 1}: ${step.title}`, unsupportedReasons.join(' '));
    }

    return {
      stepNumber: idx + 1,
      title: step.title,
      description: step.description,
      estimatedTime: prov && !hasUnsupported ? step.estimatedTime : 'Unavailable — confirm directly at office',
      officeOrPortal: step.officeOrPortal,
      verificationStatus: toLegacyVerificationStatus(evidenceTier),
      evidenceTier,
      citationCodeId: prov ? prov.codeId : undefined,
      supportingExcerpt: prov ? prov.summary : undefined,
      ...(hasUnsupported ? { unverifiedReasons: unsupportedReasons } : {}),
    };
  });

  const documents: RequiredDocumentItem[] = (params.draft.documents ?? []).map((doc, idx) => {
    const prov = doc.sourceCodeId ? provisionMap.get(doc.sourceCodeId) : undefined;
    const claimText = `${doc.name} ${doc.details}`;
    const unsupportedReasons = prov
      ? findUnsupportedClaimReasons(claimText, prov, directoryPhones)
      : ['No matching official knowledge-base provision cited for this document.'];

    if (unverifiedDocSet.has(doc.id)) {
      unsupportedReasons.push('Flagged as unsupported by the evidence verification cross-check.');
    }

    const hasUnsupported = unsupportedReasons.length > 0;
    if (!prov || hasUnsupported) strippedUnverifiedCount++;
    if (prov) usedCodeIds.add(prov.codeId);

    const evidenceTier = classifyEvidenceTier({
      sourceOrigin: 'internal_kb',
      reviewStatus: prov?.reviewStatus,
      hasCitationMatch: Boolean(prov),
      hasUnsupportedClaims: hasUnsupported,
    });

    return {
      id: doc.id || `doc-${idx + 1}`,
      name: doc.name,
      details: doc.details,
      mandatory: doc.mandatory,
      verificationStatus: toLegacyVerificationStatus(evidenceTier),
      evidenceTier,
      citationCodeId: prov ? prov.codeId : undefined,
      ...(hasUnsupported ? { unverifiedReasons: unsupportedReasons } : {}),
    };
  });

  // Prune orphan citations: retain only provisions actually referenced by at least one step or document.
  const citations: LegalCitation[] = params.retrievedProvisions
    .filter((p) => usedCodeIds.has(p.codeId))
    .map((p) => {
      const evidenceTier = classifyEvidenceTier({
        sourceOrigin: 'internal_kb',
        reviewStatus: p.reviewStatus,
        hasCitationMatch: true,
      });
      return {
        codeId: p.codeId,
        sourceDatabase: p.sourceDatabase,
        sourceAuthority: p.sourceAuthority ?? undefined,
        sourceOrigin: 'internal_kb',
        evidenceTier,
        actTitle: p.actTitle,
        sectionRef: p.sectionRef,
        jurisdiction: p.jurisdiction,
        officialUrl: p.officialUrl,
        publicationDate: p.publicationDate,
        amendmentStatus: p.amendmentStatus,
        verifiedDate: p.verifiedDate,
        lastReviewedAt: p.lastReviewedAt,
        reviewStatus: p.reviewStatus,
        contentVersion: p.contentVersion,
        contentHash: p.contentHash || null,
        verificationStatus: toLegacyVerificationStatus(evidenceTier),
        excerpt: p.summary,
      };
    });

  // Anchor authority fields strictly to the primary used provision (or first retrieved if none used).
  const primaryProvision =
    params.retrievedProvisions.find((p) => usedCodeIds.has(p.codeId)) ??
    undefined;

  const authorityTier = classifyEvidenceTier({
    sourceOrigin: 'internal_kb',
    reviewStatus: primaryProvision?.reviewStatus,
    hasCitationMatch: Boolean(primaryProvision),
  });

  const authority: AuthorityDetails = primaryProvision
    ? {
        departmentName: primaryProvision.authorityName,
        officeLevel: params.draft.authority?.officeLevel || params.district,
        addressGuidance: primaryProvision.authorityAddressGuidance,
        contactNumber: primaryProvision.authorityContact,
        officeHours: primaryProvision.authorityHours,
        portalUrl: primaryProvision.officialUrl,
        verificationStatus: toLegacyVerificationStatus(authorityTier),
        evidenceTier: authorityTier,
        sourceCodeId: primaryProvision.codeId,
      }
    : {
        departmentName: 'Unavailable',
        officeLevel: params.district,
        addressGuidance: 'Unavailable — no verified local knowledge-base authority matched this query.',
        contactNumber: 'Unavailable',
        officeHours: 'Unavailable',
        portalUrl: '',
        verificationStatus: 'Unavailable',
        evidenceTier: 'unavailable',
      };

  const approvedCount = citations.filter((c) => c.evidenceTier === 'verified_source').length;
  const overallEvidenceTier: EvidenceTier =
    citations.length === 0
      ? 'unavailable'
      : approvedCount === citations.length
        ? 'verified_source'
        : 'official_reference_pending_review';

  return {
    steps,
    documents,
    citations,
    authority,
    unavailableClaims: Array.from(unavailableMap.entries()).map(([topic, reason]) => ({
      topic,
      reason,
      status: 'Unavailable' as const,
    })),
    overallEvidenceTier,
    overallVerification: toLegacyVerificationStatus(overallEvidenceTier),
    usedCitationCount: citations.length,
    verifiedCitationCount: approvedCount,
    strippedUnverifiedCount,
  };
}
