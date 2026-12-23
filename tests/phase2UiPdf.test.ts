import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { LegalAidContact, RoadmapPayload } from '../src/types/legal.ts';
import i18n from '../src/i18n/config.ts';
import { ClarificationModal } from '../src/components/ClarificationModal.tsx';
import { RoadmapDashboard } from '../src/components/RoadmapDashboard.tsx';
import {
  buildClarificationSavePayload,
  getEvidenceTierLabel,
  isSafeHttpUrl,
  resolveEvidenceTier,
  resolveRoadmapOverallTier,
} from '../src/utils/evidenceDisplay.ts';
import { buildPdfContentModel, exportRoadmapPdf } from '../src/utils/pdfExport.ts';

const pdfTextCalls: string[] = [];
const pdfSaveCalls: string[] = [];

vi.mock('jspdf', () => {
  return {
    jsPDF: class MockJsPDF {
      internal = {
        pageSize: {
          getWidth: () => 595,
          getHeight: () => 842,
        },
      };
      setFillColor() {}
      setDrawColor() {}
      setTextColor() {}
      setFont() {}
      setFontSize() {}
      rect() {}
      addPage() {}
      addImage() {}
      getImageProperties() {
        return { width: 1240, height: 1000 };
      }
      splitTextToSize(text: string) {
        return [String(text)];
      }
      text(input: string | string[]) {
        if (Array.isArray(input)) {
          pdfTextCalls.push(...input.map(String));
        } else {
          pdfTextCalls.push(String(input));
        }
      }
      save(filename: string) {
        pdfSaveCalls.push(filename);
      }
    },
  };
});

const SAMPLE_CONTACTS: LegalAidContact[] = [
  {
    id: 'aid-kp-pas',
    name: 'KP Police Public Assistance Service (PAS)',
    coverage: 'Khyber Pakhtunkhwa',
    phone: '0800-00400',
    category: 'KP & Chitral',
    services: 'Police complaint facilitation',
  },
  {
    id: 'aid-kp-bolo',
    name: 'KP Bolo Helpline',
    coverage: 'Khyber Pakhtunkhwa',
    phone: '0800-22227',
    category: 'KP & Chitral',
    services: 'Women protection and referral',
  },
  {
    id: 'aid-madadgar-1098',
    name: 'Madadgar National Helpline',
    coverage: 'National',
    phone: '1098',
    category: 'National',
    services: 'Child and women legal support',
  },
  {
    id: 'aid-police-15',
    name: 'Police Emergency',
    coverage: 'National',
    phone: '15',
    category: 'Emergency',
    services: 'Immediate emergency response',
  },
  {
    id: 'aid-rescue-1122',
    name: 'Rescue 1122',
    coverage: 'National',
    phone: '1122',
    category: 'Emergency',
    services: 'Medical and rescue emergency',
  },
  {
    id: 'aid-cpwc-1121',
    name: 'Child Protection Helpline',
    coverage: 'National',
    phone: '1121',
    category: 'Emergency',
    services: 'Child protection support',
  },
  {
    id: 'aid-nccia-1799',
    name: 'NCCIA Cybercrime Helpline',
    coverage: 'National',
    phone: '1799',
    category: 'National',
    services: 'Cybercrime complaints',
  },
  {
    id: 'aid-mohr-1099',
    name: 'Ministry of Human Rights Helpline',
    coverage: 'National',
    phone: '1099',
    category: 'National',
    services: 'Human rights complaints',
  },
  {
    id: 'aid-nadra-1777',
    name: 'NADRA Helpline',
    coverage: 'National',
    phone: '1777',
    category: 'National',
    services: 'CNIC and succession inquiries',
  },
  {
    id: 'aid-chitral-dlec',
    name: 'Chitral DLEC',
    coverage: 'Chitral',
    phone: 'District Court Complex',
    category: 'KP & Chitral',
    services: 'In-person legal empowerment',
  },
  {
    id: 'aid-chitral-bar',
    name: 'Chitral Bar Free Legal Aid',
    coverage: 'Chitral',
    phone: 'Bar Room Chitral',
    category: 'KP & Chitral',
    services: 'In-person lawyer referral',
  },
];

