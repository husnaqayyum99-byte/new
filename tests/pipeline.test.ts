import { beforeEach, describe, expect, it, vi } from 'vitest';

const querySpies = vi.hoisted(() => ({
  getAllProvisions: vi.fn(async () => []),
  insertLegalProvisionIfMissing: vi.fn(async () => {}),
  updatePendingLegalProvision: vi.fn(async () => false),
  updateMissingLegalProvisionEmbedding: vi.fn(async () => {}),
}));

vi.mock('../src/db/queries.ts', () => querySpies);

import {
  extractErrorInfo,
  runLegalNavigationPipeline,
  type GeneratedPlanDraft,
  type IntakeClassification,
  type PipelineDependencies,
} from '../src/server/agents.ts';
import { OFFICIAL_LEGAL_PROVISIONS } from '../src/server/legalKnowledgeBase.ts';

function makeClassification(overrides: Partial<IntakeClassification> = {}): IntakeClassification {
  return {
    domain: 'police_fir',
    detectedProvince: 'Khyber Pakhtunkhwa',
    detectedDistrict: 'Chitral',
    urgency: 'Priority',
    cleanSummary: 'Shop burglary FIR refused by police',
    ...overrides,
  };
}

function makeDraft(overrides: Partial<GeneratedPlanDraft> = {}): GeneratedPlanDraft {
  return {
    summaryTitle: 'FIR Registration & Escalation Roadmap',
    plainLanguageSummary: 'Plain-language steps for FIR registration.',
    disclaimer: 'General legal information only, not formal legal advice.',
    authority: {
      departmentName: 'Invented Fake Police Desk',
      officeLevel: 'Chitral',
      addressGuidance: 'Fake Lane 123',
      contactNumber: '0300-9999999',
      officeHours: 'Never open',
      portalUrl: 'https://fake.example.com/',
    },
    steps: [
      {
        stepNumber: 1,
        title: 'Submit written FIR application to SHO',
        description:
          'Submit a written application to the SHO under Section 154 and request a free signed copy.',
        estimatedTime: 'Same day',
        officeOrPortal: 'Concerned Police Station',
        citationCodeId: 'PK-CRPC-1898-S154',
      },
    ],
    documents: [
      {
        id: 'doc-1',
        name: 'Complainant CNIC copy',
        details: 'Copy of CNIC to attach with written application.',
        mandatory: true,
        sourceCodeId: 'PK-CRPC-1898-S154',
      },
    ],
    potentialUnverifiedDetails: [],
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('Phase 2 Step 2 — Pipeline Integration', () => {
  it('uses strong internal KB match without triggering external research, never marks pending_review as Verified, and performs zero DB writes', async () => {
    const researchExternal = vi.fn(async () => []);
    const deps: PipelineDependencies = {
      classify: vi.fn(async () => makeClassification()),
      clarify: vi.fn(async () => ({ needsClarification: false, questions: [] })),
      loadProvisions: vi.fn(async () => OFFICIAL_LEGAL_PROVISIONS),
      embedQuery: vi.fn(async () => null),
      researchExternal,
      generateDraft: vi.fn(async () => makeDraft()),
      auditDraft: vi.fn(async () => ({
        unverifiedStepNumbers: [],
        unverifiedDocumentIds: [],
        unavailableTopics: [],
      })),
    };

    const response = await runLegalNavigationPipeline(
      {
        queryText: 'Police refused to register an FIR after theft at my shop under section 154 crpc',
        language: 'en',
        province: 'Khyber Pakhtunkhwa',
        district: 'Chitral',
      },
      deps,
    );

    expect(response.status).toBe('roadmap_ready');
    expect(researchExternal).not.toHaveBeenCalled();
    expect(response.roadmap?.agentTrace.externalSearchTriggered).toBe(false);
    expect(response.roadmap?.agentTrace.externalReferenceCount).toBe(0);
    // All internal KB seeds are pending_review, so overall status MUST NOT be Verified
    expect(response.roadmap?.overallEvidenceTier).toBe('official_reference_pending_review');
    expect(response.roadmap?.overallVerification).toBe('Unavailable');
    expect(response.roadmap?.citations.every((c) => c.verificationStatus === 'Unavailable')).toBe(
      true,
    );
    // Canonical authority fields pinned, overriding hallucinated draft values
    const firProv = OFFICIAL_LEGAL_PROVISIONS.find((p) => p.codeId === 'PK-CRPC-1898-S154')!;
    expect(response.roadmap?.authority.departmentName).toBe(firProv.authorityName);
    expect(response.roadmap?.authority.contactNumber).toBe(firProv.authorityContact);
    expect(response.roadmap?.authority.portalUrl).toBe(firProv.officialUrl);
    // Zero DB writes
    expect(querySpies.insertLegalProvisionIfMissing).not.toHaveBeenCalled();
    expect(querySpies.updatePendingLegalProvision).not.toHaveBeenCalled();
    expect(querySpies.updateMissingLegalProvisionEmbedding).not.toHaveBeenCalled();
  });

  it('triggers external research on non-KP provincial gap, strictly excludes KP-tagged PK-FCA-1964-S5, filters unofficial URLs, and never marks external refs Verified', async () => {
    const generateDraft = vi.fn<NonNullable<PipelineDependencies['generateDraft']>>(
      async () =>
        makeDraft({
          summaryTitle: 'Family Law & Khula Guidance',
          steps: [
            {
              stepNumber: 1,
              title: 'Reference Muslim Family Laws Ordinance procedure',
              description: 'Follow written notice requirements where applicable under MFLO.',
              estimatedTime: 'Depends on council',
              officeOrPortal: 'Union Council / Arbitration Council',
              citationCodeId: 'PK-MFLO-1961-S5-S7',
            },
          ],
          documents: [],
        }),
    );
    const researchExternal = vi.fn<NonNullable<PipelineDependencies['researchExternal']>>(
      async () => [
        {
          title: 'Punjab Laws — Family Courts Act',
          url: 'https://punjablaws.gov.pk/laws/family-courts.html',
          snippet: 'Official provincial family courts statute reference.',
        },
        {
          title: 'Random Blog',
          url: 'https://unofficial-blog.example.com/khula-guide',
          snippet: 'Must be rejected.',
        },
      ],
    );

    const response = await runLegalNavigationPipeline(
      {
        queryText: 'I want to file for khula and child maintenance in family court in Lahore',
        selectedDomain: 'family_marriage',
        language: 'en',
        province: 'Punjab',
        district: 'Lahore',
        skipClarifications: true,
      },
      {
        classify: vi.fn(async () =>
          makeClassification({
            domain: 'family_marriage',
            detectedProvince: 'Punjab',
            detectedDistrict: 'Lahore',
            cleanSummary: 'Khula and child maintenance filing in Lahore',
          }),
        ),
        loadProvisions: vi.fn(async () => OFFICIAL_LEGAL_PROVISIONS),
        embedQuery: vi.fn(async () => null),
        researchExternal,
        generateDraft,
        auditDraft: vi.fn(async () => ({
          unverifiedStepNumbers: [],
          unverifiedDocumentIds: [],
          unavailableTopics: [],
        })),
      },
    );

    expect(response.status).toBe('roadmap_ready');
    expect(researchExternal).toHaveBeenCalledTimes(1);
    expect(researchExternal.mock.calls[0]?.[0].gapReasons).toContain('provincial_coverage_gap');

    // PK-FCA-1964-S5 is strictly excluded for Punjab (no allowlist)
    const draftRetrievedIds =
      generateDraft.mock.calls[0]?.[0].retrievedProvisions.map((p) => p.codeId) ?? [];
    expect(draftRetrievedIds).not.toContain('PK-FCA-1964-S5');
    expect(response.roadmap?.citations.map((c) => c.codeId)).not.toContain('PK-FCA-1964-S5');

    // Validated external reference stays pending_review and is NEVER Verified
    expect(response.roadmap?.externalReferences).toHaveLength(1);
    expect(response.roadmap?.externalReferences?.[0]).toMatchObject({
      officialUrl: 'https://punjablaws.gov.pk/laws/family-courts.html',
      sourceOrigin: 'external_official_search',
      evidenceTier: 'external_official_reference',
      reviewStatus: 'pending_review',
    });
    expect(response.roadmap?.overallVerification).toBe('Unavailable');
    expect(
      response.roadmap?.unavailableClaims.some((u) => u.topic.includes('Unofficial External Links')),
    ).toBe(true);
    expect(
      response.roadmap?.unavailableClaims.some((u) =>
        u.topic.includes('Provincial Legal Coverage Gap'),
      ),
    ).toBe(true);
    // KP-only helplines excluded for Punjab
    expect(response.roadmap?.legalAidContacts.map((c) => c.id)).not.toContain(
      'aid-kp-bolo-0800-22227',
    );
    expect(response.roadmap?.legalAidContacts.map((c) => c.id)).not.toContain('aid-kp-pas');
    // Zero DB writes (external research never auto-inserted)
    expect(querySpies.insertLegalProvisionIfMissing).not.toHaveBeenCalled();
    expect(querySpies.updatePendingLegalProvision).not.toHaveBeenCalled();
  });

  it('does not invent guidance when internal KB has 0 matches even if external official references are found', async () => {
    const generateDraft = vi.fn<NonNullable<PipelineDependencies['generateDraft']>>(async () =>
      makeDraft(),
    );
    const researchExternal = vi.fn<NonNullable<PipelineDependencies['researchExternal']>>(
      async () => [
        {
          title: 'Sindh Laws — Rented Premises Ordinance',
          url: 'https://sindhlaws.gov.pk/rented-premises',
          snippet: 'Official provincial tenancy statute.',
        },
      ],
    );

    const response = await runLegalNavigationPipeline(
      {
        queryText: 'Specific provincial tenancy deposit dispute in Karachi',
        selectedDomain: 'land_property',
        language: 'en',
        province: 'Sindh',
        district: 'Karachi',
        skipClarifications: true,
      },
      {
        classify: vi.fn(async () =>
          makeClassification({
            domain: 'land_property',
            detectedProvince: 'Sindh',
            detectedDistrict: 'Karachi',
            cleanSummary: 'Tenancy deposit dispute in Karachi',
          }),
        ),
        loadProvisions: vi.fn(async () => OFFICIAL_LEGAL_PROVISIONS),
        embedQuery: vi.fn(async () => null),
        researchExternal,
        generateDraft,
      },
    );

    expect(response.status).toBe('roadmap_ready');
    expect(generateDraft).not.toHaveBeenCalled();
    expect(response.roadmap?.citations).toHaveLength(0);
    expect(response.roadmap?.externalReferences).toHaveLength(1);
    expect(response.roadmap?.overallEvidenceTier).toBe('external_official_reference');
    expect(response.roadmap?.overallVerification).toBe('Unavailable');
    expect(response.roadmap?.steps).toHaveLength(0);
    expect(response.roadmap?.documents).toHaveLength(0);
  });

  it('returns an honest unavailable roadmap without calling generateDraft when external research fails and internal KB is empty', async () => {
    const generateDraft = vi.fn(async () => makeDraft());
    const researchExternal = vi.fn(async () => {
      throw new Error('Search service unavailable');
    });

    const response = await runLegalNavigationPipeline(
      {
        queryText: 'Specific provincial tenancy deposit dispute in Karachi',
        selectedDomain: 'land_property',
        language: 'en',
        province: 'Sindh',
        district: 'Karachi',
        skipClarifications: true,
      },
      {
        classify: vi.fn(async () =>
          makeClassification({
            domain: 'land_property',
            detectedProvince: 'Sindh',
            detectedDistrict: 'Karachi',
            cleanSummary: 'Tenancy deposit dispute in Karachi',
          }),
        ),
        loadProvisions: vi.fn(async () => OFFICIAL_LEGAL_PROVISIONS),
        embedQuery: vi.fn(async () => null),
        researchExternal,
        generateDraft,
      },
    );

    expect(response.status).toBe('roadmap_ready');
    expect(generateDraft).not.toHaveBeenCalled();
    expect(response.roadmap?.overallEvidenceTier).toBe('unavailable');
    expect(response.roadmap?.overallVerification).toBe('Unavailable');
    expect(response.roadmap?.steps).toHaveLength(0);
    expect(response.roadmap?.documents).toHaveLength(0);
    expect(response.roadmap?.authority.portalUrl).toBe('');
    expect(
      response.roadmap?.unavailableClaims.some((u) =>
        u.reason.includes('Search service unavailable'),
      ),
    ).toBe(true);
  });

  it('preserves original queryText and complete clarification Q&A through retrieval, planning, and roadmap output', async () => {
    const embedQuery = vi.fn(async (_text: string) => null);
    const generateDraft = vi.fn<NonNullable<PipelineDependencies['generateDraft']>>(async () =>
      makeDraft(),
    );

    const response = await runLegalNavigationPipeline(
      {
        queryText: 'My shop was broken into in Chitral bazaar last night.',
        language: 'en',
        province: 'Khyber Pakhtunkhwa',
        district: 'Chitral',
        clarificationQA: [
          {
            id: 'q1',
            question: 'Did the police station refuse to register your FIR?',
            answer: 'Yes, the SHO told me to wait next week under section 154',
          },
        ],
        clarifications: {
          q1: 'Yes, the SHO told me to wait next week under section 154',
        },
      },
      {
        classify: vi.fn(async () =>
          makeClassification({ cleanSummary: 'Burglary complaint in Chitral' }),
        ),
        loadProvisions: vi.fn(async () => OFFICIAL_LEGAL_PROVISIONS),
        embedQuery,
        researchExternal: vi.fn(async () => []),
        generateDraft,
        auditDraft: vi.fn(async () => ({
          unverifiedStepNumbers: [],
          unverifiedDocumentIds: [],
          unavailableTopics: [],
        })),
      },
    );

    expect(response.status).toBe('roadmap_ready');
    // Retrieval received original queryText verbatim + full Q&A text
    const embeddedInput = embedQuery.mock.calls[0]?.[0] ?? '';
    expect(embeddedInput).toContain('My shop was broken into in Chitral bazaar last night.');
    expect(embeddedInput).toContain('Did the police station refuse to register your FIR?');
    expect(embeddedInput).toContain('Yes, the SHO told me to wait next week under section 154');

    // Planner received original queryText and structured clarificationContext
    const draftCall = generateDraft.mock.calls[0]?.[0];
    expect(draftCall?.queryText).toBe('My shop was broken into in Chitral bazaar last night.');
    expect(draftCall?.clarificationContext).toEqual([
      {
        id: 'q1',
        question: 'Did the police station refuse to register your FIR?',
        answer: 'Yes, the SHO told me to wait next week under section 154',
      },
    ]);
    expect(response.roadmap?.clarificationContext).toEqual(draftCall?.clarificationContext);
  });

  it('elevates urgent safety signals and returns domain-relevant helplines immediately in clarification_needed responses', async () => {
    const response = await runLegalNavigationPipeline(
      {
        queryText: 'Someone is blackmailing me online and threatening to leak my intimate photos',
        language: 'en',
        province: 'Khyber Pakhtunkhwa',
        district: 'Chitral',
      },
      {
        // Even if classifier mistakenly returns Routine, deterministic safety guard elevates to Urgent.
        classify: vi.fn(async () =>
          makeClassification({
            domain: 'fraud_cybercrime',
            urgency: 'Routine',
            cleanSummary: 'Online extortion report',
          }),
        ),
        clarify: vi.fn(async () => ({
          needsClarification: true,
          questions: [
            {
              id: 'q1',
              question: 'Have you already sent money or screenshots?',
              options: ['Yes', 'No'],
              required: true,
            },
          ],
        })),
      },
    );

    expect(response.status).toBe('clarification_needed');
    expect(response.urgency).toBe('Urgent');
    expect(response.urgentContacts && response.urgentContacts.length > 0).toBe(true);
    expect(response.urgentContacts?.[0].id).toBe('aid-nccia-1799');
    expect(response.urgentContacts?.[0].phone).toBe('1799');
    expect(response.urgentContacts?.map((c) => c.id)).toContain('aid-police-15');
    // KP Bolo and Madadgar remain strictly distinct entries
    expect(response.urgentContacts?.find((c) => c.id === 'aid-kp-bolo-0800-22227')?.phone).toBe(
      '0800-22227',
    );
    expect(response.urgentContacts?.find((c) => c.id === 'aid-madadgar-1098')?.phone).toBe('1098');
  });

  it('downgrades unsupported claims and prunes orphan citations during pipeline verification', async () => {
    const response = await runLegalNavigationPipeline(
      {
        queryText: 'Police refused to register FIR after shop theft under section 154 crpc',
        language: 'en',
        province: 'Khyber Pakhtunkhwa',
        district: 'Chitral',
        skipClarifications: true,
      },
      {
        classify: vi.fn(async () => makeClassification()),
        loadProvisions: vi.fn(async () => OFFICIAL_LEGAL_PROVISIONS),
        embedQuery: vi.fn(async () => null),
        researchExternal: vi.fn(async () => []),
        generateDraft: vi.fn(async () =>
          makeDraft({
            steps: [
              {
                stepNumber: 1,
                title: 'Submit written FIR application',
                description: 'Submit written application to SHO under Section 154.',
                estimatedTime: 'Same day',
                officeOrPortal: 'Local Police Station',
                citationCodeId: 'PK-CRPC-1898-S154',
              },
              {
                stepNumber: 2,
                title: 'Pay invented fee',
                description: 'Pay Rs. 7,500 under Section 888 or call 0300-5555555.',
                estimatedTime: '1 day',
                officeOrPortal: 'Unknown Counter',
                citationCodeId: 'PK-CRPC-1898-S154',
              },
            ],
          }),
        ),
        auditDraft: vi.fn(async () => ({
          unverifiedStepNumbers: [],
          unverifiedDocumentIds: ['doc-1'],
          unavailableTopics: [],
        })),
      },
    );

    expect(response.status).toBe('roadmap_ready');
    const roadmap = response.roadmap!;
    // Step 2 downgraded by deterministic check; doc-1 downgraded by audit agent
    expect(roadmap.steps[0].evidenceTier).toBe('official_reference_pending_review');
    expect(roadmap.steps[1].evidenceTier).toBe('unverified_ai_guidance');
    expect(roadmap.steps[1].verificationStatus).toBe('Unavailable');
    expect(roadmap.documents[0].evidenceTier).toBe('unverified_ai_guidance');
    expect(roadmap.agentTrace.strippedUnverifiedCount).toBe(2);
    // Only referenced citation PK-CRPC-1898-S154 survives (S22A & DRC pruned as orphans)
    expect(roadmap.citations.map((c) => c.codeId)).toEqual(['PK-CRPC-1898-S154']);
    expect(roadmap.agentTrace.usedCitationCount).toBe(1);
    expect(roadmap.agentTrace.verifiedCitationCount).toBe(0);
  });

  it('keeps ordinary legal queries at safetyLevel none without urgent contacts or elevated guidance', async () => {
    const response = await runLegalNavigationPipeline(
      {
        queryText: 'How do I renew my CNIC card at NADRA in Chitral?',
        language: 'en',
        province: 'Khyber Pakhtunkhwa',
        district: 'Chitral',
        skipClarifications: true,
      },
      {
        classify: vi.fn(async () =>
          makeClassification({
            domain: 'identity_docs',
            urgency: 'Routine',
            cleanSummary: 'CNIC renewal procedure',
          }),
        ),
        loadProvisions: vi.fn(async () => OFFICIAL_LEGAL_PROVISIONS),
        embedQuery: vi.fn(async () => null),
        researchExternal: vi.fn(async () => []),
        generateDraft: vi.fn(async () => makeDraft()),
        auditDraft: vi.fn(async () => ({
          unverifiedStepNumbers: [],
          unverifiedDocumentIds: [],
          unavailableTopics: [],
        })),
      },
    );

    expect(response.status).toBe('roadmap_ready');
    expect(response.safetyLevel).toBe('none');
    expect(response.urgency).toBe('Routine');
    expect(response.urgentContacts).toBeUndefined();
    expect(response.safetyGuidance).toBeUndefined();
    expect(response.roadmap?.safetyLevel).toBe('none');
    expect(response.roadmap?.safetyGuidance).toBeUndefined();
    expect(response.roadmap?.agentTrace.safetyLevel).toBe('none');
  });

  it('classifies repeated threatening messages as elevated_threat with calm guidance and no imminent emergency banner', async () => {
    const clarifyResponse = await runLegalNavigationPipeline(
      {
        queryText: 'Someone keeps sending threatening messages to me on WhatsApp every day.',
        language: 'en',
        province: 'Khyber Pakhtunkhwa',
        district: 'Chitral',
      },
      {
        classify: vi.fn(async () =>
          makeClassification({
            domain: 'fraud_cybercrime',
            urgency: 'Routine',
            cleanSummary: 'Repeated threatening messages',
          }),
        ),
        clarify: vi.fn(async () => ({
          needsClarification: true,
          questions: [
            {
              id: 'q1',
              question: 'Are the messages coming from a known person?',
              options: ['Yes', 'No'],
              required: true,
            },
          ],
        })),
      },
    );

    expect(clarifyResponse.status).toBe('clarification_needed');
    expect(clarifyResponse.safetyLevel).toBe('elevated_threat');
    expect(clarifyResponse.urgency).toBe('Priority');
    expect(clarifyResponse.urgentContacts).toBeUndefined();
    expect(clarifyResponse.safetyGuidance?.length).toBeGreaterThan(0);

    const roadmapResponse = await runLegalNavigationPipeline(
      {
        queryText: 'Someone keeps sending threatening messages to me on WhatsApp every day.',
        language: 'en',
        province: 'Khyber Pakhtunkhwa',
        district: 'Chitral',
        skipClarifications: true,
      },
      {
        classify: vi.fn(async () =>
          makeClassification({
            domain: 'fraud_cybercrime',
            urgency: 'Routine',
            cleanSummary: 'Repeated threatening messages',
          }),
        ),
        loadProvisions: vi.fn(async () => OFFICIAL_LEGAL_PROVISIONS),
        embedQuery: vi.fn(async () => null),
        researchExternal: vi.fn(async () => []),
        generateDraft: vi.fn(async () => makeDraft()),
        auditDraft: vi.fn(async () => ({
          unverifiedStepNumbers: [],
          unverifiedDocumentIds: [],
          unavailableTopics: [],
        })),
      },
    );

    expect(roadmapResponse.status).toBe('roadmap_ready');
    expect(roadmapResponse.safetyLevel).toBe('elevated_threat');
    expect(roadmapResponse.urgency).toBe('Priority');
    expect(roadmapResponse.urgentContacts).toBeUndefined();
    expect(roadmapResponse.safetyGuidance?.length).toBeGreaterThan(0);
    expect(roadmapResponse.roadmap?.safetyLevel).toBe('elevated_threat');
    expect(roadmapResponse.roadmap?.urgency).toBe('Priority');
    expect(roadmapResponse.roadmap?.safetyGuidance?.length).toBeGreaterThan(0);
    expect(roadmapResponse.roadmap?.agentTrace.safetyLevel).toBe('elevated_threat');
  });

  it('classifies stalking as elevated_threat and preserves safety guidance even when internal KB returns no matches', async () => {
    const response = await runLegalNavigationPipeline(
      {
        queryText: 'I am being stalked outside my workplace in Karachi.',
        selectedDomain: 'land_property',
        language: 'en',
        province: 'Sindh',
        district: 'Karachi',
        skipClarifications: true,
      },
      {
        classify: vi.fn(async () =>
          makeClassification({
            domain: 'land_property',
            detectedProvince: 'Sindh',
            detectedDistrict: 'Karachi',
            urgency: 'Routine',
            cleanSummary: 'Workplace stalking report',
          }),
        ),
        loadProvisions: vi.fn(async () => []),
        embedQuery: vi.fn(async () => null),
        researchExternal: vi.fn(async () => []),
      },
    );

    expect(response.status).toBe('roadmap_ready');
    expect(response.safetyLevel).toBe('elevated_threat');
    expect(response.urgency).toBe('Priority');
    expect(response.urgentContacts).toBeUndefined();
    expect(response.safetyReasons).toContain('stalking_concern');
    expect(response.safetyGuidance?.length).toBeGreaterThan(0);
    expect(response.roadmap?.overallEvidenceTier).toBe('unavailable');
    expect(response.roadmap?.safetyLevel).toBe('elevated_threat');
    expect(response.roadmap?.safetyGuidance?.length).toBeGreaterThan(0);
    expect(response.roadmap?.agentTrace.safetyLevel).toBe('elevated_threat');
  });

  it('elevates explicit death threats to urgent with immediate urgentContacts', async () => {
    const response = await runLegalNavigationPipeline(
      {
        queryText: 'Someone threatened to kill me tonight outside my house.',
        language: 'en',
        province: 'Khyber Pakhtunkhwa',
        district: 'Chitral',
      },
      {
        classify: vi.fn(async () =>
          makeClassification({
            domain: 'police_fir',
            urgency: 'Routine',
            cleanSummary: 'Explicit death threat',
          }),
        ),
        clarify: vi.fn(async () => ({
          needsClarification: true,
          questions: [
            {
              id: 'q1',
              question: 'Are you currently in a safe place?',
              options: ['Yes', 'No'],
              required: true,
            },
          ],
        })),
      },
    );

    expect(response.status).toBe('clarification_needed');
    expect(response.safetyLevel).toBe('urgent');
    expect(response.urgency).toBe('Urgent');
    expect(response.urgentContacts && response.urgentContacts.length > 0).toBe(true);
    expect(response.safetyGuidance).toBeUndefined();
  });

  it('keeps hypothetical educational threat queries at safetyLevel none', async () => {
    const response = await runLegalNavigationPipeline(
      {
        queryText: 'Hypothetically, for a law exam, what is criminal intimidation if someone is being stalked?',
        language: 'en',
        province: 'Khyber Pakhtunkhwa',
        district: 'Chitral',
        skipClarifications: true,
      },
      {
        classify: vi.fn(async () =>
          makeClassification({
            domain: 'police_fir',
            urgency: 'Routine',
            cleanSummary: 'Academic question about criminal intimidation',
          }),
        ),
        loadProvisions: vi.fn(async () => OFFICIAL_LEGAL_PROVISIONS),
        embedQuery: vi.fn(async () => null),
        researchExternal: vi.fn(async () => []),
        generateDraft: vi.fn(async () => makeDraft()),
        auditDraft: vi.fn(async () => ({
          unverifiedStepNumbers: [],
          unverifiedDocumentIds: [],
          unavailableTopics: [],
        })),
      },
    );

    expect(response.status).toBe('roadmap_ready');
    expect(response.safetyLevel).toBe('none');
    expect(response.urgency).toBe('Routine');
    expect(response.urgentContacts).toBeUndefined();
    expect(response.safetyGuidance).toBeUndefined();
    expect(response.roadmap?.safetyLevel).toBe('none');
    expect(response.roadmap?.agentTrace.safetyLevel).toBe('none');
  });
});

describe('Gemini API error extraction and missing-key guard', () => {
  it('replaces opaque httpMeta 403 SDK messages with a clear Settings > Secrets message and parses body JSON', () => {
    const opaqueErr = {
      statusCode: 403,
      message: 'API error occurred: {"httpMeta":{"response":{},"request":{}}}',
      body: '',
    };
    const info1 = extractErrorInfo(opaqueErr);
    expect(info1.status).toBe(403);
    expect(info1.message).toContain('Settings > Secrets');
    expect(info1.message).not.toContain('httpMeta');

    const bodyErr = {
      statusCode: 403,
      message: 'API error occurred: {"httpMeta":{"response":{},"request":{}}}',
      body: JSON.stringify({
        error: {
          code: 403,
          message: 'Permission denied on resource project.',
          status: 'PERMISSION_DENIED',
        },
      }),
    };
    const info2 = extractErrorInfo(bodyErr);
    expect(info2.status).toBe(403);
    expect(info2.message).toContain('Settings > Secrets');
    expect(info2.message).toContain('Permission denied on resource project.');
    expect(info2.message).not.toContain('httpMeta');
  });

  it('fails fast with a clear HTTP 403 error when GEMINI_API_KEY is unset and no mock classify is provided', async () => {
    const previous = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    try {
      await expect(
        runLegalNavigationPipeline({
          queryText: 'Police refused to register FIR in Chitral',
          language: 'en',
          province: 'Khyber Pakhtunkhwa',
          district: 'Chitral',
        }),
      ).rejects.toMatchObject({
        status: 403,
        message: expect.stringContaining('Settings > Secrets'),
      });
    } finally {
      if (previous !== undefined) {
        process.env.GEMINI_API_KEY = previous;
      }
    }
  });
});

