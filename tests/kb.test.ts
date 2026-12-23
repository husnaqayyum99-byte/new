import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { computeProvisionHash, type OfficialLegalProvisionSeed } from '../src/server/kbProvenance.ts';
import {
  assertDatabaseConfigPresent,
  planKnowledgeBaseSync,
  runKnowledgeBaseSync,
  type ExistingProvisionRecord,
  type KnowledgeBaseStore,
} from '../src/server/kbSync.ts';
import {
  LEGAL_AID_DIRECTORY,
  OFFICIAL_LEGAL_PROVISIONS,
} from '../src/server/legalKnowledgeBase.ts';

function toExistingRecord(
  seed: OfficialLegalProvisionSeed,
  overrides: Partial<ExistingProvisionRecord> = {},
): ExistingProvisionRecord {
  return {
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
    procedureSteps: [...seed.procedureSteps],
    requiredDocuments: [...seed.requiredDocuments],
    officialUrl: seed.officialUrl,
    publicationDate: seed.publicationDate,
    amendmentStatus: seed.amendmentStatus,
    verifiedDate: seed.verifiedDate,
    lastReviewedAt: seed.lastReviewedAt,
    reviewStatus: seed.reviewStatus,
    contentVersion: seed.contentVersion,
    contentHash: seed.contentHash,
    keywords: [...seed.keywords],
    embedding: [0.1, 0.2, 0.3],
    ...overrides,
  };
}

function createInMemoryStore(initial: ExistingProvisionRecord[] = []) {
  const rows = new Map(initial.map((row) => [row.codeId, { ...row }]));
  const insert = vi.fn(async (seed: OfficialLegalProvisionSeed) => {
    if (!rows.has(seed.codeId)) {
      rows.set(seed.codeId, toExistingRecord(seed, { embedding: null }));
    }
  });
  const updatePending = vi.fn(async (seed: OfficialLegalProvisionSeed) => {
    const existing = rows.get(seed.codeId);
    if (!existing || existing.reviewStatus !== 'pending_review') return false;
    rows.set(seed.codeId, toExistingRecord(seed, { embedding: null }));
    return true;
  });
  const getAll = vi.fn(async () => Array.from(rows.values()));
  const store: KnowledgeBaseStore = { getAll, insert, updatePending };
  return { store, rows, getAll, insert, updatePending };
}

describe('Legal knowledge base provenance & integrity', () => {
  it('contains all 20 unique provisions defaulting to pending_review with preserved historical dates', () => {
    expect(OFFICIAL_LEGAL_PROVISIONS).toHaveLength(20);
    const codeIds = OFFICIAL_LEGAL_PROVISIONS.map((p) => p.codeId);
    expect(new Set(codeIds).size).toBe(20);

    for (const provision of OFFICIAL_LEGAL_PROVISIONS) {
      expect(provision.reviewStatus).toBe('pending_review');
      expect(provision.verifiedDate).toBe('2026-01-15');
      expect(provision.officialUrl.startsWith('https://')).toBe(true);
      expect(provision.contentVersion).toBeGreaterThanOrEqual(1);
      expect(provision.contentHash).toMatch(/^[a-f0-9]{64}$/);
      expect(provision.contentHash).toBe(computeProvisionHash(provision));

      if (provision.lastReviewedAt !== null) {
        expect(provision.sourceAuthority && provision.sourceAuthority.trim().length > 0).toBe(true);
      } else {
        expect(provision.amendmentStatus).toBe('unverified');
      }
    }
  });

  it('distinguishes KP Police PAS, KP Bolo, Madadgar 1098, and NCCIA 1799 with unique IDs', () => {
    expect(LEGAL_AID_DIRECTORY).toHaveLength(11);
    const ids = LEGAL_AID_DIRECTORY.map((c) => c.id);
    expect(new Set(ids).size).toBe(11);

    const pas = LEGAL_AID_DIRECTORY.find((c) => c.id === 'aid-kp-pas');
    const bolo = LEGAL_AID_DIRECTORY.find((c) => c.id === 'aid-kp-bolo-0800-22227');
    const madadgar = LEGAL_AID_DIRECTORY.find((c) => c.id === 'aid-madadgar-1098');
    const nccia = LEGAL_AID_DIRECTORY.find((c) => c.id === 'aid-nccia-1799');

    expect(pas?.phone).toBe('0800-00400');
    expect(bolo?.phone).toBe('0800-22227');
    expect(madadgar?.phone).toBe('1098');
    expect(nccia?.phone).toBe('1799');

    expect(bolo?.name).toContain('KP Bolo');
    expect(bolo?.name).not.toContain('Madadgar');
    expect(bolo?.services).toContain('swkpk.gov.pk');

    expect(madadgar?.name).toContain('Madadgar');
    expect(madadgar?.name).toContain('NGO');
    expect(madadgar?.services).toContain('Lawyers for Human Rights and Legal Aid');
  });

  it('contains zero stale helpline numbers or deprecated URLs across KB, i18n, and UtilityBar', () => {
    const stalePatterns = [
      /\b1991\b/,
      /nr3c\.gov\.pk/i,
      /complaint\.fia\.gov\.pk/i,
      /091-111-727-727/,
      /madadgaar\.org/i,
      /KP Bolo \/ Madadgar/i,
    ];

    const i18nContent = readFileSync(resolve(process.cwd(), 'src/i18n/config.ts'), 'utf8');
    const utilityBarContent = readFileSync(
      resolve(process.cwd(), 'src/components/UtilityBar.tsx'),
      'utf8',
    );
    const haystack = [
      JSON.stringify(OFFICIAL_LEGAL_PROVISIONS),
      JSON.stringify(LEGAL_AID_DIRECTORY),
      i18nContent,
      utilityBarContent,
    ].join('\n');

    for (const pattern of stalePatterns) {
      expect(haystack).not.toMatch(pattern);
    }
  });
});

