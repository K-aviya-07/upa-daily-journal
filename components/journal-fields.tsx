"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { X, Trash2 } from "lucide-react";
import {
  type Schedule,
  type Journal,
  type Task,
  type Habit,
  schedule,
  id,
  habitSchedule,
} from "@/lib/journal";
export function Field({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <label className="field">
      <span>{title}</span>
      {children}
    </label>
  );
}
export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    const trigger = document.activeElement;
    const previous = document.body.style.overflow;
    el?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      el?.close();
      document.body.style.overflow = previous;
      if (trigger instanceof HTMLElement && trigger.isConnected)
        trigger.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="journal-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="modalHead">
        <h2 id="journal-modal-title">{title}</h2>
        <button className="icon" aria-label="Close" onClick={onClose}>
          <X size={18} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function DeleteButton({ onDelete }: { onDelete: () => void }) {
  return (
    <button
      type="button"
      className="danger"
      onClick={() => {
        if (confirm("Permanently delete this entry and update its history?"))
          onDelete();
      }}
    >
      <Trash2 size={15} />
      Delete
    </button>
  );
}
export function ScheduleField({
  value,
  onChange,
  habit = false,
}: {
  value: Schedule;
  onChange: (s: Schedule) => void;
  habit?: boolean;
}) {
  return (
    <>
      <Field title="Schedule">
        <select
          value={value.kind}
          onChange={(e) =>
            onChange({ ...value, kind: e.target.value as Schedule["kind"] })
          }
        >
          {!habit && <option value="once">Once</option>}
          <option value="daily">Every day</option>
          <option value="weekdays">Selected weekdays</option>
          {habit ? (
            <option value="weekly">Weekly target</option>
          ) : (
            <option value="interval">Every few days</option>
          )}
        </select>
      </Field>
      {value.kind === "weekdays" && (
        <fieldset>
          <legend>Weekdays</legend>
          <div className="days">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((n, i) => (
              <label key={n}>
                <input
                  type="checkbox"
                  checked={value.days.includes(i)}
                  onChange={(e) =>
                    onChange({
                      ...value,
                      days: e.target.checked
                        ? [...value.days, i]
                        : value.days.filter((d) => d !== i),
                    })
                  }
                />
                {n}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {["interval", "weekly"].includes(value.kind) && (
        <Field title={habit ? "Days per week" : "Interval in days"}>
          <input
            required
            type="number"
            min="1"
            max={habit ? 7 : 365}
            value={value.target || ""}
            onChange={(e) =>
              onChange({ ...value, target: Number(e.target.value) })
            }
          />
        </Field>
      )}
    </>
  );
}
export function PlannerForm({
  kind,
  record,
  day,
  save,
  remove,
}: {
  kind: "task" | "habit";
  record?: Task | Habit;
  day: string;
  save: (v: Task | Habit) => void;
  remove?: () => void;
}) {
  const task = kind === "task" ? (record as Task | undefined) : undefined,
    habit = kind === "habit" ? (record as Habit | undefined) : undefined;
  const [rule, setRule] = useState(
    task?.schedule ??
      (habit
        ? habitSchedule(habit, day)
        : schedule(kind === "habit" ? "daily" : "once")),
  );
  const [error, setError] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget),
          v = (k: string) => String(data.get(k) ?? "").trim();
        if (!v("name") || (rule.kind === "weekdays" && !rule.days.length)) {
          setError("Enter a name and select the days for this schedule.");
          return;
        }
        const base = {
          id: record?.id ?? id(),
          name: v("name"),
          notes: v("notes"),
        };
        if (kind === "task")
          save({
            ...base,
            date: v("date"),
            priority: v("priority"),
            time: v("time"),
            category: v("category"),
            subtasks: v("subtasks")
              .split("\n")
              .map((x) => x.trim())
              .filter(Boolean),
            schedule: rule,
            created: task?.created ?? new Date().toISOString(),
          });
        else {
          const from = habit ? day : v("date");
          const changes = habit?.changes ?? [];
          save({
            ...base,
            start: habit?.start ?? from,
            archived: habit?.archived ?? null,
            pauses: habit?.pauses ?? [],
            changes:
              habit &&
              JSON.stringify(rule) === JSON.stringify(habitSchedule(habit, day))
                ? changes
                : [
                    ...changes.filter((x) => x.from !== from),
                    { from, schedule: rule },
                  ].sort((a, b) => a.from.localeCompare(b.from)),
          });
        }
      }}
    >
      <Field title={kind === "task" ? "Task name" : "Habit name"}>
        <input
          name="name"
          required
          maxLength={150}
          autoFocus
          defaultValue={record?.name}
          placeholder={
            kind === "task"
              ? "What needs doing?"
              : "What would you like to repeat?"
          }
        />
      </Field>
      <div className="formGrid">
        <Field title={kind === "task" ? "Due date" : "Start date"}>
          <input
            type="date"
            required
            name="date"
            readOnly={!!habit}
            defaultValue={task?.date ?? habit?.start ?? day}
          />
        </Field>
        {kind === "task" && (
          <Field title="Due time (optional)">
            <input type="time" name="time" defaultValue={task?.time} />
          </Field>
        )}
      </div>
      <ScheduleField value={rule} onChange={setRule} habit={kind === "habit"} />
      {habit && <p className="muted">Schedule edits apply from {day}.</p>}
      {kind === "task" && (
        <>
          <div className="formGrid">
            <Field title="Priority">
              <select name="priority" defaultValue={task?.priority ?? "Normal"}>
                {["Low", "Normal", "High"].map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </Field>
            <Field title="Category (optional)">
              <input name="category" defaultValue={task?.category} />
            </Field>
          </div>
          <Field title="Subtasks (one per line)">
            <textarea
              name="subtasks"
              defaultValue={task?.subtasks.join("\n")}
              rows={2}
            />
          </Field>
        </>
      )}
      <Field title="Notes (optional)">
        <textarea rows={2} name="notes" defaultValue={record?.notes} />
      </Field>
      {error && <p role="alert">{error}</p>}
      <footer>
        {remove && <DeleteButton onDelete={remove} />}
        <button className="primary">Save {kind}</button>
      </footer>
    </form>
  );
}