function makeBaseRoadmap(overrides: Partial<RoadmapPayload> = {}): RoadmapPayload {
  return {
    summaryTitle: 'FIR Refusal Procedure in Chitral',
    plainLanguageSummary: 'Steps to escalate refusal to register an FIR under Section 154 CrPC.',
    domain: 'police_fir',
    domainLabel: 'Police & FIR',
    jurisdiction: 'Khyber Pakhtunkhwa',
    district: 'Chitral (Lower & Upper)',
    urgency: 'Routine',
    disclaimer: 'General legal information only, not legal advice.',
    overallVerification: 'Unavailable',
    overallEvidenceTier: 'official_reference_pending_review',
    authority: {
      departmentName: 'Police Station / DPO Office',
      officeLevel: 'Chitral',
      addressGuidance: 'Visit local Police Station or DPO office.',
      contactNumber: '0800-00400',
      officeHours: 'Mon-Fri',
      portalUrl: 'https://kppolice.gov.pk',
      verificationStatus: 'Unavailable',
      evidenceTier: 'official_reference_pending_review',
      sourceCodeId: 'PK-CRPC-154',
    },
    steps: [
      {
        stepNumber: 1,
        title: 'Submit written complaint',
        description: 'Deliver written application requesting FIR registration.',
        estimatedTime: '1 day',
        officeOrPortal: 'Local Police Station',
        verificationStatus: 'Unavailable',
        evidenceTier: 'official_reference_pending_review',
        citationCodeId: 'PK-CRPC-154',
        supportingExcerpt: 'Officer in charge must enter information of a cognizable offence.',
      },
      {
        stepNumber: 2,
        title: 'Request copy of record',
        description: 'Note any unverified local fee estimate directly at the office.',
        estimatedTime: 'Unavailable — confirm directly at office',
        officeOrPortal: 'District Court',
        verificationStatus: 'Unavailable',
        evidenceTier: 'unverified_ai_guidance',
        unverifiedReasons: ['Unverified fee/amount mentioned (Rs. 500) not present in cited source.'],
      },
    ],
    documents: [
      {
        id: 'doc-cnic',
        name: 'CNIC Copy',
        details: 'Photocopy of applicant CNIC.',
        mandatory: true,
        verificationStatus: 'Unavailable',
        evidenceTier: 'official_reference_pending_review',
        citationCodeId: 'PK-CRPC-154',
      },
      {
        id: 'doc-extra',
        name: 'Local Affidavit',
        details: 'Ask counter staff whether needed.',
        mandatory: false,
        verificationStatus: 'Unavailable',
        evidenceTier: 'unavailable',
      },
    ],
    citations: [
      {
        codeId: 'PK-CRPC-154',
        sourceDatabase: 'Pakistan Code',
        sourceAuthority: 'Ministry of Law and Justice',
        sourceOrigin: 'internal_kb',
        evidenceTier: 'official_reference_pending_review',
        actTitle: 'Code of Criminal Procedure 1898',
        sectionRef: 'Section 154',
        jurisdiction: 'Federal / National',
        officialUrl: 'https://pakistancode.gov.pk/english/UY2FqaJw1-apaUY2Fqa-apaUY2Fqa-sg-jjjjjjjjjjjjj',
        publicationDate: '1898-03-22',
        amendmentStatus: 'amended',
        verifiedDate: '2026-01-15',
        lastReviewedAt: '2026-02-01',
        reviewStatus: 'pending_review',
        contentVersion: 2,
        verificationStatus: 'Unavailable',
        excerpt: 'Information in cognizable cases.',
      },
    ],
    externalReferences: [],
    unavailableClaims: [
      {
        topic: 'Local station counter hours',
        reason: 'Not present in official knowledge base.',
        status: 'Unavailable',
      },
    ],
    legalAidContacts: SAMPLE_CONTACTS.slice(0, 3),
    agentTrace: {
      classifierDomain: 'police_fir',
      retrievedProvisionCount: 1,
      usedCitationCount: 1,
      verifiedCitationCount: 0,
      externalReferenceCount: 0,
      externalSearchTriggered: false,
      strippedUnverifiedCount: 1,
    },
    ...overrides,
  };
}

