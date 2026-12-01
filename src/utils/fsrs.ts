import { FsrsCardState } from '../types';

const STORAGE_KEY = 'electro_hvac_fsrs_v1';

export type FsrsMap = Record<string, FsrsCardState>;

export function loadFsrsState(): FsrsMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as FsrsMap) : {};
  } catch {
    return {};
  }
}

export function saveFsrsState(state: FsrsMap): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

/**
 * Lightweight FSRS v5-inspired memory scheduler tailored for 1400-question mastery.
 * Grades:
 *  - again: forgot / wrong -> 10 min review, lapses + 1, lower stability
 *  - hard: hesitated -> 1 day (or 1.2x stability)
 *  - good: solid recall -> 3 days initial, ~2.5x stability growth
 *  - easy: instant mastery -> 7 days initial, ~3.8x stability growth
 */
export function scheduleFsrsReview(
  prev: FsrsCardState | undefined,
  questionId: string,
  grade: 'again' | 'hard' | 'good' | 'easy',
  now = Date.now()
): FsrsCardState {
  const DAY = 86_400_000;
  const MIN = 60_000;

  if (!prev || prev.reps === 0) {
    const initMap = {
      again: { stability: 0.01, difficulty: 7.5, delay: 10 * MIN },
      hard: { stability: 1.0, difficulty: 6.2, delay: 1 * DAY },
      good: { stability: 3.2, difficulty: 4.8, delay: 3 * DAY },
      easy: { stability: 7.5, difficulty: 3.2, delay: 7 * DAY },
    }[grade];

    return {
      questionId,
      reps: 1,
      lapses: grade === 'again' ? 1 : 0,
      stability: initMap.stability,
      difficulty: initMap.difficulty,
      dueAt: now + initMap.delay,
      lastReviewedAt: now,
      lastGrade: grade,
    };
  }

  let difficulty = prev.difficulty;
  let stability = prev.stability;
  let lapses = prev.lapses;
  let delay = DAY;

  if (grade === 'again') {
    lapses += 1;
    difficulty = Math.min(10, difficulty + 1.4);
    stability = Math.max(0.2, stability * 0.28);
    delay = 10 * MIN;
  } else if (grade === 'hard') {
    difficulty = Math.min(10, difficulty + 0.45);
    stability = Math.max(1.0, stability * 1.35);
    delay = Math.round(stability * DAY);
  } else if (grade === 'good') {
    difficulty = Math.max(1, difficulty - 0.25);
    const factor = 2.6 - difficulty * 0.11;
    stability = Math.max(2.5, stability * factor);
    delay = Math.round(stability * DAY);
  } else {
    difficulty = Math.max(1, difficulty - 0.65);
    const factor = 3.6 - difficulty * 0.12;
    stability = Math.max(6.0, stability * factor);
    delay = Math.round(stability * DAY);
  }

  return {
    questionId,
    reps: prev.reps + 1,
    lapses,
    stability: Number(stability.toFixed(2)),
    difficulty: Number(difficulty.toFixed(2)),
    dueAt: now + delay,
    lastReviewedAt: now,
    lastGrade: grade,
  };
}
