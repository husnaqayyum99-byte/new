import { createHash } from 'node:crypto';
import type { AmendmentStatus, LegalDomainId, ReviewStatus } from '../types/legal.ts';

export type KnowledgeBaseSourceDatabase =
  | 'Pakistan Code'
  | 'KP Code'
  | 'NADRA'
  | 'KP Police'
  | 'KP Revenue'
  | 'NCCIA';

export interface CanonicalProvisionFields {
  codeId: string;
  domain: LegalDomainId;
  sourceDatabase: string;
  sourceAuthority: string | null;
  actTitle: string;
  sectionRef: string;
  jurisdiction: string;
  authorityName: string;
  authorityAddressGuidance: string;
  authorityContact: string;
  authorityHours: string;
  summary: string;
  procedureSteps: string[];
  requiredDocuments: string[];
  officialUrl: string;
  publicationDate: string | null;
  amendmentStatus: AmendmentStatus;
  keywords: string[];
}

export interface OfficialLegalProvisionSeed extends CanonicalProvisionFields {
  sourceDatabase: KnowledgeBaseSourceDatabase;
  jurisdiction: 'Khyber Pakhtunkhwa' | 'Federal / National';
  verifiedDate: string;
  lastReviewedAt: string | null;
  reviewStatus: ReviewStatus;
  contentVersion: number;
  contentHash: string;
}

/**
 * Extracts and normalizes the canonical content fields used to calculate the
 * SHA-256 content hash for a legal provision.
 *
 * Excluded volatile/operational fields:
 * - id, embedding (storage/index artifacts)
 * - reviewStatus, lastReviewedAt, verifiedDate (human review metadata)
 * - contentVersion, contentHash (versioning metadata)
 *
 * Rules for how contentVersion + contentHash govern safe updates:
 * 1. If a record does not exist in DB -> insert (always as 'pending_review').
 * 2. If db.contentHash === seed.contentHash AND db.contentVersion === seed.contentVersion -> skip_unchanged.
 * 3. If db.reviewStatus is NOT 'pending_review' (e.g., 'approved', 'rejected', 'deprecated') -> conflict_blocked (never silently overwrite reviewed records).
 * 4. If db.contentHash is null (legacy pre-migration row) -> conflict_blocked (missing baseline hash; requires explicit human review).
 * 5. If seed.contentVersion < db.contentVersion -> conflict_blocked (seed behind database).
 * 6. If seed.contentVersion === db.contentVersion AND db.contentHash !== seed.contentHash -> conflict_blocked (content diverged without version bump).
 * 7. If seed.contentVersion > db.contentVersion AND db.contentHash === seed.contentHash -> conflict_blocked (version bumped without content change).
 * 8. If db.reviewStatus === 'pending_review' AND seed.contentVersion > db.contentVersion AND db.contentHash !== seed.contentHash -> update (clears stale embedding).
 */
export function extractCanonicalContent(input: CanonicalProvisionFields): CanonicalProvisionFields {
  return {
    codeId: input.codeId.trim(),
    domain: input.domain,
    sourceDatabase: input.sourceDatabase.trim(),
    sourceAuthority: input.sourceAuthority ? input.sourceAuthority.trim() : null,
    actTitle: input.actTitle.trim(),
    sectionRef: input.sectionRef.trim(),
    jurisdiction: input.jurisdiction.trim(),
    authorityName: input.authorityName.trim(),
    authorityAddressGuidance: input.authorityAddressGuidance.trim(),
    authorityContact: input.authorityContact.trim(),
    authorityHours: input.authorityHours.trim(),
    summary: input.summary.trim(),
    procedureSteps: input.procedureSteps.map((s) => s.trim()),
    requiredDocuments: input.requiredDocuments.map((d) => d.trim()),
    officialUrl: input.officialUrl.trim(),
    publicationDate: input.publicationDate ? input.publicationDate.trim() : null,
    amendmentStatus: input.amendmentStatus,
    keywords: input.keywords.map((k) => k.trim()),
  };
}

export function computeProvisionHash(input: CanonicalProvisionFields): string {
  const canonical = extractCanonicalContent(input);
  // Keys are explicitly ordered in extractCanonicalContent for deterministic output.
  const serialized = JSON.stringify(canonical);
  return createHash('sha256').update(serialized, 'utf8').digest('hex');
}
