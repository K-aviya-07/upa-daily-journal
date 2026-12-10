"use client";
import { useMemo, useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight, Grid2X2 } from "lucide-react";
import {
  type Journal,
  type Category,
  type Habit,
  activity,
  asDate,
  dates,
  dateKey,
  shift,
  monday,
  categories,
  habitDue,
  habitSchedule,
  label,
  scopeCategory,
  scopeName,
  scopeMatch,
} from "@/lib/journal";
export type EntryLink = { category: Category; id: string; date: string };
export function Heatmap({
  j,
  day,
  mode,
  compact = false,
  openDay,
  changeFilters,
}: {
  j: Journal;
  day: string;
  mode: string;
  compact?: boolean;
  openDay: (d: string, mode: string) => void;
  changeFilters?: (cats: Category[]) => void;
}) {
  const [year, setYear] = useState(Number(day.slice(0, 4))),
    [focus, setFocus] = useState(day),
    grid = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<"year" | "month">(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(max-width:760px)").matches
      ? "month"
      : "year",
  );
  const [month, setMonth] = useState(Number(day.slice(5, 7)) - 1);
  useEffect(() => {
    const m = window.matchMedia("(max-width:760px)");
    const resize = () => setView(m.matches ? "month" : "year");
    m.addEventListener("change", resize);
    return () => m.removeEventListener("change", resize);
  }, []);
  useEffect(() => {
    setYear(Number(day.slice(0, 4)));
    setMonth(Number(day.slice(5, 7)) - 1);
  }, [day]);
  const monthStart = dateKey(new Date(year, month, 1, 12));
  const monthDays = dates(
    monthStart,
    dateKey(new Date(year, month + 1, 0, 12)),
  );
  function advance(n: number) {
    if (view === "year") {
      setYear((y) => y + n);
      return;
    }
    const d = new Date(year, month + n, 1, 12);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  }
  const events = useMemo(() => activity(j), [j]),
    today = dateKey();
  const days = useMemo(() => dates(year + "-01-01", year + "-12-31"), [year]),
    offset = (asDate(days[0]).getDay() + 6) % 7;
  const weeks = Math.ceil((offset + days.length) / 7);
  const habit = j.habits.find((h) => h.id === mode),
    master = mode === "Master";
  const chosen = master ? j.prefs.categories : [scopeCategory(j, mode)];
  function state(d: string) {
    const eventsDay = events.get(d);
    const n = chosen.filter((c) =>
      eventsDay?.[c]?.some((e) => scopeMatch(j, mode, e.id)),
    ).length;
    if (d > today) return { level: 0, status: "Future" };
    if (n)
      return {
        level: master ? n : 4,
        status: master
          ? n + " of " + chosen.length + " categories active"
          : "Recorded",
      };
    if (habit) {
      if (habit.pauses.some((p) => p.from <= d && (!p.until || d < p.until)))
        return { level: 0, status: "Paused" };
      if (!habitDue(habit, d)) return { level: 0, status: "Unscheduled" };
      if (habitSchedule(habit, d).kind === "weekly")
        return { level: 0, status: "Weekly target" };
      return { level: 0, status: d < today ? "Missed" : "Scheduled" };
    }
    return { level: 0, status: "No activity" };
  }
  const [inspected, setInspected] = useState<string | null>(null);
  const count = days.filter((d) => state(d).level > 0).length;
  function move(e: React.KeyboardEvent, d: string) {
    const delta: Record<string, number> = {
      ArrowLeft: -7,
      ArrowRight: 7,
      ArrowUp: -1,
      ArrowDown: 1,
    };
    if (e.key in delta) {
      e.preventDefault();
      grid.current
        ?.querySelector<HTMLButtonElement>(
          '[data-date="' + shift(d, delta[e.key]) + '"]',
        )
        ?.focus();
    }
  }
  return (
    <section className="heatPanel">
      <div className="sectionHead">
        <div className="inlineTitle">
          <Grid2X2 size={18} />
          <h2>{master ? "Master heatmap" : scopeName(j, mode) + " heatmap"}</h2>
        </div>
        <div className="year">
          <button
            className="icon"
            aria-label={view === "year" ? "Previous year" : "Previous month"}
            onClick={() => advance(-1)}
          >
            <ChevronLeft size={15} />
          </button>
          <strong>
            {view === "year"
              ? year
              : asDate(monthStart).toLocaleDateString(undefined, {
                  month: "short",
                  year: "numeric",
                })}
          </strong>
          <button
            className="icon"
            aria-label={view === "year" ? "Next year" : "Next month"}
            onClick={() => advance(1)}
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
      {master && changeFilters && (
        <div className="filters">
          {categories.map((c) => (
            <label key={c}>
              <input
                type="checkbox"
                checked={chosen.includes(c)}
                onChange={() =>
                  changeFilters(
                    chosen.includes(c)
                      ? chosen.filter((x) => x !== c)
                      : [...chosen, c],
                  )
                }
              />
              {c}
            </label>
          ))}
        </div>
      )}
      {!chosen.length ? (
        <p>Select at least one activity category.</p>
      ) : (
        <>
          <div className="mapTools">
            <div className="segmented" aria-label="Calendar layout">
              {(["year", "month"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={v === view}
                  onClick={() => setView(v)}
                >
                  {v === "year" ? "Year" : "Month"}
                </button>
              ))}
            </div>
            <span>
              {view === "year"
                ? "Select a day to see entries"
                : "Daily entries"}
            </span>
          </div>
          {view === "month" ? (
            <div className="monthView">
              <div className="calendarDays">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </div>
              <div className="calendarDays monthCells">
                {monthDays.map((d, i) => {
                  const s = state(d);
                  return (
                    <button
                      key={d}
                      data-month-date={d}
                      className={
                        "monthDay l" +
                        s.level +
                        (d === today ? " current" : "") +
                        (d > today ? " future" : "")
                      }
                      style={
                        i === 0
                          ? { gridColumn: ((asDate(d).getDay() + 6) % 7) + 1 }
                          : undefined
                      }
                      aria-label={label(d) + ", " + s.status}
                      title={s.status}
                      onClick={() => openDay(d, mode)}
                    >
                      {Number(d.slice(-2))}
                      <small>
                        {s.level
                          ? "●"
                          : s.status === "Missed"
                            ? "·"
                            : s.status === "Paused"
                              ? "–"
                              : ""}
                      </small>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="heatScroll">
              <div
                className="heatCanvas"
                style={{ "--weeks": weeks } as React.CSSProperties}
              >
                <div className="monthNames">
                  {days
                    .filter((d) => d.endsWith("-01"))
                    .map((d) => (
                      <span
                        key={d}
                        style={{
                          gridColumn:
                            Math.floor((days.indexOf(d) + offset) / 7) + 1,
                        }}
                      >
                        {asDate(d).toLocaleDateString(undefined, {
                          month: "short",
                        })}
                      </span>
                    ))}
                </div>
                <div className="weekNames">
                  <span>Mon</span>
                  <span>Wed</span>
                  <span>Fri</span>
                  <span>Sun</span>
                </div>
                <div className="heatGrid" ref={grid}>
                  {days.map((d, i) => {
                    const s = state(d);
                    return (
                      <button
                        type="button"
                        key={d}
                        className={
                          "cell l" +
                          s.level +
                          " " +
                          s.status.split(" ")[0].toLowerCase() +
                          (d === today ? " current" : "")
                        }
                        style={{
                          gridRow: ((offset + i) % 7) + 1,
                          gridColumn: Math.floor((offset + i) / 7) + 1,
                        }}
                        aria-label={label(d) + ", " + s.status}
                        title={label(d) + ", " + s.status}
                        tabIndex={
                          d === (focus.startsWith(year + "-") ? focus : days[0])
                            ? 0
                            : -1
                        }
                        onPointerEnter={(e) => {
                          if (e.pointerType === "mouse") setInspected(d);
                        }}
                        onFocus={() => {
                          setFocus(d);
                          setInspected(d);
                        }}
                        data-date={d}
                        onKeyDown={(e) => move(e, d)}
                        onClick={() => openDay(d, mode)}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          )}
          <div className="heatFoot">
            <span>
              <b>{count}</b> active {count === 1 ? "day" : "days"} this year
            </span>
            {inspected && inspected.startsWith(String(year)) && (
              <span className="mapReadout">
                {label(inspected)}, {state(inspected).status}
              </span>
            )}
            <div className="legend">
              {master ? (
                <>
                  <span>Categories</span>
                  {Array.from({ length: chosen.length + 1 }, (_, i) => (
                    <span key={i}>
                      <i className={"l" + i} />
                      {i}
                    </span>
                  ))}
                </>
              ) : (
                <>
                  <span>
                    <i className="l0" />
                    Empty
                  </span>
                  <span>
                    <i className="l4" />
                    Recorded
                  </span>
                </>
              )}
            </div>
          </div>
          {habit && (
            <small>
              Outlined means future, a dot means missed, a dash means paused, and an
              open cell means not scheduled. Select a date for its status.
            </small>
          )}
          {compact && (
            <span className="sr">Categories: {chosen.join(", ")}</span>
          )}
        </>
      )}
    </section>
  );
}
