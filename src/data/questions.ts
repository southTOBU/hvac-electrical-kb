import { ExamQuestion } from '../types';
import { QUESTIONS_BATCH_A } from './questionsBatchA';
import { QUESTIONS_BATCH_B1 } from './questionsBatchB1';
import { QUESTIONS_BATCH_B2 } from './questionsBatchB2';
import { QUESTIONS_BATCH_C } from './questionsBatchC';
import { AXIOM_CLUSTERS } from './derivationChains';

const RAW_QUESTIONS: ExamQuestion[] = [
  ...QUESTIONS_BATCH_A,
  ...QUESTIONS_BATCH_B1,
  ...QUESTIONS_BATCH_B2,
  ...QUESTIONS_BATCH_C,
];

/**
 * Build symmetric bidirectional `relatedIds` across Batch A, B, and C
 * so every foundational question automatically links to its sibling derivations & True/False variants.
 */
function buildSymmetricGraph(items: ExamQuestion[]): ExamQuestion[] {
  const adj: Record<string, Set<string>> = {};
  items.forEach((q) => {
    adj[q.id] = new Set<string>(q.relatedIds || []);
  });

  // 1. Symmetrize explicit relatedIds
  items.forEach((q) => {
    (q.relatedIds || []).forEach((targetId) => {
      if (adj[targetId] && targetId !== q.id) {
        adj[targetId].add(q.id);
      }
    });
  });

  // 2. Connect questions co-located inside the same AxiomStep (tight mutual derivation)
  AXIOM_CLUSTERS.forEach((cluster) => {
    cluster.steps.forEach((step) => {
      step.questionIds.forEach((idA) => {
        step.questionIds.forEach((idB) => {
          if (idA !== idB && adj[idA] && adj[idB]) {
            adj[idA].add(idB);
          }
        });
      });
    });
  });

  return items.map((q) => ({
    ...q,
    questionType: q.questionType || 'choice',
    relatedIds: Array.from(adj[q.id]).slice(0, 7),
  }));
}

export const ALL_QUESTIONS: ExamQuestion[] = buildSymmetricGraph(RAW_QUESTIONS);

export const QUESTION_BY_ID: Record<string, ExamQuestion> = Object.fromEntries(
  ALL_QUESTIONS.map((q) => [q.id, q])
);

export const AXIOM_BY_QID: Record<string, (typeof AXIOM_CLUSTERS)[number]> = {};
AXIOM_CLUSTERS.forEach((ax) => {
  const allIds = new Set([
    ...ax.choiceFoundationIds,
    ...ax.judgeVariantIds,
    ...ax.steps.flatMap((s) => s.questionIds),
  ]);
  allIds.forEach((qid) => {
    if (!AXIOM_BY_QID[qid]) {
      AXIOM_BY_QID[qid] = ax;
    }
  });
});
