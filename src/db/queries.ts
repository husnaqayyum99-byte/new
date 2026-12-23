import { and, desc, eq, isNull } from 'drizzle-orm';
import { db, isDatabaseConfigured } from './index.ts';
import { legalProvisions, legalRoadmaps, users } from './schema.ts';
import type { AppLanguage, LegalDomainId, RoadmapPayload } from '../types/legal.ts';

type UserRow = typeof users.$inferSelect;
type LegalProvisionRow = typeof legalProvisions.$inferSelect;
type LegalRoadmapRow = typeof legalRoadmaps.$inferSelect;

const memUsers = new Map<string, UserRow>();
const memProvisions = new Map<string, LegalProvisionRow>();
const memRoadmaps = new Map<number, LegalRoadmapRow>();
let memUserIdSeq = 1;
let memProvisionIdSeq = 1;
let memRoadmapIdSeq = 1;

export async function getOrCreateUser(uid: string, email: string, displayName?: string | null) {
  if (!isDatabaseConfigured) {
    const existing = memUsers.get(uid);
    if (existing) {
      const updated: UserRow = { ...existing, email, displayName: displayName ?? null };
      memUsers.set(uid, updated);
      return updated;
    }
    const created: UserRow = {
      id: memUserIdSeq++,
      uid,
      email,
      displayName: displayName ?? null,
      createdAt: new Date(),
    };
    memUsers.set(uid, created);
    return created;
  }

  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName ?? null,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          displayName: displayName ?? null,
        },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Failed to synchronize user account.', { cause: error });
  }
}

