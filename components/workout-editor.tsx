"use client";
import { useState } from "react";
import { Plus, ChevronUp, X } from "lucide-react";
import { Field, DeleteButton } from "./journal-fields";
import {
  type Journal,
  type Workout,
  type Exercise,
  type SetEntry,
  newExercise,
  newSet,
  id,
  scheduled,
  habitDue,
  dateKey,
} from "@/lib/journal";
export function workoutBlank(day: string, unit: string): Workout {
  return {
    id: id(),
    name: "",
    date: day,
    status: "draft",
    notes: "",
    unit,
    exercises: [newExercise()],
    task: "",
    habit: "",
    start: "",
    end: "",
  };
}
export function WorkoutEditor({
  initial,
  j,
  save,
  remove,
}: {
  initial: Workout;
  j: Journal;
  save: (w: Workout, routine: boolean) => void;
  remove?: () => void;
}) {
  const [w, set] = useState<Workout>(structuredClone(initial)),
    [routine, setRoutine] = useState(false),
    [error, setError] = useState("");
  function change(p: Partial<Workout>) {
    set({ ...w, ...p });
  }
  function exercise(i: number, p: Partial<Exercise>) {
    change({
      exercises: w.exercises.map((e, k) => (i === k ? { ...e, ...p } : e)),
    });
  }
  function setRow(i: number, k: number, p: Partial<SetEntry>) {
    exercise(i, {
      sets: w.exercises[i].sets.map((s, a) => (a === k ? { ...s, ...p } : s)),
    });
  }
  const prior = j.workouts
    .filter((v) => v.status === "complete" && v.id !== w.id && v.date <= w.date)
    .sort((a, b) => b.date.localeCompare(a.date));
  return (
    <form
      onSubmit={(ev) => {
        ev.preventDefault();
        const action = (
          (ev.nativeEvent as SubmitEvent).submitter as HTMLButtonElement
        )?.value as Workout["status"];
        if (!w.name.trim() || !w.date) {
          setError("Enter a workout name and date.");
          return;
        }
        if (
          action === "complete" &&
          (w.date > dateKey() ||
            !w.exercises.length ||
            w.exercises.some(
              (e) =>
                !e.name.trim() ||
                !e.sets.length ||
                e.sets.some((s) =>
                  e.type === "Timed"
                    ? Number(s.minutes) <= 0
                    : Number(s.reps) <= 0 ||
                      (e.type === "Weighted" && s.weight === ""),
                ),
            ))
        ) {
          setError(
            "Completed sessions need a current or past date, a named exercise and valid sets.",
          );
          return;
        }
        save({ ...w, status: action }, routine);
      }}
    >
      {j.routines.length > 0 && (
        <Field title="Use a saved routine">
          <select
            defaultValue=""
            onChange={(e) => {
              const t = j.routines.find((t) => t.id === e.target.value);
              if (t)
                change({
                  name: t.name,
                  exercises: structuredClone(t.exercises),
                  unit: t.unit,
                });
            }}
          >
            <option value="">Choose routine</option>
            {j.routines.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </Field>
      )}
      <Field title="Workout name">
        <input
          required
          autoFocus
          value={w.name}
          onChange={(e) => change({ name: e.target.value })}
          placeholder="e.g. Upper body"
        />
      </Field>
      <div className="formGrid">
        <Field title="Session date">
          <input
            required
            type="date"
            value={w.date}
            onChange={(e) =>
              change({ date: e.target.value, task: "", habit: "" })
            }
          />
        </Field>
        <Field title="Weight unit">
          <select
            value={w.unit}
            disabled={w.exercises.some((e) =>
              e.sets.some((s) => s.weight !== ""),
            )}
            onChange={(e) => change({ unit: e.target.value })}
          >
            <option>kg</option>
            <option>lb</option>
          </select>
        </Field>
      </div>
      {w.exercises.map((e, i) => {
        const last = prior.find((p) =>
            p.exercises.some(
              (ex) =>
                ex.name.trim().toLowerCase() === e.name.trim().toLowerCase() &&
                ex.type === e.type,
            ),
          ),
          ex = last?.exercises.find(
            (ex) =>
              ex.name.trim().toLowerCase() === e.name.trim().toLowerCase() &&
              ex.type === e.type,
          );
        return (
          <fieldset key={i}>
            <legend>Exercise {i + 1}</legend>
            <div className="row">
              <input
                aria-label={"Exercise " + (i + 1) + " name"}
                value={e.name}
                list="history-names"
                placeholder="Exercise name"
                onChange={(v) => exercise(i, { name: v.target.value })}
              />
              <button
                type="button"
                className="icon"
                aria-label="Move exercise up"
                disabled={!i}
                onClick={() => {
                  const a = [...w.exercises];
                  [a[i - 1], a[i]] = [a[i], a[i - 1]];
                  change({ exercises: a });
                }}
              >
                <ChevronUp size={16} />
              </button>
              <button
                type="button"
                className="icon"
                aria-label="Remove exercise"
                onClick={() =>
                  change({ exercises: w.exercises.filter((_, k) => k !== i) })
                }
              >
                <X size={16} />
              </button>
            </div>
            <Field title="Exercise type">
              <select
                value={e.type}
                onChange={(v) => exercise(i, { type: v.target.value })}
              >
                {["Weighted", "Bodyweight", "Timed"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            {ex && last && (
              <p className="previous">
                Previous · {last.date} ·{" "}
                {ex.sets
                  .map((s) =>
                    e.type === "Timed"
                      ? s.minutes + " min"
                      : (e.type === "Weighted"
                          ? s.weight + " " + last.unit + " × "
                          : "") +
                        s.reps +
                        " reps",
                  )
                  .join(" / ")}
              </p>
            )}
            {e.sets.map((s, k) => (
              <div className="setRow" key={k}>
                <b>{k + 1}</b>
                {e.type === "Weighted" && (
                  <Field title={w.unit}>
                    <input
                      aria-label={"Set " + (k + 1) + " weight"}
                      type="number"
                      step="any"
                      min="0"
                      value={s.weight}
                      onChange={(v) => setRow(i, k, { weight: v.target.value })}
                    />
                  </Field>
                )}
                <Field title={e.type === "Timed" ? "Minutes" : "Reps"}>
                  <input
                    type="number"
                    min={e.type === "Timed" ? 0.01 : 1}
                    step={e.type === "Timed" ? "any" : 1}
                    value={e.type === "Timed" ? s.minutes : s.reps}
                    onChange={(v) =>
                      setRow(
                        i,
                        k,
                        e.type === "Timed"
                          ? { minutes: v.target.value }
                          : { reps: v.target.value },
                      )
                    }
                  />
                </Field>
                <Field title="Set type">
                  <select
                    value={s.kind}
                    onChange={(v) => setRow(i, k, { kind: v.target.value })}
                  >
                    <option>Working</option>
                    <option>Warm-up</option>
                  </select>
                </Field>
                <button
                  className="icon"
                  type="button"
                  aria-label="Remove set"
                  onClick={() =>
                    exercise(i, { sets: e.sets.filter((_, n) => n !== k) })
                  }
                >
                  <X size={14} />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="textBtn"
              onClick={() => exercise(i, { sets: [...e.sets, newSet()] })}
            >
              <Plus size={15} />
              Add set
            </button>
            <Field title="Exercise notes">
              <input
                value={e.notes}
                onChange={(v) => exercise(i, { notes: v.target.value })}
              />
            </Field>
          </fieldset>
        );
      })}
      <datalist id="history-names">
        {[...new Set(prior.flatMap((w) => w.exercises.map((e) => e.name)))].map(
          (n) => (
            <option key={n}>{n}</option>
          ),
        )}
      </datalist>
      <button
        type="button"
        onClick={() => change({ exercises: [...w.exercises, newExercise()] })}
      >
        <Plus size={15} />
        Add exercise
      </button>
      <details>
        <summary>Session details and linked activities</summary>
        <div className="formGrid">
          {(["start", "end"] as const).map((k) => (
            <Field key={k} title={k === "start" ? "Start time" : "End time"}>
              <input
                type="time"
                value={w[k]}
                onChange={(e) => change({ [k]: e.target.value })}
              />
            </Field>
          ))}
        </div>
        <Field title="Linked task">
          <select
            value={w.task}
            onChange={(e) => change({ task: e.target.value })}
          >
            <option value="">None</option>
            {j.tasks
              .filter(
                (t) => scheduled(t.schedule, t.date, w.date) || t.id === w.task,
              )
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
          </select>
        </Field>
        <Field title="Linked habit">
          <select
            value={w.habit}
            onChange={(e) => change({ habit: e.target.value })}
          >
            <option value="">None</option>
            {j.habits
              .filter((t) => habitDue(t, w.date) || t.id === w.habit)
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
          </select>
        </Field>
        <Field title="Workout notes">
          <textarea
            value={w.notes}
            onChange={(e) => change({ notes: e.target.value })}
          />
        </Field>
      </details>
      <label className="check">
        <input
          type="checkbox"
          checked={routine}
          onChange={(e) => setRoutine(e.target.checked)}
        />
        Save as a reusable routine
      </label>
      {error && <p role="alert">{error}</p>}
      <footer>
        {remove && <DeleteButton onDelete={remove} />}
        <button value="planned">Plan session</button>
        <button value="draft">Save draft</button>
        <button className="primary" value="complete">
          Finish workout
        </button>
      </footer>
    </form>
  );
}
