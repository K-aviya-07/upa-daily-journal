"use client";
import { useState, useRef, useEffect } from "react";
import { type Journal, blank } from "@/lib/journal";
const key = "upa-journal-v1";
export function useJournal() {
  const [j, set] = useState<Journal>(blank),
    [mode, setMode] = useState("loading"),
    [email, setEmail] = useState<string | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const revision = useRef(0),
    lock = useRef(false);
  async function load() {
    try {
      const r = await fetch("/api/journal", { cache: "no-store" });
      if (!r.ok) throw Error();
      const data = (await r.json()) as {
        mode: "local" | "account";
        email?: string;
        journal?: Journal;
        revision?: number;
      };
      const doc =
        data.mode === "local"
          ? JSON.parse(localStorage.getItem(key) ?? "null")
          : data;
      const saved: Journal = doc?.journal ?? blank();
      if (
        !saved.walks &&
        saved.prefs.categories.length === 4 &&
        !saved.prefs.categories.includes("Steps")
      ) {
        saved.prefs = {
          ...saved.prefs,
          categories: [...saved.prefs.categories, "Steps"],
        };
      }
      const allPrevious = ["Tasks", "Habits", "Gym", "Food", "Steps"] as const;
      if (
        !saved.water &&
        allPrevious.every((c) => saved.prefs.categories.includes(c))
      ) {
        saved.prefs = {
          ...saved.prefs,
          categories: [
            ...new Set([
              ...saved.prefs.categories,
              "Water",
              "Supplements",
            ] as const),
          ],
        };
      }
      set({
        ...saved,
        walks: saved.walks ?? [],
        water: saved.water ?? [],
        supplements: saved.supplements ?? [],
      });
      revision.current = doc?.revision ?? 0;
      setEmail(data.mode === "account" ? (data.email ?? null) : null);
      setMode(data.mode);
      setError("");
    } catch {
      setError(
        "Could not open your saved journal. Retry to load your records.",
      );
      setMode("error");
      setEmail(null);
    }
  }
  useEffect(() => {
    void load();
    const listener = (e: StorageEvent) => {
      if (e.key === key) void load();
    };
    window.addEventListener("storage", listener);
    return () => window.removeEventListener("storage", listener);
  }, []);
  async function commit(next: Journal) {
    if (lock.current || !["local", "account"].includes(mode)) return false;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      if (mode === "local") {
        const previous = JSON.parse(localStorage.getItem(key) ?? "null");
        if ((previous?.revision ?? 0) !== revision.current)
          throw Error(
            "Your journal changed in another tab. Reload your records before saving.",
          );
        localStorage.setItem(
          key,
          JSON.stringify({ revision: revision.current + 1, journal: next }),
        );
      } else {
        const r = await fetch("/api/journal", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ revision: revision.current, journal: next }),
        });
        if (r.status === 409)
          throw Error(
            "Another session changed this journal. Reload your records before saving.",
          );
        if (!r.ok)
          throw Error(
            "Could not save. Your input is still here. Please retry.",
          );
      }
      revision.current++;
      set(next);
      return true;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Save failed. Please retry.",
      );
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return { j, mode, email, error, busy, commit, load };
}
