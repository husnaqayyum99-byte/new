import { jsPDF } from 'jspdf';
import type { AppLanguage, EvidenceTier, LegalAidContact, RoadmapPayload } from '../types/legal.ts';
import {
  getEvidenceTierLabel,
  isSafeHttpUrl,
  resolveEvidenceTier,
  resolveRoadmapOverallTier,
} from './evidenceDisplay.ts';

function hasNonLatinScript(text: string): boolean {
  return /[^\u0000-\u024F\s\p{P}]/u.test(text);
}

export interface PdfContentModel {
  language: AppLanguage;
  headerTitle: string;
  overallTier: EvidenceTier;
  overallTierLabel: string;
  showUrgentBanner: boolean;
  urgentHeading: string;
  urgentContacts: LegalAidContact[];
  authorityTier: EvidenceTier;
  authorityTierLabel: string;
  authorityPortalDisplay: string;
  steps: Array<{
    stepNumber: number;
    title: string;
    description: string;
    estimatedTime: string;
    officeOrPortal: string;
    done: boolean;
    tier: EvidenceTier;
    tierLabel: string;
    citationCodeId?: string;
    unverifiedReasons?: string[];
  }>;
  documents: Array<{
    id: string;
    name: string;
    details: string;
    mandatory: boolean;
    checked: boolean;
    tier: EvidenceTier;
    tierLabel: string;
    citationCodeId?: string;
  }>;
  citationsHeading: string;
  citations: Array<{
    codeId: string;
    sourceDatabase: string;
    sourceAuthority?: string;
    actTitle: string;
    sectionRef: string;
    officialUrl: string;
    reviewStatus?: string;
    amendmentStatus?: string;
    reviewDate: string;
    tier: EvidenceTier;
    tierLabel: string;
  }>;
  externalReferencesHeading: string;
  externalReferences: Array<{
    id: string;
    title: string;
    domain: string;
    officialUrl: string;
    retrievedAt: string;
    tierLabel: string;
  }>;
  unavailableClaims: Array<{ topic: string; reason: string }>;
  allLegalAidContacts: LegalAidContact[];
}

export function buildPdfContentModel(
  roadmap: RoadmapPayload,
  language: AppLanguage,
  checkedDocs: string[] = [],
  completedSteps: number[] = [],
): PdfContentModel {
  const overallTier = resolveRoadmapOverallTier(roadmap);
  const authorityTier = resolveEvidenceTier(roadmap.authority);
  const allContacts = roadmap.legalAidContacts ?? [];
  const isUrdu = language === 'ur';

  return {
    language,
    headerTitle: isUrdu ? 'اپنا وکیل — قانونی رہنمائی ایکشن پلان' : 'APNA WAKEEL — ACTION PLAN',
    overallTier,
    overallTierLabel: getEvidenceTierLabel(overallTier, language),
    showUrgentBanner: roadmap.urgency === 'Urgent' && allContacts.length > 0,
    urgentHeading: isUrdu
      ? 'فوری تحفظ اور ایمرجنسی ہیلپ لائنز'
      : language === 'roman'
        ? 'FORI TAHAFFUZ AUR EMERGENCY HELPLINES'
        : 'URGENT SAFETY & EMERGENCY HELPLINES',
    urgentContacts: roadmap.urgency === 'Urgent' ? allContacts : [],
    authorityTier,
    authorityTierLabel: getEvidenceTierLabel(authorityTier, language),
    authorityPortalDisplay: isSafeHttpUrl(roadmap.authority.portalUrl)
      ? roadmap.authority.portalUrl
      : isUrdu
        ? 'دستیاب نہیں'
        : language === 'roman'
          ? 'Dastiyab Nahi'
          : 'Unavailable',
    steps: roadmap.steps.map((s) => {
      const tier = resolveEvidenceTier(s);
      return {
        stepNumber: s.stepNumber,
        title: s.title,
        description: s.description,
        estimatedTime: s.estimatedTime,
        officeOrPortal: s.officeOrPortal,
        done: completedSteps.includes(s.stepNumber),
        tier,
        tierLabel: getEvidenceTierLabel(tier, language),
        citationCodeId: s.citationCodeId,
        unverifiedReasons: s.unverifiedReasons,
      };
    }),
    documents: roadmap.documents.map((d) => {
      const tier = resolveEvidenceTier(d);
      return {
        id: d.id,
        name: d.name,
        details: d.details,
        mandatory: d.mandatory,
        checked: checkedDocs.includes(d.id),
        tier,
        tierLabel: getEvidenceTierLabel(tier, language),
        citationCodeId: d.citationCodeId,
      };
    }),
    citationsHeading: isUrdu
      ? 'اندرونی قانونی حوالہ جات اور جائزے کی حیثیت'
      : language === 'roman'
        ? 'ANDARUNI QANOONI HAWALAJAT AUR JAIZA STATUS'
        : 'INTERNAL LEGAL CITATIONS & REVIEW STATUS',
    citations: roadmap.citations.map((c) => {
      const tier = resolveEvidenceTier(c);
      return {
        codeId: c.codeId,
        sourceDatabase: c.sourceDatabase,
        sourceAuthority: c.sourceAuthority,
        actTitle: c.actTitle,
        sectionRef: c.sectionRef,
        officialUrl: isSafeHttpUrl(c.officialUrl) ? c.officialUrl : 'Unavailable',
        reviewStatus: c.reviewStatus,
        amendmentStatus: c.amendmentStatus,
        reviewDate: c.lastReviewedAt || c.verifiedDate,
        tier,
        tierLabel: getEvidenceTierLabel(tier, language),
      };
    }),
    externalReferencesHeading: isUrdu
      ? 'بیرونی سرکاری ذرائع کے حوالہ جات (جائزہ زیر التوا)'
      : language === 'roman'
        ? 'BAIRUNI SARKARI ZARYE KE HAWALAJAT (JAIZA BAQI)'
        : 'EXTERNAL OFFICIAL-SOURCE REFERENCES (PENDING REVIEW)',
    externalReferences: (roadmap.externalReferences ?? []).map((ref) => ({
      id: ref.id,
      title: ref.title,
      domain: ref.domain,
      officialUrl: isSafeHttpUrl(ref.officialUrl) ? ref.officialUrl : 'Unavailable',
      retrievedAt: ref.retrievedAt.slice(0, 10),
      tierLabel: getEvidenceTierLabel('external_official_reference', language),
    })),
    unavailableClaims: roadmap.unavailableClaims.map((u) => ({
      topic: u.topic,
      reason: u.reason,
    })),
    allLegalAidContacts: allContacts,
  };
}

