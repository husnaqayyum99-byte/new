import { pathToFileURL } from 'node:url';
import { withVerifiedTls } from '../db/connection-url.ts';
import type { AmendmentStatus, LegalDomainId, ReviewStatus } from '../types/legal.ts';
import type { OfficialLegalProvisionSeed } from './kbProvenance.ts';

export interface ExistingProvisionRecord {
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
  verifiedDate: string;
  lastReviewedAt: string | null;
  reviewStatus: ReviewStatus;
  contentVersion: number;
  contentHash: string | null;
  keywords: string[];
  embedding: number[] | null;
}

export type SyncActionType = 'insert' | 'update' | 'skip_unchanged' | 'conflict_blocked';

export type SyncReason =
  | 'missing_in_db'
  | 'matching_version_and_hash'
  | 'approved_pending_version_bump'
  | 'protected_review_status'
  | 'missing_baseline_hash'
  | 'seed_version_behind_db'
  | 'hash_mismatch_same_version'
  | 'version_bump_without_content_change';

export interface SyncAction {
  codeId: string;
  action: SyncActionType;
  reason: SyncReason;
  dbReviewStatus?: ReviewStatus;
  dbVersion?: number;
  seedVersion: number;
  dbHash?: string | null;
  seedHash: string;
}

export interface SyncSummary {
  totalSeeds: number;
  insert: number;
  update: number;
  skip_unchanged: number;
  conflict_blocked: number;
  applied: boolean;
}

export interface SyncReport {
  summary: SyncSummary;
  actions: SyncAction[];
}

export interface KnowledgeBaseStore {
  getAll(): Promise<ExistingProvisionRecord[]>;
  insert(seed: OfficialLegalProvisionSeed): Promise<void>;
  updatePending(seed: OfficialLegalProvisionSeed): Promise<boolean>;
}

export function planKnowledgeBaseSync(
  seeds: OfficialLegalProvisionSeed[],
  existingRows: ExistingProvisionRecord[],
): SyncAction[] {
  const existingMap = new Map(existingRows.map((row) => [row.codeId, row]));

  return seeds.map((seed) => {
    const dbRow = existingMap.get(seed.codeId);

    if (!dbRow) {
      return {
        codeId: seed.codeId,
        action: 'insert',
        reason: 'missing_in_db',
        seedVersion: seed.contentVersion,
        seedHash: seed.contentHash,
      };
    }

    if (dbRow.contentHash === seed.contentHash && dbRow.contentVersion === seed.contentVersion) {
      return {
        codeId: seed.codeId,
        action: 'skip_unchanged',
        reason: 'matching_version_and_hash',
        dbReviewStatus: dbRow.reviewStatus,
        dbVersion: dbRow.contentVersion,
        seedVersion: seed.contentVersion,
        dbHash: dbRow.contentHash,
        seedHash: seed.contentHash,
      };
    }

    // Never silently overwrite manually reviewed records.
    if (dbRow.reviewStatus !== 'pending_review') {
      return {
        codeId: seed.codeId,
        action: 'conflict_blocked',
        reason: 'protected_review_status',
        dbReviewStatus: dbRow.reviewStatus,
        dbVersion: dbRow.contentVersion,
        seedVersion: seed.contentVersion,
        dbHash: dbRow.contentHash,
        seedHash: seed.contentHash,
      };
    }

    // Legacy rows without a baseline hash must be reviewed explicitly before updating.
    if (!dbRow.contentHash) {
      return {
        codeId: seed.codeId,
        action: 'conflict_blocked',
        reason: 'missing_baseline_hash',
        dbReviewStatus: dbRow.reviewStatus,
        dbVersion: dbRow.contentVersion,
        seedVersion: seed.contentVersion,
        dbHash: dbRow.contentHash,
        seedHash: seed.contentHash,
      };
    }

    if (seed.contentVersion < dbRow.contentVersion) {
      return {
        codeId: seed.codeId,
        action: 'conflict_blocked',
        reason: 'seed_version_behind_db',
        dbReviewStatus: dbRow.reviewStatus,
        dbVersion: dbRow.contentVersion,
        seedVersion: seed.contentVersion,
        dbHash: dbRow.contentHash,
        seedHash: seed.contentHash,
      };
    }

    if (seed.contentVersion === dbRow.contentVersion) {
      return {
        codeId: seed.codeId,
        action: 'conflict_blocked',
        reason: 'hash_mismatch_same_version',
        dbReviewStatus: dbRow.reviewStatus,
        dbVersion: dbRow.contentVersion,
        seedVersion: seed.contentVersion,
        dbHash: dbRow.contentHash,
        seedHash: seed.contentHash,
      };
    }

    if (seed.contentHash === dbRow.contentHash) {
      return {
        codeId: seed.codeId,
        action: 'conflict_blocked',
        reason: 'version_bump_without_content_change',
        dbReviewStatus: dbRow.reviewStatus,
        dbVersion: dbRow.contentVersion,
        seedVersion: seed.contentVersion,
        dbHash: dbRow.contentHash,
        seedHash: seed.contentHash,
      };
    }

    return {
      codeId: seed.codeId,
      action: 'update',
      reason: 'approved_pending_version_bump',
      dbReviewStatus: dbRow.reviewStatus,
      dbVersion: dbRow.contentVersion,
      seedVersion: seed.contentVersion,
      dbHash: dbRow.contentHash,
      seedHash: seed.contentHash,
    };
  });
}

