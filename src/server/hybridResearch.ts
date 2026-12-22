import type { ExternalOfficialReference, LegalDomainId } from '../types/legal.ts';
import type { FilterProvisionsResult } from './evidencePolicy.ts';

export type ResearchGapReason =
  | 'no_internal_match'
  | 'low_internal_relevance'
  | 'provincial_coverage_gap'
  | 'recent_amendment_or_fee_query';

export interface ExternalResearchCandidate {
  title: string;
  url: string;
  snippet: string;
}

export interface HybridResearchParams {
  enrichedQuery: string;
  domain: LegalDomainId;
  province: string;
  district?: string;
  internalResult: FilterProvisionsResult;
  researchExternal: (query: {
    enrichedQuery: string;
    domain: LegalDomainId;
    province: string;
    district?: string;
    gapReasons: ResearchGapReason[];
  }) => Promise<ExternalResearchCandidate[]>;
  nowIso?: string;
}

export interface HybridResearchOutcome {
  externalSearchTriggered: boolean;
  gapReasons: ResearchGapReason[];
  externalReferences: ExternalOfficialReference[];
  rejectedExternalUrls: string[];
  externalError?: string;
}

const EXACT_OFFICIAL_DOMAINS = new Set([
  'pakistancode.gov.pk',
  'kpcode.kp.gov.pk',
  'na.gov.pk',
  'senate.gov.pk',
  'pakistan.gov.pk',
  'supremecourt.gov.pk',
  'federalshariatcourt.gov.pk',
  'peshawarhighcourt.gov.pk',
  'lhc.gov.pk',
  'shc.gov.pk',
  'bhc.gov.pk',
  'ihc.gov.pk',
  'nadra.gov.pk',
  'nccia.gov.pk',
  'kppolice.gov.pk',
  'ptpkp.gov.pk',
  'kpcpwc.gov.pk',
  'mohr.gov.pk',
  'swkpk.gov.pk',
  'mofa.gov.pk',
]);

const OFFICIAL_DOMAIN_SUFFIXES = [
  '.gov.pk',
  '.gop.pk',
  '.gos.pk',
  '.gob.pk',
  '.gokp.pk',
  '.gkp.pk',
  '.gok.pk',
  '.gov.ajk.pk',
];

/**
 * Accepts only HTTPS URLs belonging to official Pakistani government, legislative,
 * or court domains. Rejects HTTP, embedded credentials, and lookalike hostnames.
 */
export function validateOfficialSourceUrl(rawUrl: string): {
  valid: boolean;
  normalizedUrl?: string;
  hostname?: string;
} {
  if (!rawUrl || typeof rawUrl !== 'string') return { valid: false };

  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { valid: false };
  }

  if (parsed.protocol !== 'https:') return { valid: false };
  if (parsed.username || parsed.password) return { valid: false };

  const hostname = parsed.hostname.toLowerCase().replace(/\.$/, '');
  const isExact = EXACT_OFFICIAL_DOMAINS.has(hostname);
  const hasOfficialSuffix = OFFICIAL_DOMAIN_SUFFIXES.some(
    (suffix) => hostname.length > suffix.length && hostname.endsWith(suffix),
  );

  if (!isExact && !hasOfficialSuffix) {
    return { valid: false, hostname };
  }

  return {
    valid: true,
    normalizedUrl: parsed.toString(),
    hostname,
  };
}

const AMENDMENT_OR_FEE_PATTERN =
  /\b(latest amendment|recent amendment|amended in 202\d|new law|2025 act|2026 act|current fee|exact fee|stamp duty rate|updated fee|deadline changed|gazette|notification)\b|تازہ ترین ترمیم|نیا قانون|موجودہ فیس|اسٹامپ ڈیوٹی/i;

export const MIN_INTERNAL_CONFIDENCE_SCORE = 0.48;

export function detectResearchGap(params: {
  enrichedQuery: string;
  internalResult: FilterProvisionsResult;
}): { shouldResearchExternal: boolean; reasons: ResearchGapReason[] } {
  const reasons: ResearchGapReason[] = [];

  if (params.internalResult.matches.length === 0) {
    reasons.push('no_internal_match');
  } else if (params.internalResult.topScore < MIN_INTERNAL_CONFIDENCE_SCORE) {
    reasons.push('low_internal_relevance');
  }

  if (params.internalResult.provincialCoverageGap) {
    reasons.push('provincial_coverage_gap');
  }

  if (AMENDMENT_OR_FEE_PATTERN.test(params.enrichedQuery)) {
    reasons.push('recent_amendment_or_fee_query');
  }

  return {
    shouldResearchExternal: reasons.length > 0,
    reasons,
  };
}

/**
 * Treats external web snippets as untrusted data: removes control characters,
 * strips common instruction-injection phrasing, and enforces a safe length cap.
 */
export function sanitizeExternalSnippet(snippet: string, maxLength = 500): string {
  if (!snippet || typeof snippet !== 'string') return '';
  const cleaned = snippet
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/ignore\s+(?:all\s+)?(?:previous|above|prior)\s+instructions?/gi, '[removed]')
    .replace(/system\s*:\s*/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, maxLength - 3).trim()}...`;
}

/**
 * Coordinates hybrid legal research strictly in order:
 * 1. Inspect internal KB result first.
 * 2. Invoke external official-source research ONLY when a gap is detected.
 * 3. Filter external URLs through the official Pakistan domain allowlist.
 * 4. Tag external results as 'external_official_reference' / 'pending_review'.
 * 5. Never persist external results into the legal_provisions database table.
 */
export async function runHybridLegalResearch(
  params: HybridResearchParams,
): Promise<HybridResearchOutcome> {
  const gap = detectResearchGap({
    enrichedQuery: params.enrichedQuery,
    internalResult: params.internalResult,
  });

  if (!gap.shouldResearchExternal) {
    return {
      externalSearchTriggered: false,
      gapReasons: [],
      externalReferences: [],
      rejectedExternalUrls: [],
    };
  }

  try {
    const candidates = await params.researchExternal({
      enrichedQuery: params.enrichedQuery,
      domain: params.domain,
      province: params.province,
      district: params.district,
      gapReasons: gap.reasons,
    });

    const retrievedAt = params.nowIso ?? new Date().toISOString();
    const seenUrls = new Set<string>();
    const externalReferences: ExternalOfficialReference[] = [];
    const rejectedExternalUrls: string[] = [];

    for (const candidate of candidates ?? []) {
      const check = validateOfficialSourceUrl(candidate.url);
      if (!check.valid || !check.normalizedUrl || !check.hostname) {
        if (candidate.url) rejectedExternalUrls.push(candidate.url);
        continue;
      }
      if (seenUrls.has(check.normalizedUrl)) continue;
      seenUrls.add(check.normalizedUrl);

      externalReferences.push({
        id: `ext-${externalReferences.length + 1}`,
        title: sanitizeExternalSnippet(candidate.title || check.hostname, 160),
        officialUrl: check.normalizedUrl,
        domain: check.hostname,
        snippet: sanitizeExternalSnippet(candidate.snippet, 450),
        retrievedAt,
        sourceOrigin: 'external_official_search',
        evidenceTier: 'external_official_reference',
        reviewStatus: 'pending_review',
      });
    }

    return {
      externalSearchTriggered: true,
      gapReasons: gap.reasons,
      externalReferences,
      rejectedExternalUrls,
    };
  } catch (err) {
    return {
      externalSearchTriggered: true,
      gapReasons: gap.reasons,
      externalReferences: [],
      rejectedExternalUrls: [],
      externalError: err instanceof Error ? err.message : 'External official-source research failed.',
    };
  }
}
