import { Journal, waterTotal } from "./journal";

export function getWellnessScore(
  journal: Journal,
  day: string
) {
  let score = 0;

  const water = waterTotal(journal, day);

  if (water >= 2000)
    score += 25;

  const steps =
    (journal.walks ?? [])
      .filter(w => w.date === day)
      .reduce((sum, w) => sum + w.count, 0);

  if (steps >= 8000)
    score += 25;

  const workout =
    journal.workouts.some(
      w =>
        w.date === day &&
        w.status === "complete"
    );

  if (workout)
    score += 25;

  if (journal.habits.length > 0)
    score += 25;

  return score;
}