function renderWithI18n(node: React.ReactElement): string {
  return renderToStaticMarkup(React.createElement(I18nextProvider, { i18n }, node));
}

describe('Phase 2 Step 3 — evidenceDisplay helpers', () => {
  it('never grants verified_source to pending_review, external, or unreviewed legacy records', () => {
    expect(
      resolveEvidenceTier({
        evidenceTier: 'verified_source',
        reviewStatus: 'pending_review',
        verificationStatus: 'Verified',
      }),
    ).toBe('official_reference_pending_review');

    expect(
      resolveEvidenceTier({
        evidenceTier: 'verified_source',
        sourceOrigin: 'external_official_search',
        verificationStatus: 'Verified',
      }),
    ).toBe('external_official_reference');

    expect(
      resolveEvidenceTier({
        sourceOrigin: 'internal_kb',
        reviewStatus: 'approved',
        verificationStatus: 'Verified',
      }),
    ).toBe('verified_source');

    // Legacy record lacking reviewStatus & evidenceTier:
    expect(resolveEvidenceTier({ verificationStatus: 'Verified' })).toBe(
      'official_reference_pending_review',
    );
    expect(resolveEvidenceTier({ verificationStatus: 'Unavailable' })).toBe('unavailable');
  });

  it('resolves overall tier conservatively for legacy roadmaps', () => {
    const legacyRoadmap = makeBaseRoadmap({
      overallEvidenceTier: undefined,
      overallVerification: 'Verified',
      citations: [
        {
          codeId: 'LEGACY-1',
          sourceDatabase: 'Pakistan Code',
          actTitle: 'Legacy Act',
          sectionRef: 'Section 1',
          jurisdiction: 'Federal / National',
          officialUrl: 'https://pakistancode.gov.pk',
          verifiedDate: '2026-01-15',
          verificationStatus: 'Verified',
          excerpt: 'Legacy excerpt.',
        },
      ],
    });
    expect(resolveRoadmapOverallTier(legacyRoadmap)).toBe('official_reference_pending_review');
  });

  it('validates safe HTTP(S) URLs and builds clarification save payloads without blanks', () => {
    expect(isSafeHttpUrl('https://pakistancode.gov.pk')).toBe(true);
    expect(isSafeHttpUrl('')).toBe(false);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);

    const payload = buildClarificationSavePayload(
      [
        { id: 'q1', question: 'Where did the incident happen?', options: ['Chitral', 'Other'], required: true },
        { id: 'q2', question: 'Optional note?', options: [], required: false },
      ],
      { q1: '  Chitral  ', q2: '   ' },
    );

    expect(payload).toEqual({
      clarifications: { q1: 'Chitral' },
      clarificationQA: [
        { id: 'q1', question: 'Where did the incident happen?', answer: 'Chitral' },
      ],
    });

    expect(buildClarificationSavePayload([], { q1: '   ' })).toEqual({});
  });
});