describe('Deterministic SHA-256 content hashing', () => {
  const sample = OFFICIAL_LEGAL_PROVISIONS[0];

  it('produces identical hashes for repeated calls and trimmed whitespace', () => {
    const hashA = computeProvisionHash(sample);
    const hashB = computeProvisionHash({
      ...sample,
      summary: `  ${sample.summary}  `,
      authorityContact: ` ${sample.authorityContact}\n`,
      keywords: sample.keywords.map((k) => ` ${k} `),
    });

    expect(hashA).toMatch(/^[a-f0-9]{64}$/);
    expect(hashA).toBe(hashB);
  });

  it('changes hash when any canonical legal content field changes', () => {
    const base = computeProvisionHash(sample);
    expect(computeProvisionHash({ ...sample, summary: `${sample.summary} Updated.` })).not.toBe(base);
    expect(computeProvisionHash({ ...sample, authorityContact: 'Updated Contact' })).not.toBe(base);
    expect(computeProvisionHash({ ...sample, officialUrl: 'https://example.gov.pk/' })).not.toBe(base);
    expect(computeProvisionHash({ ...sample, amendmentStatus: 'amended' })).not.toBe(base);
    expect(computeProvisionHash({ ...sample, publicationDate: '2025-01-29' })).not.toBe(base);
  });
});