function describeProvisionsQueryError(error: unknown): string {
  const err = error as { code?: string; message?: string; cause?: { code?: string; message?: string; hostname?: string } } | null;
  const code = err?.cause?.code ?? err?.code;
  const causeMsg = err?.cause?.message ?? '';
  const hostname = err?.cause?.hostname;

  if (
    (code === 'EAI_AGAIN' || code === 'ENOTFOUND') &&
    (hostname === 'HOST' || /\bHOST\b/.test(causeMsg))
  ) {
    return 'Database connection is using placeholder hostname "HOST". Update DATABASE_URL in Settings > Secrets.';
  }

  if (code === '42703' || /column\s+["']?[a-z0-9_]+["']?\s+does not exist/i.test(causeMsg)) {
    return 'Database schema is missing Phase 1 provenance columns (code 42703). Apply drizzle/0001_kb_provenance.sql to your database.';
  }

  return 'Failed to load official legal code index.';
}

export async function getAllProvisions() {
  if (!isDatabaseConfigured) {
    return Array.from(memProvisions.values());
  }

  try {
    return await db.select().from(legalProvisions);
  } catch (error) {
    console.error('Failed to query legal provisions:', error);
    throw new Error(describeProvisionsQueryError(error), { cause: error });
  }
}

export async function insertLegalProvisionIfMissing(provision: {
  codeId: string;
  domain: LegalDomainId;
  sourceDatabase: string;
  sourceAuthority?: string | null;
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
  publicationDate?: string | null;
  amendmentStatus?: LegalProvisionRow['amendmentStatus'];
  verifiedDate: string;
  lastReviewedAt?: string | null;
  reviewStatus?: LegalProvisionRow['reviewStatus'];
  contentVersion?: number;
  contentHash?: string | null;
  keywords: string[];
  embedding: number[] | null;
}) {
  const normalized = {
    ...provision,
    sourceAuthority: provision.sourceAuthority ?? null,
    publicationDate: provision.publicationDate ?? null,
    amendmentStatus: provision.amendmentStatus ?? 'unverified',
    lastReviewedAt: provision.lastReviewedAt ?? null,
    // Always enforce pending_review on automated inserts; approval requires explicit human review.
    reviewStatus: 'pending_review' as const,
    contentVersion: provision.contentVersion ?? 1,
    contentHash: provision.contentHash ?? null,
  };

  if (!isDatabaseConfigured) {
    if (!memProvisions.has(normalized.codeId)) {
      memProvisions.set(normalized.codeId, {
        id: memProvisionIdSeq++,
        ...normalized,
      });
    }
    return;
  }

  try {
    await db
      .insert(legalProvisions)
      .values(normalized)
      .onConflictDoNothing({
        target: legalProvisions.codeId,
      });
  } catch (error) {
    console.error('Failed to insert legal provision:', error);
    throw new Error('Failed to insert legal code index entry.', { cause: error });
  }
}

export async function updatePendingLegalProvision(provision: {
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
  amendmentStatus: LegalProvisionRow['amendmentStatus'];
  verifiedDate: string;
  lastReviewedAt: string | null;
  reviewStatus: LegalProvisionRow['reviewStatus'];
  contentVersion: number;
  contentHash: string;
  keywords: string[];
}): Promise<boolean> {
  if (!isDatabaseConfigured) {
    const existing = memProvisions.get(provision.codeId);
    if (!existing || existing.reviewStatus !== 'pending_review') return false;
    memProvisions.set(provision.codeId, {
      ...existing,
      ...provision,
      reviewStatus: 'pending_review',
      // Clear stale embedding so retrieval does not match outdated vector.
      embedding: null,
    });
    return true;
  }

  try {
    const updated = await db
      .update(legalProvisions)
      .set({
        domain: provision.domain,
        sourceDatabase: provision.sourceDatabase,
        sourceAuthority: provision.sourceAuthority,
        actTitle: provision.actTitle,
        sectionRef: provision.sectionRef,
        jurisdiction: provision.jurisdiction,
        authorityName: provision.authorityName,
        authorityAddressGuidance: provision.authorityAddressGuidance,
        authorityContact: provision.authorityContact,
        authorityHours: provision.authorityHours,
        summary: provision.summary,
        procedureSteps: provision.procedureSteps,
        requiredDocuments: provision.requiredDocuments,
        officialUrl: provision.officialUrl,
        publicationDate: provision.publicationDate,
        amendmentStatus: provision.amendmentStatus,
        verifiedDate: provision.verifiedDate,
        lastReviewedAt: provision.lastReviewedAt,
        reviewStatus: 'pending_review',
        contentVersion: provision.contentVersion,
        contentHash: provision.contentHash,
        keywords: provision.keywords,
        embedding: null,
      })
      .where(
        and(
          eq(legalProvisions.codeId, provision.codeId),
          eq(legalProvisions.reviewStatus, 'pending_review'),
        ),
      )
      .returning({ id: legalProvisions.id });

    return updated.length > 0;
  } catch (error) {
    console.error('Failed to update pending legal provision:', error);
    throw new Error('Failed to update pending legal code entry.', { cause: error });
  }
}

export async function updateMissingLegalProvisionEmbedding(codeId: string, embedding: number[]) {
  if (!isDatabaseConfigured) {
    const existing = memProvisions.get(codeId);
    if (existing && existing.embedding === null) {
      memProvisions.set(codeId, { ...existing, embedding });
    }
    return;
  }

  try {
    await db
      .update(legalProvisions)
      .set({ embedding })
      .where(and(eq(legalProvisions.codeId, codeId), isNull(legalProvisions.embedding)));
  } catch (error) {
    console.error('Failed to update legal provision embedding:', error);
    throw new Error('Failed to update legal code embedding.', { cause: error });
  }
}

export async function saveUserRoadmap(input: {
  uid: string;
  email: string;
  displayName?: string | null;
  title: string;
  queryText: string;
  language: AppLanguage;
  province: string;
  district: string;
  domain: LegalDomainId;
  clarifications?: Record<string, string>;
  roadmapJson: RoadmapPayload;
}) {
  if (!isDatabaseConfigured) {
    const user = await getOrCreateUser(input.uid, input.email, input.displayName);
    const now = new Date();
    const record: LegalRoadmapRow = {
      id: memRoadmapIdSeq++,
      userId: user.id,
      title: input.title,
      queryText: input.queryText,
      language: input.language,
      province: input.province,
      district: input.district,
      domain: input.domain,
      clarifications: input.clarifications ?? null,
      roadmapJson: input.roadmapJson,
      checkedDocuments: [],
      completedSteps: [],
      createdAt: now,
      updatedAt: now,
    };
    memRoadmaps.set(record.id, record);
    return record;
  }

  try {
    const user = await getOrCreateUser(input.uid, input.email, input.displayName);
    const inserted = await db
      .insert(legalRoadmaps)
      .values({
        userId: user.id,
        title: input.title,
        queryText: input.queryText,
        language: input.language,
        province: input.province,
        district: input.district,
        domain: input.domain,
        clarifications: input.clarifications ?? null,
        roadmapJson: input.roadmapJson,
        checkedDocuments: [],
        completedSteps: [],
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Failed to save roadmap:', error);
    throw new Error('Failed to save legal roadmap.', { cause: error });
  }
}

export async function getRoadmapsForUser(uid: string) {
  if (!isDatabaseConfigured) {
    const user = memUsers.get(uid);
    if (!user) return [];
    return Array.from(memRoadmaps.values())
      .filter((row) => row.userId === user.id)
      .sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0))
      .map(({ userId: _userId, ...rest }) => rest);
  }

  try {
    return await db
      .select({
        id: legalRoadmaps.id,
        title: legalRoadmaps.title,
        queryText: legalRoadmaps.queryText,
        language: legalRoadmaps.language,
        province: legalRoadmaps.province,
        district: legalRoadmaps.district,
        domain: legalRoadmaps.domain,
        clarifications: legalRoadmaps.clarifications,
        roadmapJson: legalRoadmaps.roadmapJson,
        checkedDocuments: legalRoadmaps.checkedDocuments,
        completedSteps: legalRoadmaps.completedSteps,
        createdAt: legalRoadmaps.createdAt,
        updatedAt: legalRoadmaps.updatedAt,
      })
      .from(legalRoadmaps)
      .innerJoin(users, eq(legalRoadmaps.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(legalRoadmaps.createdAt));
  } catch (error) {
    console.error('Failed to fetch user roadmaps:', error);
    throw new Error('Failed to retrieve saved roadmaps.', { cause: error });
  }
}

export async function updateRoadmapProgress(
  uid: string,
  roadmapId: number,
  checkedDocuments: string[],
  completedSteps: number[],
) {
  if (!isDatabaseConfigured) {
    const user = memUsers.get(uid);
    if (!user) return null;
    const existing = memRoadmaps.get(roadmapId);
    if (!existing || existing.userId !== user.id) return null;
    const updated: LegalRoadmapRow = {
      ...existing,
      checkedDocuments,
      completedSteps,
      updatedAt: new Date(),
    };
    memRoadmaps.set(roadmapId, updated);
    return updated;
  }

  try {
    const userRows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (userRows.length === 0) return null;

    const updated = await db
      .update(legalRoadmaps)
      .set({
        checkedDocuments,
        completedSteps,
        updatedAt: new Date(),
      })
      .where(and(eq(legalRoadmaps.id, roadmapId), eq(legalRoadmaps.userId, userRows[0].id)))
      .returning();

    return updated[0] ?? null;
  } catch (error) {
    console.error('Failed to update roadmap progress:', error);
    throw new Error('Failed to update roadmap progress.', { cause: error });
  }
}

export async function deleteUserRoadmap(uid: string, roadmapId: number) {
  if (!isDatabaseConfigured) {
    const user = memUsers.get(uid);
    if (!user) return false;
    const existing = memRoadmaps.get(roadmapId);
    if (!existing || existing.userId !== user.id) return false;
    return memRoadmaps.delete(roadmapId);
  }

  try {
    const userRows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (userRows.length === 0) return false;

    const deleted = await db
      .delete(legalRoadmaps)
      .where(and(eq(legalRoadmaps.id, roadmapId), eq(legalRoadmaps.userId, userRows[0].id)))
      .returning({ id: legalRoadmaps.id });

    return deleted.length > 0;
  } catch (error) {
    console.error('Failed to delete roadmap:', error);
    throw new Error('Failed to delete roadmap.', { cause: error });
  }
}