describe('Phase 2 Step 3 — RoadmapDashboard SSR', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('shows green verified badge ONLY for human-approved verified_source items', () => {
    const approvedRoadmap = makeBaseRoadmap({
      overallVerification: 'Verified',
      overallEvidenceTier: 'verified_source',
      authority: {
        ...makeBaseRoadmap().authority,
        verificationStatus: 'Verified',
        evidenceTier: 'verified_source',
      },
      citations: [
        {
          ...makeBaseRoadmap().citations[0],
          reviewStatus: 'approved',
          verificationStatus: 'Verified',
          evidenceTier: 'verified_source',
        },
      ],
    });

    const html = renderWithI18n(
      React.createElement(RoadmapDashboard, {
        roadmap: approvedRoadmap,
        language: 'en',
        checkedDocuments: [],
        completedSteps: [],
        onToggleDocument: () => {},
        onToggleStep: () => {},
        onBackToIntake: () => {},
        isSaved: false,
        isSaving: false,
        onSaveRoadmap: () => {},
      }),
    );

    expect(html).toContain('data-evidence-tier="verified_source"');
    expect(html).toContain('Verified Official Source');
    expect(html).toContain('data-evidence-tier="unverified_ai_guidance"');
    expect(html).toContain('data-evidence-tier="unavailable"');
    expect(html).toContain('Unverified fee/amount mentioned (Rs. 500)');
    expect(html).toContain('Officer in charge must enter information of a cognizable offence.');
  });

  it('renders pending-review, external references, provenance, and clarification context without claiming Verified', () => {
    const roadmap = makeBaseRoadmap({
      clarificationContext: [
        { id: 'q1', question: 'Did you visit the police station?', answer: 'Yes, yesterday' },
      ],
      externalReferences: [
        {
          id: 'ext-1',
          title: 'Official KP Legislation Notice',
          officialUrl: 'https://kp.gov.pk/notice',
          domain: 'kp.gov.pk',
          snippet: 'Public guidance published on official KP government portal.',
          retrievedAt: '2026-12-21T10:00:00.000Z',
          sourceOrigin: 'external_official_search',
          evidenceTier: 'external_official_reference',
          reviewStatus: 'pending_review',
        },
      ],
    });

    const html = renderWithI18n(
      React.createElement(RoadmapDashboard, {
        roadmap,
        language: 'en',
        checkedDocuments: [],
        completedSteps: [],
        onToggleDocument: () => {},
        onToggleStep: () => {},
        onBackToIntake: () => {},
        isSaved: false,
        isSaving: false,
        onSaveRoadmap: () => {},
      }),
    );

    expect(html).not.toContain('data-evidence-tier="verified_source"');
    expect(html).not.toContain('Verified Official Source');
    expect(html).toContain('Official Reference (Pending Review)');
    expect(html).toContain('data-testid="external-references-section"');
    expect(html).toContain('External Official Reference (Pending Review)');
    expect(html).toContain('kp.gov.pk');
    expect(html).toContain('2026-12-21');
    expect(html).toContain('Ministry of Law and Justice');
    expect(html).toContain('Amended');
    expect(html).toContain('Pending review');
    expect(html).toContain('2026-02-01');
    expect(html).toContain('v2');
    expect(html).toContain('Did you visit the police station?');
    expect(html).toContain('Yes, yesterday');
  });

  it('shows urgent helpline banner prominently for Urgent cases and guards empty portalUrl', () => {
    const urgentRoadmap = makeBaseRoadmap({
      urgency: 'Urgent',
      legalAidContacts: SAMPLE_CONTACTS.slice(0, 4),
      authority: {
        ...makeBaseRoadmap().authority,
        portalUrl: '',
      },
    });

    const html = renderWithI18n(
      React.createElement(RoadmapDashboard, {
        roadmap: urgentRoadmap,
        language: 'en',
        checkedDocuments: [],
        completedSteps: [],
        onToggleDocument: () => {},
        onToggleStep: () => {},
        onBackToIntake: () => {},
        isSaved: false,
        isSaving: false,
        onSaveRoadmap: () => {},
      }),
    );

    expect(html).toContain('data-testid="urgent-helpline-banner"');
    expect(html).toContain('href="tel:080000400"');
    expect(html).toContain('href="tel:080022227"');
    expect(html).toContain('href="tel:1098"');
    expect(html).toContain('href="tel:15"');
    expect(html).not.toContain('href=""');
  });

  it('handles legacy saved roadmaps missing Phase 2 fields without throwing', () => {
    const legacyRoadmap: RoadmapPayload = {
      ...makeBaseRoadmap(),
      overallEvidenceTier: undefined,
      externalReferences: undefined,
      clarificationContext: undefined,
      citations: [
        {
          codeId: 'LEGACY-PK-1',
          sourceDatabase: 'Pakistan Code',
          actTitle: 'Legacy Act 1961',
          sectionRef: 'Section 5',
          jurisdiction: 'Federal / National',
          officialUrl: 'https://pakistancode.gov.pk',
          verifiedDate: '2026-01-15',
          verificationStatus: 'Verified',
          excerpt: 'Old record before Phase 2.',
        },
      ],
    };

    const html = renderWithI18n(
      React.createElement(RoadmapDashboard, {
        roadmap: legacyRoadmap,
        language: 'en',
        checkedDocuments: [],
        completedSteps: [],
        onToggleDocument: () => {},
        onToggleStep: () => {},
        onBackToIntake: () => {},
        isSaved: true,
        isSaving: false,
        onSaveRoadmap: () => {},
      }),
    );

    expect(html).not.toContain('data-evidence-tier="verified_source"');
    expect(html).toContain('Official Reference (Pending Review)');
    expect(html).not.toContain('data-testid="urgent-helpline-banner"');
    expect(html).not.toContain('data-testid="elevated-threat-banner"');
  });

  it('shows calm elevated-threat safety guidance without urgent emergency banner for elevated_threat roadmaps', () => {
    const elevatedRoadmap = makeBaseRoadmap({
      urgency: 'Priority',
      safetyLevel: 'elevated_threat',
      safetyGuidance: ['Preserve screenshots and chat exports.', 'Avoid confronting the person directly.'],
    });

    const html = renderWithI18n(
      React.createElement(RoadmapDashboard, {
        roadmap: elevatedRoadmap,
        language: 'en',
        checkedDocuments: [],
        completedSteps: [],
        onToggleDocument: () => {},
        onToggleStep: () => {},
        onBackToIntake: () => {},
        isSaved: false,
        isSaving: false,
        onSaveRoadmap: () => {},
      }),
    );

    expect(html).toContain('data-testid="elevated-threat-banner"');
    expect(html).not.toContain('data-testid="urgent-helpline-banner"');
    expect(html).toContain('Preserve screenshots and chat exports.');
    expect(html).toContain('Avoid confronting the person directly.');
  });

  it('omits both urgent and elevated-threat banners for safetyLevel none', () => {
    const routineRoadmap = makeBaseRoadmap({
      urgency: 'Routine',
      safetyLevel: 'none',
    });

    const html = renderWithI18n(
      React.createElement(RoadmapDashboard, {
        roadmap: routineRoadmap,
        language: 'en',
        checkedDocuments: [],
        completedSteps: [],
        onToggleDocument: () => {},
        onToggleStep: () => {},
        onBackToIntake: () => {},
        isSaved: false,
        isSaving: false,
        onSaveRoadmap: () => {},
      }),
    );

    expect(html).not.toContain('data-testid="urgent-helpline-banner"');
    expect(html).not.toContain('data-testid="elevated-threat-banner"');
  });
});