describe('Controlled knowledge base synchronization (in-memory store)', () => {
  const seed = OFFICIAL_LEGAL_PROVISIONS[0];

  it('defaults to dry-run and performs zero writes unless apply is true', async () => {
    const { store, rows, insert, updatePending } = createInMemoryStore([]);
    const reportDefault = await runKnowledgeBaseSync(store, [seed]);
    const reportExplicitFalse = await runKnowledgeBaseSync(store, [seed], { apply: false });

    expect(reportDefault.summary).toEqual({
      totalSeeds: 1,
      insert: 1,
      update: 0,
      skip_unchanged: 0,
      conflict_blocked: 0,
      applied: false,
    });
    expect(reportExplicitFalse.summary.applied).toBe(false);
    expect(insert).not.toHaveBeenCalled();
    expect(updatePending).not.toHaveBeenCalled();
    expect(rows.size).toBe(0);
  });

  it('inserts missing records as pending_review when apply is true', async () => {
    const { store, rows, insert } = createInMemoryStore([]);
    const report = await runKnowledgeBaseSync(store, [{ ...seed, reviewStatus: 'approved' }], {
      apply: true,
    });

    expect(report.summary.insert).toBe(1);
    expect(report.summary.applied).toBe(true);
    expect(insert).toHaveBeenCalledTimes(1);
    expect(rows.get(seed.codeId)?.reviewStatus).toBe('pending_review');
    expect(rows.get(seed.codeId)?.embedding).toBeNull();
  });

  it('skips records whose contentVersion and contentHash match the database', async () => {
    const { store, insert, updatePending } = createInMemoryStore([toExistingRecord(seed)]);
    const report = await runKnowledgeBaseSync(store, [seed], { apply: true });

    expect(report.summary.skip_unchanged).toBe(1);
    expect(report.actions[0].reason).toBe('matching_version_and_hash');
    expect(insert).not.toHaveBeenCalled();
    expect(updatePending).not.toHaveBeenCalled();
  });

  it('updates pending_review records when version increases and content hash changes, clearing stale embedding', async () => {
    const dbRow = toExistingRecord(seed, {
      contentVersion: 1,
      reviewStatus: 'pending_review',
      embedding: [0.42, 0.84],
    });
    const updatedSeedBase = {
      ...seed,
      summary: `${seed.summary} Revised guidance.`,
      contentVersion: 2,
    };
    const updatedSeed: OfficialLegalProvisionSeed = {
      ...updatedSeedBase,
      contentHash: computeProvisionHash(updatedSeedBase),
    };

    const { store, rows, updatePending } = createInMemoryStore([dbRow]);
    const report = await runKnowledgeBaseSync(store, [updatedSeed], { apply: true });

    expect(report.summary.update).toBe(1);
    expect(report.actions[0].reason).toBe('approved_pending_version_bump');
    expect(updatePending).toHaveBeenCalledTimes(1);
    expect(rows.get(seed.codeId)?.summary).toBe(updatedSeed.summary);
    expect(rows.get(seed.codeId)?.contentVersion).toBe(2);
    expect(rows.get(seed.codeId)?.reviewStatus).toBe('pending_review');
    expect(rows.get(seed.codeId)?.embedding).toBeNull();
  });

  it('blocks overwrites of approved, rejected, or deprecated records', async () => {
    const bumpedBase = { ...seed, summary: `${seed.summary} New text.`, contentVersion: seed.contentVersion + 1 };
    const bumpedSeed: OfficialLegalProvisionSeed = {
      ...bumpedBase,
      contentHash: computeProvisionHash(bumpedBase),
    };

    for (const protectedStatus of ['approved', 'rejected', 'deprecated'] as const) {
      const dbRow = toExistingRecord(seed, { reviewStatus: protectedStatus });
      const { store, rows, updatePending } = createInMemoryStore([dbRow]);
      const report = await runKnowledgeBaseSync(store, [bumpedSeed], { apply: true });

      expect(report.summary.conflict_blocked).toBe(1);
      expect(report.actions[0].reason).toBe('protected_review_status');
      expect(updatePending).not.toHaveBeenCalled();
      expect(rows.get(seed.codeId)?.summary).toBe(seed.summary);
      expect(rows.get(seed.codeId)?.reviewStatus).toBe(protectedStatus);
    }
  });

  it('blocks missing baseline hash, version regressions, same-version drift, and empty version bumps', () => {
    const bumpedDiffBase = { ...seed, summary: `${seed.summary} Diff.`, contentVersion: seed.contentVersion + 1 };
    const bumpedDiff: OfficialLegalProvisionSeed = {
      ...bumpedDiffBase,
      contentHash: computeProvisionHash(bumpedDiffBase),
    };

    const missingHash = planKnowledgeBaseSync(
      [bumpedDiff],
      [toExistingRecord(seed, { contentHash: null, reviewStatus: 'pending_review' })],
    );
    expect(missingHash[0]).toMatchObject({
      action: 'conflict_blocked',
      reason: 'missing_baseline_hash',
    });

    const behindVersion = planKnowledgeBaseSync(
      [{ ...seed, contentVersion: seed.contentVersion }],
      [toExistingRecord(bumpedDiff, { reviewStatus: 'pending_review' })],
    );
    expect(behindVersion[0]).toMatchObject({
      action: 'conflict_blocked',
      reason: 'seed_version_behind_db',
    });

    const sameVersionDrift = planKnowledgeBaseSync(
      [{ ...bumpedDiff, contentVersion: seed.contentVersion }],
      [toExistingRecord(seed, { reviewStatus: 'pending_review' })],
    );
    expect(sameVersionDrift[0]).toMatchObject({
      action: 'conflict_blocked',
      reason: 'hash_mismatch_same_version',
    });

    const emptyBump = planKnowledgeBaseSync(
      [{ ...seed, contentVersion: seed.contentVersion + 1 }],
      [toExistingRecord(seed, { reviewStatus: 'pending_review' })],
    );
    expect(emptyBump[0]).toMatchObject({
      action: 'conflict_blocked',
      reason: 'version_bump_without_content_change',
    });
  });

  it('converts a concurrent status change during updatePending into conflict_blocked', async () => {
    const bumpedBase = { ...seed, summary: `${seed.summary} Concurrent.`, contentVersion: seed.contentVersion + 1 };
    const bumpedSeed: OfficialLegalProvisionSeed = {
      ...bumpedBase,
      contentHash: computeProvisionHash(bumpedBase),
    };
    const store: KnowledgeBaseStore = {
      getAll: async () => [toExistingRecord(seed, { reviewStatus: 'pending_review' })],
      insert: vi.fn(async () => {}),
      updatePending: vi.fn(async () => false),
    };

    const report = await runKnowledgeBaseSync(store, [bumpedSeed], { apply: true });
    expect(report.summary.update).toBe(0);
    expect(report.summary.conflict_blocked).toBe(1);
    expect(report.actions[0]).toMatchObject({
      action: 'conflict_blocked',
      reason: 'protected_review_status',
    });
  });
});

