import type {
  AmendmentStatus,
  AppLanguage,
  ClarificationQA,
  ClarificationQuestion,
  EvidenceTier,
  ReviewStatus,
  RoadmapPayload,
  SourceOrigin,
  VerificationStatus,
} from '../types/legal.ts';

export interface EvidenceLike {
  evidenceTier?: EvidenceTier;
  sourceOrigin?: SourceOrigin;
  reviewStatus?: ReviewStatus;
  verificationStatus?: VerificationStatus;
}

/**
 * Resolves the honest evidence tier for both Phase 2 payloads and legacy saved roadmaps.
 * Guarantees pending-review, external, or unreviewed legacy entries never display as
 * human-approved 'verified_source'.
 */
export function resolveEvidenceTier(item: EvidenceLike): EvidenceTier {
  if (item.evidenceTier) {
    if (item.evidenceTier === 'verified_source') {
      if (item.reviewStatus === 'rejected' || item.reviewStatus === 'deprecated') {
        return 'unavailable';
      }
      if (item.reviewStatus === 'pending_review') {
        return 'official_reference_pending_review';
      }
      if (item.sourceOrigin === 'external_official_search') {
        return 'external_official_reference';
      }
    }
    return item.evidenceTier;
  }

  if (item.sourceOrigin === 'external_official_search') {
    return 'external_official_reference';
  }

  if (item.reviewStatus === 'rejected' || item.reviewStatus === 'deprecated') {
    return 'unavailable';
  }

  if (item.reviewStatus === 'pending_review') {
    return 'official_reference_pending_review';
  }

  if (item.reviewStatus === 'approved' && item.verificationStatus === 'Verified') {
    return 'verified_source';
  }

  // Legacy saved roadmaps created before Phase 2 lack reviewStatus & evidenceTier.
  // Treat legacy 'Verified' conservatively as pending human review rather than claiming approved.
  if (item.verificationStatus === 'Verified') {
    return 'official_reference_pending_review';
  }

  return 'unavailable';
}

export function resolveRoadmapOverallTier(roadmap: RoadmapPayload): EvidenceTier {
  if (roadmap.overallEvidenceTier) {
    return roadmap.overallEvidenceTier;
  }

  const citationTiers = roadmap.citations.map((c) => resolveEvidenceTier(c));
  const hasExternal = (roadmap.externalReferences?.length ?? 0) > 0;

  if (citationTiers.length === 0) {
    return hasExternal ? 'external_official_reference' : 'unavailable';
  }

  if (citationTiers.every((tier) => tier === 'verified_source')) {
    return 'verified_source';
  }

  if (citationTiers.some((tier) => tier === 'official_reference_pending_review')) {
    return 'official_reference_pending_review';
  }

  if (hasExternal || citationTiers.some((tier) => tier === 'external_official_reference')) {
    return 'external_official_reference';
  }

  return 'unavailable';
}

export type EvidenceBadgeTone = 'verified' | 'pending' | 'external' | 'unverified' | 'unavailable';

export function getEvidenceBadgeMeta(tier: EvidenceTier): {
  tone: EvidenceBadgeTone;
  className: string;
  iconClassName: string;
} {
  switch (tier) {
    case 'verified_source':
      return {
        tone: 'verified',
        className:
          'inline-flex items-center gap-1.5 text-xs font-semibold text-[#184230] dark:text-[#66c295]',
        iconClassName: 'h-3.5 w-3.5 shrink-0 text-[#184230] dark:text-[#2b7a57]',
      };
    case 'official_reference_pending_review':
      return {
        tone: 'pending',
        className:
          'inline-flex items-center gap-1.5 text-xs font-semibold text-[#7a5a1b] dark:text-[#d8b778]',
        iconClassName: 'h-3.5 w-3.5 shrink-0 text-[#b79662] dark:text-[#c9a76a]',
      };
    case 'external_official_reference':
      return {
        tone: 'external',
        className:
          'inline-flex items-center gap-1.5 text-xs font-semibold text-[#2d4f5c] dark:text-[#8cc3d4]',
        iconClassName: 'h-3.5 w-3.5 shrink-0 text-[#3c6978] dark:text-[#8cc3d4]',
      };
    case 'unverified_ai_guidance':
      return {
        tone: 'unverified',
        className:
          'inline-flex items-center gap-1.5 text-xs font-semibold text-[#85401b] dark:text-[#e3a37b]',
        iconClassName: 'h-3.5 w-3.5 shrink-0 text-[#a85527] dark:text-[#e3a37b]',
      };
    case 'unavailable':
    default:
      return {
        tone: 'unavailable',
        className:
          'inline-flex items-center gap-1.5 text-xs font-semibold text-[#5c2f1e] dark:text-[#c9a76a]',
        iconClassName: 'h-3.5 w-3.5 shrink-0 text-[#8a523c] dark:text-[#c9a76a]',
      };
  }
}

