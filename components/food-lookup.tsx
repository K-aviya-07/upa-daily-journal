"use client";
import { useEffect, useRef, useState } from "react";
import { Camera, Search, Plus } from "lucide-react";
import { type Food } from "@/lib/journal";
export function FoodLookup({
  initialPhoto,
  onAdd,
}: {
  initialPhoto: boolean;
  onAdd: (foods: Food[]) => void;
}) {
  const [photo, setPhoto] = useState(initialPhoto),
    [cloud, setCloud] = useState(false),
    [file, setFile] = useState<File | null>(null),
    [preview, setPreview] = useState(""),
    [names, setNames] = useState<string[]>([]),
    [q, setQ] = useState(""),
    [results, setResults] = useState<Food[]>([]),
    [pending, setPending] = useState(false),
    [searching, setSearching] = useState(false),
    [message, setMessage] = useState(""),
    [local, setLocal] = useState(true);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    fetch("/api/food")
      .then((r) => r.json() as Promise<{ photo: boolean }>)
      .then((c) => setCloud(c.photo))
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  useEffect(() => {
    setResults([]);
    setSearching(false);
    if (!q.trim()) return;
    const ctrl = new AbortController();
    setSearching(true);
    const t = setTimeout(async () => {
      try {
        const r = await fetch("/api/food?q=" + encodeURIComponent(q.trim()), {
          signal: ctrl.signal,
        });
        if (!r.ok) throw Error();
        const data = (await r.json()) as { items: Food[] };
        setResults(data.items);
        setMessage(
          data.items.length
            ? ""
            : "No matching food. Try one main ingredient or add the label details below.",
        );
      } catch {
        if (!ctrl.signal.aborted)
          setMessage(
            "Food search could not load. Retry or enter the food below.",
          );
      } finally {
        if (!ctrl.signal.aborted) setSearching(false);
      }
    }, 180);
    return () => {
      ctrl.abort();
      clearTimeout(t);
    };
  }, [q]);
  async function analyze() {
    if (!file || pending) return;
    setPending(true);
    setNames([]);
    setMessage("");
    try {
      if (local) {
        const { classifyFood } = await import("@/lib/classify-food");
        const suggested = await classifyFood(file);
        setNames(suggested);
        if (!suggested.length)
          setMessage(
            "No recognizable dish. Search for the food by name below.",
          );
      } else {
        const body = new FormData();
        body.set("photo", file);
        const r = await fetch("/api/food", { method: "POST", body });
        const data = (await r.json()) as { items: Food[]; error?: string };
        if (!r.ok) throw Error(data.error);
        onAdd(data.items);
        setPhoto(false);
      }
    } catch {
      setMessage(
        "Photo analysis could not finish. Try a clear picture of one dish or search by name.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <section className="foodLookup">
      <div className="lookupHead">
        <h3>Find a food</h3>
        <button
          type="button"
          aria-expanded={photo}
          onClick={() => setPhoto(!photo)}
        >
          <Camera size={16} />
          Upload food photo
        </button>
      </div>
      {photo && (
        <div className="photoDesk">
          <p>
            Choose a clear photo of one dish. Confirm the food and its weight to
            estimate calories.
          </p>
          {cloud && (
            <label className="field">
              <span>Analyzer</span>
              <select
                value={local ? "local" : "cloud"}
                onChange={(e) => setLocal(e.target.value === "local")}
              >
                <option value="local">On this device</option>
                <option value="cloud">
                  OpenAI (sends the photo to OpenAI’s servers)
                </option>
              </select>
            </label>
          )}
          <label className="field">
            <span>Food photo</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              disabled={pending}
              onChange={(e) => {
                const f = e.target.files?.[0];
                setNames([]);
                setMessage("");
                if (!f) {
                  setFile(null);
                  return;
                }
                if (
                  !["image/jpeg", "image/png", "image/webp"].includes(f.type) ||
                  f.size > (local ? 12000000 : 4000000)
                ) {
                  setFile(null);
                  setMessage(
                    "Choose a JPEG, PNG or WebP under " +
                      (local ? "12" : "4") +
                      " MB.",
                  );
                  return;
                }
                setFile(f);
              }}
            />
          </label>
          {preview && (
            <img
              className="foodPreview"
              src={preview}
              alt="Selected meal for review"
            />
          )}
          <button type="button" disabled={!file || pending} onClick={analyze}>
            {pending ? "Analyzing photo…" : "Analyze photo"}
          </button>
          <small>
            {local
              ? "Runs on this device. The first scan downloads the recognition tools."
              : "Your photo will be sent to OpenAI."}
          </small>
          {names.length > 0 && (
            <div>
              <strong>Which dish looks right?</strong>
              <div className="chips">
                {names.map((n) => (
                  <button
                    type="button"
                    key={n}
                    onClick={() => {
                      setQ(n);
                      input.current?.focus();
                    }}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <small>
                Choose a suggestion to find a nutrition match, or type a
                different food.
              </small>
            </div>
          )}
        </div>
      )}
      <label className="foodSearch">
        <Search size={17} />
        <input
          ref={input}
          aria-label="Search foods"
          type="search"
          placeholder="Search rice, banana, lentils…"
          value={q}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.preventDefault();
          }}
          onChange={(e) => setQ(e.target.value)}
        />
      </label>
      {searching && <small role="status">Searching foods…</small>}
      {results.length > 0 && (
        <div className="foodResults">
          {results.map((f) => (
            <button
              type="button"
              key={f.source}
              onClick={() => {
                onAdd([f]);
                setQ("");
                setMessage("");
              }}
            >
              <span>
                {f.name}
                <small>{f.kcal || "Unknown"} kcal / 100 g</small>
              </span>
              <Plus size={16} />
            </button>
          ))}
        </div>
      )}
      {message && <small role="status">{message}</small>}
    </section>
  );
}
