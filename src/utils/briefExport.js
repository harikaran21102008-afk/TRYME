/**
 * Export serialization helpers for ScopeGuard briefs and client questions.
 */

export function getResolvedSection(draftBrief, editedSections, key) {
  return Object.prototype.hasOwnProperty.call(editedSections, key)
    ? editedSections[key]
    : draftBrief[key];
}

export function buildMarkdownBrief({ draftBrief, editedSections, checklistItems, questions }) {
  const getVal = (key) => getResolvedSection(draftBrief, editedSections, key);

  const checklistMd =
    checklistItems.length > 0
      ? checklistItems
          .map((i) => `- [${i.checked ? 'x' : ' '}] ${i.label}`)
          .join('\n')
      : '- To be confirmed';

  const questionsMd =
    questions.length > 0
      ? questions
          .map(
            (q, i) =>
              `${i + 1}. **[${q.risk} Risk — ${q.pillar}]** ${q.question}`
          )
          .join('\n')
      : 'None — all 6 pillars confirmed.';

  return `# Project Brief (Zero-Assumption Draft)

## Project Overview
${getVal('overview')}

## Confirmed Deliverables
${getVal('deliverables')}

## Functional Scope
${getVal('functionalScope')}

## Timeline & Milestones
${getVal('timeline')}

## Content & Asset Responsibilities
${getVal('contentOwnership')}

## Budget & Constraints
${getVal('budgetConstraints')}

## Acceptance Criteria
${getVal('acceptanceCriteria')}

## Explicitly Out of Scope
${getVal('outOfScope')}

## Deliverables & Verification Checklist
${checklistMd}

## Client Clarification Questions
${questionsMd}
`;
}

export function buildClientQuestionsText(questions) {
  return [
    'Hey! Thanks for sending this over. Before I put together a firm quote and timeline, could you clarify a few quick things?',
    '',
    ...questions.map(
      (q, i) => `${i + 1}. [${q.risk} Priority - ${q.pillar}] ${q.question}`
    ),
    '',
    'Once we lock these down, I can send over the final plan and schedule.',
  ].join('\n');
}

/**
 * Copy text using the async Clipboard API, falling back to execCommand on HTTP LAN origins.
 */
export async function copyTextToClipboard(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea selection copy on insecure HTTP origins
    }
  }

  if (typeof document === 'undefined') return false;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand('copy');
  } finally {
    document.body.removeChild(textarea);
  }
}