describe('Phase 2 Step 3 — ClarificationModal urgent helplines', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('renders urgent helplines immediately when returned by backend', () => {
    const html = renderWithI18n(
      React.createElement(ClarificationModal, {
        questions: [
          { id: 'q1', question: 'Where did it happen?', options: ['Chitral'], required: true },
        ],
        isSubmitting: false,
        urgency: 'Urgent',
        urgentContacts: SAMPLE_CONTACTS.slice(0, 3),
        onSubmitAnswers: () => {},
        onSkip: () => {},
        onClose: () => {},
      }),
    );

    expect(html).toContain('data-testid="clarification-urgent-helplines"');
    expect(html).toContain('0800-00400');
    expect(html).toContain('0800-22227');
    expect(html).toContain('1098');
    expect(html).toContain('href="tel:080000400"');
    expect(html).toContain('href="tel:080022227"');
    expect(html).toContain('href="tel:1098"');
  });

  it('omits urgent helpline banner when no urgentContacts are supplied', () => {
    const html = renderWithI18n(
      React.createElement(ClarificationModal, {
        questions: [
          { id: 'q1', question: 'Which district?', options: ['Chitral'], required: true },
        ],
        isSubmitting: false,
        onSubmitAnswers: () => {},
        onSkip: () => {},
        onClose: () => {},
      }),
    );

    expect(html).not.toContain('data-testid="clarification-urgent-helplines"');
    expect(html).not.toContain('data-testid="clarification-elevated-threat-notice"');
  });

  it('renders calm elevated-threat notice without urgent banner when safetyLevel is elevated_threat', () => {
    const html = renderWithI18n(
      React.createElement(ClarificationModal, {
        questions: [
          { id: 'q1', question: 'Have you saved screenshots?', options: ['Yes', 'No'], required: true },
        ],
        isSubmitting: false,
        urgency: 'Priority',
        safetyLevel: 'elevated_threat',
        safetyGuidance: ['Keep a dated log of every message or incident.'],
        onSubmitAnswers: () => {},
        onSkip: () => {},
        onClose: () => {},
      }),
    );

    expect(html).toContain('data-testid="clarification-elevated-threat-notice"');
    expect(html).not.toContain('data-testid="clarification-urgent-helplines"');
    expect(html).toContain('Keep a dated log of every message or incident.');
  });
});