describe('Database query helper in-memory safeguards', () => {
  it('enforces pending_review on insert, refuses overwrite on insert-only, and clears embedding on update', async () => {
    vi.resetModules();
    const queries = await import('../src/db/queries.ts');
    const seed = OFFICIAL_LEGAL_PROVISIONS[1];

    await queries.insertLegalProvisionIfMissing({
      ...seed,
      reviewStatus: 'approved',
      embedding: [0.1, 0.2],
    });

    let rows = await queries.getAllProvisions();
    const inserted = rows.find((r) => r.codeId === seed.codeId);
    expect(inserted?.reviewStatus).toBe('pending_review');

    // Attempt insert-only overwrite with modified summary.
    await queries.insertLegalProvisionIfMissing({
      ...seed,
      summary: 'Should not overwrite existing row',
      embedding: [0.9, 0.9],
    });
    rows = await queries.getAllProvisions();
    expect(rows.find((r) => r.codeId === seed.codeId)?.summary).toBe(seed.summary);

    // Update pending provision and verify stale embedding is cleared.
    const nextBase = { ...seed, summary: `${seed.summary} Controlled update.`, contentVersion: seed.contentVersion + 1 };
    const nextSeed = { ...nextBase, contentHash: computeProvisionHash(nextBase) };
    const updated = await queries.updatePendingLegalProvision(nextSeed);
    expect(updated).toBe(true);

    rows = await queries.getAllProvisions();
    const afterUpdate = rows.find((r) => r.codeId === seed.codeId);
    expect(afterUpdate?.summary).toBe(nextSeed.summary);
    expect(afterUpdate?.reviewStatus).toBe('pending_review');
    expect(afterUpdate?.embedding).toBeNull();
  });
});

describe('kb:sync CLI database configuration guard', () => {
  it('throws a clear error when PostgreSQL configuration is missing, blank, or invalid', () => {
    expect(() => assertDatabaseConfigPresent({})).toThrow(
      /PostgreSQL database configuration is required for kb:sync/i,
    );
    expect(() => assertDatabaseConfigPresent({ DATABASE_URL: '   ', SQL_HOST: '  ' })).toThrow(
      /Refusing to run against the in-memory fallback/i,
    );
    expect(() => assertDatabaseConfigPresent({ DATABASE_URL: 'not-a-url' })).toThrow(
      /DATABASE_URL must be a valid PostgreSQL connection URL/i,
    );
    expect(() => assertDatabaseConfigPresent({ DATABASE_URL: 'https://example.com/db' })).toThrow(
      /DATABASE_URL must use the postgres or postgresql protocol/i,
    );

    expect(() =>
      assertDatabaseConfigPresent({ DATABASE_URL: 'postgresql://user:pass@localhost:5432/testdb' }),
    ).not.toThrow();
    expect(() => assertDatabaseConfigPresent({ SQL_HOST: '127.0.0.1' })).not.toThrow();
  });

  it('exits non-zero without running dry-run or using in-memory fallback when DB env vars are unset', () => {
    const cleanEnv: NodeJS.ProcessEnv = { ...process.env };
    delete cleanEnv['DATABASE_URL'];
    delete cleanEnv['DATABASE_URL_UNPOOLED'];
    delete cleanEnv['SQL_HOST'];
    delete cleanEnv['SQL_USER'];
    delete cleanEnv['SQL_PASSWORD'];
    delete cleanEnv['SQL_DB_NAME'];

    const tsxBin = resolve(process.cwd(), 'node_modules/.bin/tsx');
    const scriptPath = resolve(process.cwd(), 'src/server/kbSync.ts');
    const emptyCwd = mkdtempSync(join(tmpdir(), 'aw-kbsync-test-'));

    try {
      for (const args of [[scriptPath], [scriptPath, '--apply']]) {
        const result = spawnSync(tsxBin, args, {
          cwd: emptyCwd,
          env: cleanEnv,
          encoding: 'utf8',
        });

        expect(result.status).toBe(1);
        expect(result.stderr).toMatch(/PostgreSQL database configuration is required for kb:sync/i);
        expect(result.stderr).toMatch(/Refusing to run against the in-memory fallback/i);
        expect(result.stderr).not.toMatch(/using in-memory fallback/i);
        expect(result.stdout).not.toMatch(/DRY_RUN/i);
        expect(result.stdout).not.toMatch(/APPLY/i);
      }
    } finally {
      rmSync(emptyCwd, { recursive: true, force: true });
    }
  });
});