function renderUrduToCanvasImage(roadmap: RoadmapPayload, model: PdfContentModel): string | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  const width = 1240;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const lines: Array<{ text: string; bold?: boolean; size?: number; color?: string }> = [
    { text: model.headerTitle, bold: true, size: 32, color: '#184230' },
    {
      text: `${roadmap.jurisdiction} · ${roadmap.district} · ${roadmap.domainLabel}`,
      size: 20,
      color: '#536158',
    },
    { text: `حیثیت: ${model.overallTierLabel}`, bold: true, size: 19, color: '#7a5a1b' },
    { text: ' ', size: 12 },
    { text: roadmap.summaryTitle, bold: true, size: 26, color: '#1a2620' },
    { text: roadmap.plainLanguageSummary, size: 20, color: '#33423a' },
    { text: ' ', size: 12 },
  ];

  if (model.showUrgentBanner) {
    lines.push({ text: model.urgentHeading, bold: true, size: 23, color: '#8f3b26' });
    for (const aid of model.urgentContacts) {
      lines.push({
        text: `• ${aid.name}: ${aid.phone} (${aid.coverage})`,
        bold: true,
        size: 19,
        color: '#5c2f1e',
      });
    }
    lines.push({ text: ' ', size: 12 });
  }

  lines.push(
    {
      text: `ذمہ دار دفتر: ${roadmap.authority.departmentName} (${model.authorityTierLabel})`,
      bold: true,
      size: 22,
      color: '#1a2620',
    },
    { text: `پتہ / رہنمائی: ${roadmap.authority.addressGuidance}`, size: 19, color: '#33423a' },
    { text: `رابطہ: ${roadmap.authority.contactNumber}`, size: 19, color: '#184230' },
    { text: `پورٹل: ${model.authorityPortalDisplay}`, size: 18, color: '#536158' },
    { text: ' ', size: 12 },
    { text: 'مرحلہ وار طریقہ کار:', bold: true, size: 23, color: '#b79662' },
    ...model.steps.map((s) => ({
      text: `${s.stepNumber}. ${s.title} [${s.tierLabel}] — ${s.description} (${s.estimatedTime})`,
      size: 19,
      color: '#1a2620',
    })),
    { text: ' ', size: 12 },
    { text: 'ضروری دستاویزات:', bold: true, size: 23, color: '#1a2620' },
    ...model.documents.map((d) => ({
      text: `• ${d.name} [${d.tierLabel}]: ${d.details}`,
      size: 19,
      color: '#1a2620',
    })),
  );

  if (model.citations.length > 0) {
    lines.push({ text: ' ', size: 12 });
    lines.push({ text: model.citationsHeading, bold: true, size: 22, color: '#184230' });
    for (const c of model.citations) {
      lines.push({
        text: `• ${c.sourceDatabase}: ${c.actTitle} (${c.sectionRef}) [${c.tierLabel}] — ${c.reviewDate}`,
        size: 18,
        color: '#33423a',
      });
    }
  }

  if (model.externalReferences.length > 0) {
    lines.push({ text: ' ', size: 12 });
    lines.push({ text: model.externalReferencesHeading, bold: true, size: 22, color: '#2d4f5c' });
    for (const ref of model.externalReferences) {
      lines.push({
        text: `• ${ref.title} (${ref.domain}) [${ref.tierLabel}] — ${ref.retrievedAt}`,
        size: 18,
        color: '#3e5259',
      });
    }
  }

  if (model.allLegalAidContacts.length > 0) {
    lines.push({ text: ' ', size: 12 });
    lines.push({
      text: 'مفت قانونی امداد اور ہیلپ لائنز:',
      bold: true,
      size: 22,
      color: '#184230',
    });
    for (const aid of model.allLegalAidContacts) {
      lines.push({
        text: `• ${aid.name}: ${aid.phone} (${aid.coverage})`,
        size: 18,
        color: '#33423a',
      });
    }
  }

  lines.push({ text: ' ', size: 12 });
  lines.push({ text: `انتباہ: ${roadmap.disclaimer}`, size: 17, color: '#536158' });

  const wrapped: Array<{ text: string; bold?: boolean; size: number; color: string }> = [];
  const maxWidth = width - 120;

  for (const item of lines) {
    const size = item.size ?? 20;
    const color = item.color ?? '#1a2620';
    ctx.font = `${item.bold ? '700' : '400'} ${size}px "Noto Naskh Arabic", "Public Sans", sans-serif`;
    const words = item.text.split(' ');
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        wrapped.push({ text: current, bold: item.bold, size, color });
        current = word;
      } else {
        current = test;
      }
    }
    if (current) wrapped.push({ text: current, bold: item.bold, size, color });
  }

  const totalHeight = Math.max(900, wrapped.reduce((acc, l) => acc + l.size + 16, 140));
  canvas.width = width;
  canvas.height = totalHeight;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, totalHeight);
  ctx.fillStyle = '#184230';
  ctx.fillRect(0, 0, width, 14);
  ctx.fillStyle = '#b79662';
  ctx.fillRect(0, 14, width, 4);

  let y = 80;
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  for (const line of wrapped) {
    ctx.font = `${line.bold ? '700' : '400'} ${line.size}px "Noto Sans Urdu", "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = line.color;
    ctx.fillText(line.text, width - 60, y);
    y += line.size + 16;
  }

  return canvas.toDataURL('image/png');
}

export function exportRoadmapPdf(
  roadmap: RoadmapPayload,
  language: AppLanguage,
  checkedDocs: string[] = [],
  completedSteps: number[] = [],
): void {
  const model = buildPdfContentModel(roadmap, language, checkedDocs, completedSteps);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  if (language === 'ur' || hasNonLatinScript(roadmap.summaryTitle)) {
    const dataUrl = renderUrduToCanvasImage(roadmap, model);
    if (dataUrl) {
      const imgProps = doc.getImageProperties(dataUrl);
      const pdfImgWidth = pageWidth - 40;
      const pdfImgHeight = (imgProps.height * pdfImgWidth) / imgProps.width;
      const usableHeight = pageHeight - 40;
      if (pdfImgHeight <= usableHeight) {
        doc.addImage(dataUrl, 'PNG', 20, 20, pdfImgWidth, pdfImgHeight);
      } else {
        let offsetY = 0;
        let first = true;
        while (offsetY < pdfImgHeight) {
          if (!first) doc.addPage();
          doc.addImage(dataUrl, 'PNG', 20, 20 - offsetY, pdfImgWidth, pdfImgHeight);
          offsetY += usableHeight;
          first = false;
        }
      }
      doc.save(`apna-wakeel-${roadmap.domain}-${Date.now()}.pdf`);
      return;
    }
  }

  const margin = 44;
  const maxTextWidth = pageWidth - margin * 2;
  let y = 48;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 50) {
      doc.addPage();
      y = 48;
    }
  };

  // Top Header Bar (Forest Green & Brass)
  doc.setFillColor(24, 66, 48); // #184230
  doc.rect(0, 0, pageWidth, 68, 'F');
  doc.setFillColor(183, 150, 98); // #b79662
  doc.rect(0, 68, pageWidth, 4, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(model.headerTitle, margin, 32);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(227, 218, 200);
  doc.text(
    `${roadmap.jurisdiction} | ${roadmap.district} | ${roadmap.domainLabel} | Generated ${new Date().toLocaleDateString()}`,
    margin,
    50,
  );

  y = 94;

  // Evidence Status Line
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(model.overallTier === 'verified_source' ? 24 : 122, model.overallTier === 'verified_source' ? 66 : 90, model.overallTier === 'verified_source' ? 48 : 27);
  doc.text(`STATUS: ${model.overallTierLabel.toUpperCase()}`, margin, y);
  y += 18;

  // Title & Summary
  doc.setTextColor(26, 38, 32);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  const titleLines = doc.splitTextToSize(roadmap.summaryTitle, maxTextWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 19 + 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(51, 66, 58);
  const summaryLines = doc.splitTextToSize(roadmap.plainLanguageSummary, maxTextWidth);
  doc.text(summaryLines, margin, y);
  y += summaryLines.length * 14 + 14;

  // Disclaimer Box
  ensureSpace(48);
  doc.setDrawColor(214, 204, 183);
  doc.setFillColor(250, 246, 238);
  const discLines = doc.splitTextToSize(
    `Legal Information Notice: ${roadmap.disclaimer}`,
    maxTextWidth - 20,
  );
  const boxHeight = discLines.length * 13 + 16;
  doc.rect(margin, y, maxTextWidth, boxHeight, 'FD');
  doc.setFontSize(9);
  doc.setTextColor(83, 97, 88);
  doc.text(discLines, margin + 10, y + 14);
  y += boxHeight + 16;

  // Urgent Helplines Block (Top placement for Urgent cases)
  if (model.showUrgentBanner) {
    ensureSpace(50);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(143, 59, 38);
    doc.text(model.urgentHeading, margin, y);
    y += 14;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(92, 47, 30);
    for (const aid of model.urgentContacts) {
      const line = `• ${aid.name}: ${aid.phone} (${aid.coverage})`;
      const split = doc.splitTextToSize(line, maxTextWidth);
      ensureSpace(split.length * 13);
      doc.text(split, margin, y);
      y += split.length * 13;
    }
    y += 12;
  }

  // Authority Card
  ensureSpace(95);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(26, 38, 32);
  doc.text(`RESPONSIBLE AUTHORITY [${model.authorityTierLabel.toUpperCase()}]`, margin, y);
  y += 16;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(roadmap.authority.departmentName, margin, y);
  y += 14;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 66, 58);
  const authLines = [
    `Where to go: ${roadmap.authority.addressGuidance}`,
    `Contact: ${roadmap.authority.contactNumber}`,
    `Hours: ${roadmap.authority.officeHours}`,
    `Portal: ${model.authorityPortalDisplay}`,
  ];
  for (const line of authLines) {
    const split = doc.splitTextToSize(line, maxTextWidth);
    ensureSpace(split.length * 13);
    doc.text(split, margin, y);
    y += split.length * 13 + 2;
  }
  y += 12;

  // Steps
  ensureSpace(40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(26, 38, 32);
  doc.text('STEP-BY-STEP PROCEDURE', margin, y);
  y += 16;

  for (const step of model.steps) {
    const doneMark = step.done ? '[DONE] ' : '';
    const head = `${doneMark}${String(step.stepNumber).padStart(2, '0')}. ${step.title} [${step.tierLabel}]`;
    const headLines = doc.splitTextToSize(head, maxTextWidth);
    const descLines = doc.splitTextToSize(step.description, maxTextWidth - 16);
    const metaLine = `Office/Portal: ${step.officeOrPortal}  |  Est. Time: ${step.estimatedTime}${step.citationCodeId ? `  |  Ref: ${step.citationCodeId}` : ''}`;
    ensureSpace(24 + (headLines.length + descLines.length) * 13);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(26, 38, 32);
    doc.text(headLines, margin, y);
    y += headLines.length * 13 + 2;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 66, 58);
    doc.text(descLines, margin + 12, y);
    y += descLines.length * 13 + 2;

    doc.setFontSize(8.5);
    doc.setTextColor(83, 97, 88);
    doc.text(doc.splitTextToSize(metaLine, maxTextWidth - 16), margin + 12, y);
    y += 16;
  }
  y += 6;

  // Documents
  ensureSpace(40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(26, 38, 32);
  doc.text('REQUIRED DOCUMENTS CHECKLIST', margin, y);
  y += 16;

  for (const item of model.documents) {
    const checked = item.checked ? '[X]' : '[ ]';
    const text = `${checked} ${item.name} (${item.mandatory ? 'Mandatory' : 'If applicable'} — ${item.tierLabel})`;
    const split = doc.splitTextToSize(text, maxTextWidth);
    const detailsSplit = doc.splitTextToSize(item.details, maxTextWidth - 18);
    ensureSpace((split.length + detailsSplit.length) * 13 + 8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(26, 38, 32);
    doc.text(split, margin, y);
    y += split.length * 13;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(83, 97, 88);
    doc.text(detailsSplit, margin + 16, y);
    y += detailsSplit.length * 12 + 8;
  }

  // Internal Citations
  if (model.citations.length > 0) {
    ensureSpace(50);
    y += 6;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(24, 66, 48);
    doc.text(model.citationsHeading, margin, y);
    y += 16;

    for (const cite of model.citations) {
      const metaParts = [
        cite.tierLabel,
        cite.sourceAuthority ? `Authority: ${cite.sourceAuthority}` : '',
        cite.amendmentStatus ? `Amendment: ${cite.amendmentStatus}` : '',
        `Date: ${cite.reviewDate}`,
      ]
        .filter(Boolean)
        .join(' | ');
      const citeLine = `• ${cite.sourceDatabase}: ${cite.actTitle} (${cite.sectionRef}) [${metaParts}] — ${cite.officialUrl}`;
      const split = doc.splitTextToSize(citeLine, maxTextWidth);
      ensureSpace(split.length * 13 + 6);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(51, 66, 58);
      doc.text(split, margin, y);
      y += split.length * 12.5 + 4;
    }
  }

  // External Official-Source References (Pending Review)
  if (model.externalReferences.length > 0) {
    ensureSpace(50);
    y += 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(45, 79, 92);
    doc.text(model.externalReferencesHeading, margin, y);
    y += 15;

    for (const ref of model.externalReferences) {
      const line = `• ${ref.title} (${ref.domain}) [${ref.tierLabel} | Retrieved: ${ref.retrievedAt}] — ${ref.officialUrl}`;
      const split = doc.splitTextToSize(line, maxTextWidth);
      ensureSpace(split.length * 12.5 + 6);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(62, 82, 89);
      doc.text(split, margin, y);
      y += split.length * 12.5 + 4;
    }
  }

  // Unavailable items
  if (model.unavailableClaims.length > 0) {
    ensureSpace(45);
    y += 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(122, 90, 27);
    doc.text('UNVERIFIED / UNAVAILABLE DETAILS', margin, y);
    y += 14;
    for (const u of model.unavailableClaims) {
      const split = doc.splitTextToSize(`• ${u.topic}: ${u.reason}`, maxTextWidth);
      ensureSpace(split.length * 12 + 6);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(83, 97, 88);
      doc.text(split, margin, y);
      y += split.length * 12 + 4;
    }
  }

  // Free Legal Aid & Emergency Helplines Footer (ALL contacts included — no truncation)
  if (model.allLegalAidContacts.length > 0) {
    ensureSpace(60);
    y += 10;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(26, 38, 32);
    doc.text('FREE LEGAL AID & EMERGENCY HELPLINES', margin, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(51, 66, 58);
    for (const aid of model.allLegalAidContacts) {
      const line = `• ${aid.name}: ${aid.phone} (${aid.coverage})`;
      const split = doc.splitTextToSize(line, maxTextWidth);
      ensureSpace(split.length * 13);
      doc.text(split, margin, y);
      y += split.length * 13;
    }
  }

  doc.save(`apna-wakeel-${roadmap.domain}-${Date.now()}.pdf`);
}