describe('Phase 2 Step 3 — i18n evidence-tier copy consistency', () => {
  const tiers = [
    'verified_source',
    'official_reference_pending_review',
    'external_official_reference',
    'unverified_ai_guidance',
    'unavailable',
  ] as const;

  it('defines distinct accurate labels in English, Urdu, and Roman Urdu without misleading Verified claims', async () => {
    for (const lang of ['en', 'ur', 'roman'] as const) {
      await i18n.changeLanguage(lang);
      const labels = tiers.map((tier) => i18n.t(`evidence.tiers.${tier}`));

      // All 5 tier labels must exist and be distinct.
      expect(new Set(labels).size).toBe(5);
      for (const tier of tiers) {
        expect(i18n.t(`evidence.tiers.${tier}`)).toBe(getEvidenceTierLabel(tier, lang));
      }

      const pendingLabel = i18n.t('evidence.tiers.official_reference_pending_review');
      const externalLabel = i18n.t('evidence.tiers.external_official_reference');

      if (lang === 'en') {
        expect(pendingLabel).not.toMatch(/\bVerified\b/i);
        expect(externalLabel).not.toMatch(/\bVerified\b/i);
        expect(i18n.t('roadmap.citationsHeading')).not.toMatch(/\bVerified\b/i);
        expect(i18n.t('clarification.continueBtn')).not.toMatch(/\bVerified\b/i);
      } else if (lang === 'ur') {
        expect(pendingLabel).not.toContain('تصدیق شدہ');
        expect(externalLabel).not.toContain('تصدیق شدہ');
        expect(i18n.t('roadmap.citationsHeading')).not.toContain('تصدیق شدہ');
        expect(i18n.t('clarification.continueBtn')).not.toContain('تصدیق شدہ');
      } else {
        expect(pendingLabel).not.toMatch(/\bTasdeeq Shuda\b/i);
        expect(externalLabel).not.toMatch(/\bTasdeeq Shuda\b/i);
        expect(i18n.t('roadmap.citationsHeading')).not.toMatch(/\bTasdeeq Shuda\b/i);
        expect(i18n.t('clarification.continueBtn')).not.toMatch(/\bTasdeeq Shuda\b/i);
      }
    }
  });

  it('defines non-empty elevated-threat title and subtitle in English, Urdu, and Roman Urdu', async () => {
    for (const lang of ['en', 'ur', 'roman'] as const) {
      await i18n.changeLanguage(lang);
      const title = i18n.t('evidence.elevatedThreatTitle');
      const subtitle = i18n.t('evidence.elevatedThreatSubtitle');
      expect(title.trim().length).toBeGreaterThan(0);
      expect(subtitle.trim().length).toBeGreaterThan(0);
      expect(title).not.toBe('evidence.elevatedThreatTitle');
      expect(subtitle).not.toBe('evidence.elevatedThreatSubtitle');
    }
  });
});