export async function runKnowledgeBaseSync(
  store: KnowledgeBaseStore,
  seeds: OfficialLegalProvisionSeed[],
  options: { apply?: boolean } = {},
): Promise<SyncReport> {
  const apply = options.apply === true;
  const existingRows = await store.getAll();
  const actions = planKnowledgeBaseSync(seeds, existingRows);
  const seedMap = new Map(seeds.map((s) => [s.codeId, s]));

  const summary: SyncSummary = {
    totalSeeds: seeds.length,
    insert: 0,
    update: 0,
    skip_unchanged: 0,
    conflict_blocked: 0,
    applied: apply,
  };

  for (const action of actions) {
    summary[action.action]++;

    if (!apply) continue;

    const seed = seedMap.get(action.codeId);
    if (!seed) continue;

    if (action.action === 'insert') {
      await store.insert({
        ...seed,
        // Never mark a synced record as approved automatically.
        reviewStatus: 'pending_review',
      });
    } else if (action.action === 'update') {
      const updated = await store.updatePending({
        ...seed,
        // Preserve pending_review until a human explicitly approves the updated record.
        reviewStatus: 'pending_review',
      });
      if (!updated) {
        action.action = 'conflict_blocked';
        action.reason = 'protected_review_status';
        summary.update--;
        summary.conflict_blocked++;
      }
    }
  }

  return { summary, actions };
}

export function assertDatabaseConfigPresent(env: NodeJS.ProcessEnv = process.env): void {
  const databaseUrl = env['DATABASE_URL']?.trim();
  const sqlHost = env['SQL_HOST']?.trim();

  if (!databaseUrl && !sqlHost) {
    throw new Error(
      'PostgreSQL database configuration is required for kb:sync. Set DATABASE_URL (or SQL_HOST, SQL_USER, SQL_PASSWORD, SQL_DB_NAME) and retry. Refusing to run against the in-memory fallback.',
    );
  }

  if (databaseUrl) {
    withVerifiedTls(databaseUrl, 'DATABASE_URL');
  }
}

async function runCli() {
  const apply = process.argv.includes('--apply');
  await import('dotenv/config');
  // Fail closed before importing db/queries.ts so kb:sync never falls back to in-memory storage.
  assertDatabaseConfigPresent(process.env);
  const [{ OFFICIAL_LEGAL_PROVISIONS }, queries] = await Promise.all([
    import('./legalKnowledgeBase.ts'),
    import('../db/queries.ts'),
  ]);

  const store: KnowledgeBaseStore = {
    getAll: () => queries.getAllProvisions(),
    insert: (seed) =>
      queries.insertLegalProvisionIfMissing({
        codeId: seed.codeId,
        domain: seed.domain,
        sourceDatabase: seed.sourceDatabase,
        sourceAuthority: seed.sourceAuthority,
        actTitle: seed.actTitle,
        sectionRef: seed.sectionRef,
        jurisdiction: seed.jurisdiction,
        authorityName: seed.authorityName,
        authorityAddressGuidance: seed.authorityAddressGuidance,
        authorityContact: seed.authorityContact,
        authorityHours: seed.authorityHours,
        summary: seed.summary,
        procedureSteps: seed.procedureSteps,
        requiredDocuments: seed.requiredDocuments,
        officialUrl: seed.officialUrl,
        publicationDate: seed.publicationDate,
        amendmentStatus: seed.amendmentStatus,
        verifiedDate: seed.verifiedDate,
        lastReviewedAt: seed.lastReviewedAt,
        reviewStatus: 'pending_review',
        contentVersion: seed.contentVersion,
        contentHash: seed.contentHash,
        keywords: seed.keywords,
        embedding: null,
      }),
    updatePending: (seed) => queries.updatePendingLegalProvision(seed),
  };

  const report = await runKnowledgeBaseSync(store, OFFICIAL_LEGAL_PROVISIONS, { apply });
  console.log(
    JSON.stringify(
      {
        mode: apply ? 'APPLY' : 'DRY_RUN (pass --apply to write changes)',
        summary: report.summary,
        actions: report.actions,
      },
      null,
      2,
    ),
  );

  if (report.summary.conflict_blocked > 0) {
    process.exitCode = 2;
  }
}

const isDirectRun =
  typeof process.argv[1] === 'string' && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  runCli().catch((err) => {
    console.error('KB sync failed:', err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
