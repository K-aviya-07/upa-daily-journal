"use client";
import { useMemo, useState } from "react";
import { ChartNoAxesColumn, ChevronLeft, ChevronRight } from "lucide-react";
import {
  type Journal,
  activity,
  waterTotal,
  dateKey,
  dates,
  shift,
  label,
  nutrients,
  asDate,
} from "@/lib/journal";
type Metric =
  | "Active categories"
  | "Steps"
  | "Logged calories"
  | "Water"
  | "Working sets";
export function Trends({
  j,
  day,
  openDay,
}: {
  j: Journal;
  day: string;
  openDay: (d: string, scope: string) => void;
}) {
  const [metric, setMetric] = useState<Metric>("Active categories"),
    [range, setRange] = useState(7),
    [offset, setOffset] = useState(0),
    [cursor, setCursor] = useState<string | null>(null),
    [compare, setCompare] = useState(false);
  const timeline = useMemo(() => activity(j), [j]),
    end = shift(day > dateKey() ? dateKey() : day, -offset * range),
    days = dates(shift(end, 1 - range), end);
  const scope =
    metric === "Water"
      ? "Water"
      : metric === "Steps"
        ? "Steps"
        : metric === "Logged calories"
          ? "Food"
          : metric === "Working sets"
            ? "Gym"
            : "Master";
  function reading(d: string) {
    switch (metric) {
      case "Active categories":
        return j.prefs.categories.filter(
          (c) => (timeline.get(d)?.[c].length ?? 0) > 0,
        ).length;
      case "Water":
        return waterTotal(j, d) || null;
      case "Steps": {
        const w = (j.walks ?? []).filter((v) => v.date === d);
        return w.length ? w.reduce((s, x) => s + x.count, 0) : null;
      }
      case "Working sets": {
        const sessions = j.workouts.filter(
          (w) => w.status === "complete" && w.date === d,
        );
        return sessions.length
          ? sessions.reduce(
              (n, w) =>
                n +
                w.exercises.reduce(
                  (sum, e) =>
                    sum + e.sets.filter((s) => s.kind === "Working").length,
                  0,
                ),
              0,
            )
          : null;
      }
      case "Logged calories": {
        const n = nutrients(
          j.meals.filter((m) => m.date === d).flatMap((m) => m.foods),
          "kcal",
        );
        return n.has ? Math.round(n.value) : null;
      }
    }
  }
  const active = cursor && days.includes(cursor) ? cursor : end;
  const values = days.map(reading),
    previous = days.map((d) => reading(shift(d, -range)));
  const max = Math.max(
    metric === "Active categories" ? j.prefs.categories.length || 1 : 1,
    ...values.map((v) => v ?? 0),
    ...(compare ? previous.map((v) => v ?? 0) : []),
  );
  const partial = (d: string) =>
    metric === "Logged calories" &&
    nutrients(
      j.meals.filter((m) => m.date === d).flatMap((m) => m.foods),
      "kcal",
    ).partial;
  const describe = (n: number | null) =>
    n === null
      ? "No entry"
      : n.toLocaleString() +
        " " +
        {
          "Active categories": "categories",
          Steps: "steps",
          Water: "mL logged",
          "Logged calories": "kcal logged",
          "Working sets": "working sets",
        }[metric];
  return (
    <section className="trendPanel">
      <div className="sectionHead">
        <div className="inlineTitle">
          <ChartNoAxesColumn size={20} />
          <h2>Activity trends</h2>
        </div>
        <select
          aria-label="Chart metric"
          value={metric}
          onChange={(e) => setMetric(e.target.value as Metric)}
        >
          {[
            "Active categories",
            "Steps",
            "Water",
            "Working sets",
            ...(j.prefs.calories ? ["Logged calories"] : []),
          ].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </div>
      <div className="trendTools">
        <div className="segmented">
          {[7, 30].map((n) => (
            <button
              key={n}
              aria-pressed={range === n}
              onClick={() => {
                setRange(n);
                setOffset(0);
                setCursor(null);
              }}
            >
              {n} days
            </button>
          ))}
        </div>
        <label className="check">
          <input
            type="checkbox"
            checked={compare}
            onChange={(e) => setCompare(e.target.checked)}
          />
          Compare previous period
        </label>
      </div>
      <div className="trendLegend">
        <span>
          <i />
          Selected period
        </span>
        {compare && (
          <span>
            <i />
            Previous period
          </span>
        )}
        <small>Scale 0–{max.toLocaleString()}</small>
      </div>
      {!values.some((v) => v !== null && v > 0) && (
        <small className="chartEmpty">
          No {metric.toLowerCase()} recorded in this period.
        </small>
      )}
      <div className="chartScroll">
        <div
          className={"trendBars range" + range}
          role="group"
          aria-label={metric + " by day"}
        >
          {days.map((d, i) => (
            <button
              key={d}
              className={active === d ? "chosen" : ""}
              type="button"
              aria-label={label(d) + ", " + describe(values[i])}
              aria-pressed={active === d}
              onClick={() => setCursor(d)}
              onFocus={() => setCursor(d)}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setCursor(d);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                  e.preventDefault();
                  const next =
                    e.key === "ArrowLeft"
                      ? e.currentTarget.previousElementSibling
                      : e.currentTarget.nextElementSibling;
                  (next as HTMLButtonElement | null)?.focus();
                }
              }}
            >
              <span className="barPair">
                {compare && previous[i] !== null && (
                  <i
                    className="priorBar"
                    style={{
                      height:
                        Math.max(1, ((previous[i] ?? 0) / max) * 100) + "%",
                    }}
                  />
                )}
                {values[i] !== null && (
                  <i
                    className="actualBar"
                    style={{
                      height: Math.max(1, ((values[i] ?? 0) / max) * 100) + "%",
                    }}
                  />
                )}
              </span>
              <small>
                {range === 7
                  ? asDate(d).toLocaleDateString(undefined, {
                      weekday: "short",
                    })
                  : Number(d.slice(-2))}
              </small>
            </button>
          ))}
        </div>
      </div>
      <div className="trendReadout">
        <div>
          <small>{label(active, true)}</small>
          <strong>
            {describe(reading(active))}
            {partial(active) ? " (partial)" : ""}
          </strong>
          {compare && (
            <small>
              {label(shift(active, -range))} ·{" "}
              {describe(reading(shift(active, -range)))}
            </small>
          )}
        </div>
        <button onClick={() => openDay(active, scope)}>View entries</button>
      </div>
      <div className="trendDates">
        <button
          className="icon"
          aria-label="Previous period"
          onClick={() => {
            setOffset(offset + 1);
            setCursor(null);
          }}
        >
          <ChevronLeft size={16} />
        </button>
        <small>
          {label(days[0])} – {label(end)}
        </small>
        <button
          className="icon"
          aria-label="Next period"
          disabled={!offset}
          onClick={() => {
            setOffset(offset - 1);
            setCursor(null);
          }}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </section>
  );
}