describe('Phase 2 Step 3 — PDF content model & export', () => {
  beforeEach(() => {
    pdfTextCalls.length = 0;
    pdfSaveCalls.length = 0;
  });

  it('includes all legalAidContacts without truncating at 6 and avoids claiming pending/external items are Verified', () => {
    const roadmap = makeBaseRoadmap({
      urgency: 'Urgent',
      legalAidContacts: SAMPLE_CONTACTS,
      authority: {
        ...makeBaseRoadmap().authority,
        portalUrl: '',
      },
      externalReferences: [
        {
          id: 'ext-1',
          title: 'Pakistan Code Reference',
          officialUrl: 'https://pakistancode.gov.pk/ref',
          domain: 'pakistancode.gov.pk',
          snippet: 'Snippet text.',
          retrievedAt: '2026-12-21T08:00:00.000Z',
          sourceOrigin: 'external_official_search',
          evidenceTier: 'external_official_reference',
          reviewStatus: 'pending_review',
        },
      ],
    });

    const model = buildPdfContentModel(roadmap, 'en', ['doc-cnic'], [1]);
    expect(model.allLegalAidContacts).toHaveLength(11);
    expect(model.showUrgentBanner).toBe(true);
    expect(model.urgentContacts).toHaveLength(11);
    expect(model.authorityPortalDisplay).toBe('Unavailable');
    expect(model.citations[0].tierLabel).toBe('Official Reference (Pending Review)');
    expect(model.externalReferences[0].tierLabel).toBe(
      'External Official Reference (Pending Review)',
    );

    exportRoadmapPdf(roadmap, 'en', ['doc-cnic'], [1]);
    const allText = pdfTextCalls.join('\n');
    expect(allText).not.toContain('VERIFIED OFFICIAL STATUTES');
    expect(allText).toContain('OFFICIAL REFERENCE (PENDING REVIEW)');
    expect(allText).toContain('EXTERNAL OFFICIAL-SOURCE REFERENCES (PENDING REVIEW)');
    expect(allText).toContain('1799'); // 7th contact
    expect(allText).toContain('1099'); // 8th contact
    expect(allText).toContain('1777'); // 9th contact
    expect(allText).toContain('Chitral DLEC'); // 10th contact
    expect(allText).toContain('Chitral Bar Free Legal Aid'); // 11th contact
    expect(pdfSaveCalls).toHaveLength(1);
  });

  it('preserves Urdu headings and evidence-tier labels in Urdu PDF model', () => {
    const roadmap = makeBaseRoadmap({
      urgency: 'Urgent',
      legalAidContacts: SAMPLE_CONTACTS.slice(0, 4),
    });

    const urModel = buildPdfContentModel(roadmap, 'ur', [], []);
    expect(urModel.headerTitle).toContain('اپنا وکیل');
    expect(urModel.overallTierLabel).toBe('سرکاری حوالہ (جائزہ زیر التوا)');
    expect(urModel.urgentHeading).toContain('فوری تحفظ');
    expect(urModel.citationsHeading).toContain('اندرونی قانونی حوالہ جات');
    expect(urModel.allLegalAidContacts).toHaveLength(4);
  });
});