export const EVIDENCE_TIER_LABELS: Record<AppLanguage, Record<EvidenceTier, string>> = {
  en: {
    verified_source: 'Verified Official Source',
    official_reference_pending_review: 'Official Reference (Pending Review)',
    external_official_reference: 'External Official Reference (Pending Review)',
    unverified_ai_guidance: 'Unverified Guidance',
    unavailable: 'Unavailable in Official Records',
  },
  ur: {
    verified_source: 'تصدیق شدہ سرکاری حوالہ',
    official_reference_pending_review: 'سرکاری حوالہ (جائزہ زیر التوا)',
    external_official_reference: 'بیرونی سرکاری حوالہ (جائزہ زیر التوا)',
    unverified_ai_guidance: 'غیر تصدیق شدہ رہنمائی',
    unavailable: 'سرکاری ریکارڈ میں دستیاب نہیں',
  },
  roman: {
    verified_source: 'Tasdeeq Shuda Sarkari Hawala',
    official_reference_pending_review: 'Sarkari Hawala (Jaiza Baqi)',
    external_official_reference: 'Bairuni Sarkari Hawala (Jaiza Baqi)',
    unverified_ai_guidance: 'Ghair-Tasdeeq Shuda Rahnumai',
    unavailable: 'Sarkari Record Mein Dastiyab Nahi',
  },
};

export function getEvidenceTierLabel(tier: EvidenceTier, language: AppLanguage = 'en'): string {
  return EVIDENCE_TIER_LABELS[language]?.[tier] ?? EVIDENCE_TIER_LABELS.en[tier];
}

export function getEvidenceTierI18nKey(tier: EvidenceTier): string {
  return `evidence.tiers.${tier}`;
}

export function getReviewStatusI18nKey(status: ReviewStatus): string {
  return `evidence.reviewStatus.${status}`;
}

export function getAmendmentStatusI18nKey(status: AmendmentStatus): string {
  return `evidence.amendmentStatus.${status}`;
}

export function isSafeHttpUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isDialablePhone(phone?: string | null): boolean {
  if (!phone || typeof phone !== 'string') return false;
  const trimmed = phone.trim();
  return /^[0-9+\-\s()]+$/.test(trimmed) && trimmed.replace(/\D/g, '').length >= 2;
}

export function toTelHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

/**
 * Builds both the legacy Record<string, string> map and structured ClarificationQA[] array
 * while dropping blank answers. Preserves the original question text for saves and auditing.
 */
export function buildClarificationSavePayload(
  questions: ClarificationQuestion[] | null | undefined,
  answers: Record<string, string> | null | undefined,
): {
  clarifications?: Record<string, string>;
  clarificationQA?: ClarificationQA[];
} {
  if (!answers) return {};

  const questionMap = new Map<string, string>();
  if (Array.isArray(questions)) {
    for (const q of questions) {
      questionMap.set(q.id, q.question);
    }
  }

  const clarifications: Record<string, string> = {};
  const clarificationQA: ClarificationQA[] = [];

  for (const [rawId, rawAnswer] of Object.entries(answers)) {
    const id = rawId.trim();
    const answer = typeof rawAnswer === 'string' ? rawAnswer.trim() : '';
    if (!id || !answer) continue;
    clarifications[id] = answer;
    clarificationQA.push({
      id,
      question: questionMap.get(id) ?? '',
      answer,
    });
  }

  if (clarificationQA.length === 0) return {};
  return { clarifications, clarificationQA };
}
