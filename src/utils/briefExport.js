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
    'Hi! Before we finalize the project scope and timeline, could you please clarify a few quick details?',
    '',
    ...questions.map(
      (q, i) => `${i + 1}. [${q.risk} Priority - ${q.pillar}] ${q.question}`
    ),
    '',
    'Once confirmed, we can lock in the deliverables and schedule.',
  ].join('\n');
}
