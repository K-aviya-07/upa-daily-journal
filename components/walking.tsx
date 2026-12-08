"use client";
import { useEffect, useRef, useState } from "react";
import { Footprints, Play, Pause, Plus, Trash2 } from "lucide-react";
import {
  dateKey,
  id,
  label,
  replace,
  type Journal,
  type Walk,
} from "@/lib/journal";
import { Field } from "./journal-fields";
type Draft = { id: string; date: string; count: number };
const draftKey = "upa-walk-draft-v1";
type MotionAPI = typeof DeviceMotionEvent & {
  requestPermission?: () => Promise<string>;
};
export function useWalking() {
  const [draft, setDraft] = useState<Draft | null>(null),
    [running, setRunning] = useState(false),
    [pending, setPending] = useState(false),
    [notice, setNotice] = useState("");
  const value = useRef<Draft | null>(null),
    stopRef = useRef<() => void>(() => {}),
    generation = useRef(0);
  function remember(d: Draft | null) {
    value.current = d;
    setDraft(d);
    try {
      if (d) sessionStorage.setItem(draftKey, JSON.stringify(d));
      else sessionStorage.removeItem(draftKey);
    } catch {
      /* Count remains available for this open session. */
    }
  }
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(draftKey) ?? "null");
      if (
        saved?.id &&
        saved.date &&
        Number.isSafeInteger(saved.count) &&
        saved.count >= 0
      )
        remember(saved);
    } catch {}
    return () => {
      generation.current++;
      stopRef.current();
    };
  }, []);
  function pause(message = "Paused. Save this walk or resume counting.") {
    generation.current++;
    stopRef.current();
    stopRef.current = () => {};
    setRunning(false);
    setPending(false);
    setNotice(message);
  }
  async function start() {
    const api = window.DeviceMotionEvent as MotionAPI | undefined;
    if (!window.isSecureContext || !api) {
      setNotice(
        "Motion tracking is unavailable in this browser. Enter a walk below.",
      );
      return;
    }
    if (value.current && value.current.date !== dateKey()) {
      setNotice("Save or discard the earlier walk before starting a new one.");
      return;
    }
    const attempt = ++generation.current;
    setPending(true);
    setNotice("");
    try {
      if (
        api.requestPermission &&
        (await api.requestPermission()) !== "granted"
      )
        throw Error(
          "Motion permission was declined. You can enter steps manually.",
        );
      if (attempt !== generation.current || document.hidden) return;
      const session = value.current ?? { id: id(), date: dateKey(), count: 0 };
      remember(session);
      let baseline: number | null = null,
        lastSample = 0,
        lastStep = -Infinity,
        armed = true,
        valid = false;
      const sample = (event: DeviceMotionEvent) => {
        const a = event.accelerationIncludingGravity ?? event.acceleration;
        if (
          !a ||
          [a.x, a.y, a.z].some((n) => n === null || !Number.isFinite(n))
        )
          return;
        valid = true;
        const now = performance.now(),
          mag = Math.hypot(a.x!, a.y!, a.z!);
        if (baseline === null || now - lastSample > 1800) {
          baseline = mag;
          armed = true;
          lastSample = now;
          return;
        }
        const dt = Math.min(300, Math.max(1, now - lastSample));
        lastSample = now;
        baseline += (mag - baseline) * (1 - Math.exp(-dt / 600));
        const peak = mag - baseline;
        if (peak < 0.45) armed = true;
        if (armed && peak > 1.3 && now - lastStep >= 290) {
          armed = false;
          lastStep = now;
          const d = value.current;
          if (!d) return;
          if (d.date !== dateKey()) {
            pause("A new day has started. Save the previous walk.");
            return;
          }
          remember({ ...d, count: d.count + 1 });
        }
      };
      const hidden = () => {
        if (document.hidden)
          pause(
            "Paused when UPA left the screen. Your count is ready to save.",
          );
      };
      const lost = window.setInterval(() => {
        if (!valid || performance.now() - lastSample > 5500)
          pause(
            "No motion samples received. Check phone permissions or enter steps manually.",
          );
      }, 6000);
      window.addEventListener("devicemotion", sample);
      document.addEventListener("visibilitychange", hidden);
      window.addEventListener("pagehide", hidden);
      stopRef.current = () => {
        window.clearInterval(lost);
        window.removeEventListener("devicemotion", sample);
        document.removeEventListener("visibilitychange", hidden);
        window.removeEventListener("pagehide", hidden);
      };
      setRunning(true);
      setNotice("Counting estimated steps while UPA is visible.");
    } catch (e) {
      setNotice(
        e instanceof Error
          ? e.message
          : "Could not access motion. You can enter a walk manually.",
      );
    } finally {
      setPending(false);
    }
  }
  function clear() {
    pause("");
    remember(null);
  }
  return { draft, running, pending, notice, start, pause, clear };
}
export function Walking({
  j,
  day,
  tracker,
  commit,
}: {
  j: Journal;
  day: string;
  tracker: ReturnType<typeof useWalking>;
  commit: (j: Journal) => Promise<boolean>;
}) {
  const [count, setCount] = useState(""),
    [status, setStatus] = useState("");
  const walks = (j.walks ?? []).filter((w) => w.date === day);
  const total = walks.reduce((n, w) => n + w.count, 0);
  async function record(w: Walk) {
    if (await commit({ ...j, walks: replace(j.walks ?? [], w) })) {
      setStatus("Walk saved.");
      return true;
    }
    return false;
  }
  return (
    <section className="walkingSheet">
      <div className="walkHeading">
        <Footprints />
        <div>
          <h2>Walking journal</h2>
          <small>{label(day)}</small>
        </div>
      </div>
      <div className="walkTotal">
        {total.toLocaleString()} <span>logged steps</span>
      </div>
      <div className="walkSession">
        <div>
          <strong>Phone step counter</strong>
          <p>
            Keep this page open and carry your phone as you walk. Motion
            readings give an approximate count.
          </p>
        </div>
        {tracker.draft && (
          <p className="liveSteps">
            <b>{tracker.draft.count.toLocaleString()}</b> steps in this walk ·{" "}
            {label(tracker.draft.date)}
          </p>
        )}
        <div className="toolbar">
          {tracker.running ? (
            <button onClick={() => tracker.pause()}>
              <Pause size={16} />
              Pause walk
            </button>
          ) : (
            <button
              className="primary"
              disabled={tracker.pending}
              onClick={tracker.start}
            >
              <Play size={16} />
              {tracker.pending
                ? "Requesting motion…"
                : tracker.draft
                  ? "Resume walk"
                  : "Start walk"}
            </button>
          )}
          {tracker.draft && !tracker.running && (
            <>
              <button
                disabled={!tracker.draft.count}
                onClick={async () => {
                  const d = tracker.draft;
                  if (d && (await record({ ...d, source: "phone" })))
                    tracker.clear();
                }}
              >
                Save walk
              </button>
              <button
                onClick={() => {
                  if (
                    !tracker.draft?.count ||
                    confirm("Discard this unsaved walk?")
                  )
                    tracker.clear();
                }}
              >
                Discard
              </button>
            </>
          )}
        </div>
        <small role="status">{tracker.notice}</small>
      </div>
      <form
        className="manualWalk"
        onSubmit={async (e) => {
          e.preventDefault();
          if (
            day > dateKey() ||
            !Number.isSafeInteger(+count) ||
            +count < 1 ||
            +count > 200000
          )
            return;
          if (
            await record({
              id: id(),
              date: day,
              count: +count,
              source: "manual",
            })
          )
            setCount("");
        }}
      >
        <Field title="Steps in an additional walk">
          <input
            required
            type="number"
            inputMode="numeric"
            min="1"
            max="200000"
            step="1"
            value={count}
            onChange={(e) => setCount(e.target.value)}
          />
        </Field>
        <button disabled={day > dateKey()}>
          <Plus size={16} />
          Add steps
        </button>
      </form>
      <small role="status">{status}</small>
      {walks.map((w) => (
        <div className="walkRecord" key={w.id}>
          <strong>{w.count.toLocaleString()} steps</strong>
          <span>
            {w.source === "phone" ? "Phone estimate" : "Manual entry"}
          </span>
          <button
            className="icon"
            aria-label={"Delete " + w.count + " step walk"}
            onClick={() => {
              if (confirm("Delete this walk?"))
                void commit({
                  ...j,
                  walks: (j.walks ?? []).filter((x) => x.id !== w.id),
                });
            }}
          >
            <Trash2 size={15} />
          </button>
        </div>
      ))}
    </section>
  );
}
