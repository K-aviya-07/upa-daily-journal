"use client";
import { useId, useState } from "react";
import { Droplets, ListChecks, Plus } from "lucide-react";
import {
  dateKey,
  id,
  supplementOn,
  waterTotal,
  type Journal,
} from "@/lib/journal";

type Props = {
  j: Journal;
  day: string;
  save: (j: Journal) => Promise<boolean>;
};

export function WaterLog({
  j,
  day,
  save,
}: {
  j: Journal;
  day: string;
  save: Props["save"];
}) {
  const [amount, setAmount] = useState("250");
  const entries = (j.water ?? []).filter((e) => e.date === day);
  const future = day > dateKey();
  return (
    <section className="logPanel">
      <h2>
        <Droplets size={20} /> Water log
      </h2>
      <p className="logTotal">
        <b>{waterTotal(j, day).toLocaleString()}</b> mL logged
      </p>
      <form
        className="careForm"
        onSubmit={async (e) => {
          e.preventDefault();
          const ml = Number(amount);
          if (future || !Number.isInteger(ml) || ml < 1 || ml > 10000) return;
          await save({
            ...j,
            water: [
              ...(j.water ?? []),
              {
                id: id(),
                date: day,
                time: new Date().toTimeString().slice(0, 5),
                ml,
              },
            ],
          });
        }}
      >
        <label className="field">
          <span>Amount (mL)</span>
          <input
            required
            type="number"
            inputMode="numeric"
            step="1"
            min="1"
            max="10000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={future}
          />
        </label>
        <button className="primary" disabled={future}>
          <Plus size={16} />
          Log water
        </button>
      </form>
      {future ? <p>Choose today or an earlier date to log water.</p> : null}
      {entries.length > 0 && (
        <ul className="careList">
          {[...entries].reverse().map((e) => (
            <li key={e.id}>
              <span>
                <b>{e.ml.toLocaleString()} mL</b>{" "}
                <small>Entered at {e.time}</small>
              </span>
              <button
                className="textBtn"
                aria-label={"Remove " + e.ml + " mL at " + e.time}
                onClick={() =>
                  save({
                    ...j,
                    water: (j.water ?? []).filter((w) => w.id !== e.id),
                  })
                }
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function SupplementList({
  j,
  day,
  save,
  compact = false,
  onOpen,
}: { compact?: boolean; onOpen?: () => void } & Props) {
  const [name, setName] = useState(""),
    [error, setError] = useState("");
  const fieldId = useId(),
    all = j.supplements ?? [],
    visible = all.filter((s) => supplementOn(s, day)),
    count = visible.filter((s) => s.taken.includes(day)).length;
  const today = dateKey();
  return (
    <section className="logPanel supplements">
      <div className="careHead">
        <h2>
          <ListChecks size={20} />
          Supplement checklist
        </h2>
        {visible.length > 0 && (
          <small>
            {count} / {visible.length} taken
          </small>
        )}
      </div>
      {visible.length === 0 && (
        <p>
          {compact
            ? "Add the supplements you track in your gym diary."
            : "Add the names you already use, then check each item on the day you take it."}
        </p>
      )}
      <ul className="careList">
        {visible.map((s) => (
          <li key={s.id}>
            <label className="check">
              <input
                type="checkbox"
                checked={s.taken.includes(day)}
                disabled={day > today}
                onChange={() =>
                  save({
                    ...j,
                    supplements: all.map((item) =>
                      item.id === s.id
                        ? {
                            ...item,
                            taken: item.taken.includes(day)
                              ? item.taken.filter((d) => d !== day)
                              : [...item.taken, day],
                          }
                        : item,
                    ),
                  })
                }
              />
              {s.name}
            </label>
            {!compact && day === today && !s.retired && (
              <button
                className="textBtn"
                aria-label={"Retire " + s.name}
                onClick={() =>
                  save({
                    ...j,
                    supplements: all.map((item) =>
                      item.id === s.id ? { ...item, retired: today } : item,
                    ),
                  })
                }
              >
                Retire
              </button>
            )}
          </li>
        ))}
      </ul>
      {compact ? (
        <button className="textBtn" onClick={onOpen}>
          Manage in gym diary
        </button>
      ) : (
        <>
          <form
            className="careForm"
            onSubmit={async (e) => {
              e.preventDefault();
              const value = name.trim();
              if (!value) return;
              if (
                all.some(
                  (s) =>
                    !s.retired && s.name.toLowerCase() === value.toLowerCase(),
                )
              ) {
                setError("That supplement is already on your checklist.");
                return;
              }
              if (
                await save({
                  ...j,
                  supplements: [
                    ...all,
                    {
                      id: id(),
                      name: value,
                      start: day,
                      retired: null,
                      taken: [],
                    },
                  ],
                })
              ) {
                setName("");
                setError("");
              }
            }}
          >
            <label className="field" htmlFor={fieldId}>
              <span>Supplement name</span>
              <input
                id={fieldId}
                required
                maxLength={80}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError("");
                }}
                placeholder="Enter a name"
              />
            </label>
            <button>
              <Plus size={15} /> Add supplement
            </button>
          </form>
          {error && <p role="alert">{error}</p>}
          {all.some((s) => s.retired) && (
            <details>
              <summary>Retired supplements</summary>
              <ul>
                {all
                  .filter((s) => s.retired)
                  .map((s) => (
                    <li key={s.id}>
                      {s.name} · {s.taken.length} logged{" "}
                      {s.taken.length === 1 ? "day" : "days"}
                    </li>
                  ))}
              </ul>
            </details>
          )}
        </>
      )}
    </section>
  );
}
