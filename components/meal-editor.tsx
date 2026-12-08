"use client";
import { useEffect, useState } from "react";
import { Camera, Plus, X } from "lucide-react";
import {
  type Journal,
  type Meal,
  type Food,
  newFood,
  dateKey,
} from "@/lib/journal";
import { Field, DeleteButton } from "./journal-fields";
export function MealEditor({
  initial,
  j,
  photo,
  save,
  remove,
}: {
  initial: Meal;
  j: Journal;
  photo: boolean;
  save: (m: Meal, reuse: boolean) => void;
  remove?: () => void;
}) {
  const [m, set] = useState(structuredClone(initial)),
    [caps, setCaps] = useState<{ photo: boolean; search: boolean } | null>(
      null,
    ),
    [file, setFile] = useState<File | null>(null),
    [reuse, setReuse] = useState(false),
    [scan, setScan] = useState(photo),
    [q, setQ] = useState(""),
    [results, setResults] = useState<Food[]>([]),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/food")
      .then((r) => r.json() as Promise<{ photo: boolean; search: boolean }>)
      .then(setCaps)
      .catch(() => setCaps({ photo: false, search: false }));
  }, []);
  function change(p: Partial<Meal>) {
    set({ ...m, ...p });
  }
  function edit(i: number, p: Partial<Food>) {
    change({ foods: m.foods.map((f, k) => (k === i ? { ...f, ...p } : f)) });
  }
  function append(items: Food[]) {
    set((s) => ({
      ...s,
      foods: [...s.foods.filter((f) => f.name || f.kcal), ...items],
    }));
  }
  async function request(image: boolean) {
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      if (image && file) form.set("photo", file);
      const r = await fetch(
        image ? "/api/food" : "/api/food?q=" + encodeURIComponent(q),
        image ? { method: "POST", body: form } : {},
      );
      const data = (await r.json()) as { error?: string; items: Food[] };
      if (!r.ok) throw Error(data.error || "Request failed.");
      if (image) {
        append(data.items);
        setScan(false);
      } else {
        setResults(data.items);
        if (!data.items.length) setError("No matching foods found.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!m.foods.length || m.foods.some((f) => !f.name.trim())) {
          setError("Add at least one named food.");
          return;
        }
        save(m, reuse);
      }}
    >
      <div className="formGrid">
        <Field title="Meal">
          <select
            value={m.type}
            onChange={(e) => change({ type: e.target.value })}
          >
            {["Breakfast", "Lunch", "Dinner", "Snack", "Other"].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </Field>
        <Field title="Date">
          <input
            required
            type="date"
            max={dateKey()}
            value={m.date}
            onChange={(e) => change({ date: e.target.value })}
          />
        </Field>
      </div>
      {j.savedMeals.length > 0 && (
        <Field title="Reuse saved meal">
          <select
            defaultValue=""
            onChange={(e) => {
              const saved = j.savedMeals.find((a) => a.id === e.target.value);
              if (saved)
                change({
                  foods: structuredClone(saved.foods),
                  type: saved.type,
                });
            }}
          >
            <option value="">Choose a saved meal</option>
            {j.savedMeals.map((s) => (
              <option key={s.id} value={s.id}>
                {s.foods.map((f) => f.name).join(", ")}
              </option>
            ))}
          </select>
        </Field>
      )}
      <button type="button" onClick={() => setScan(!scan)}>
        <Camera size={16} />
        Upload food photo
      </button>
      {scan && (
        <div className="notice">
          {!caps ? (
            "Checking photo service…"
          ) : !caps.photo ? (
            "Photo analysis is unavailable. You can enter this meal below."
          ) : (
            <>
              <p>
                Analyze sends this photo to OpenAI. Review food matches,
                portions and hidden ingredients before saving. Calories are
                estimates.
              </p>
              <input
                aria-label="Food photo"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (
                    f &&
                    (f.size > 4000000 ||
                      !["image/jpeg", "image/png", "image/webp"].includes(
                        f.type,
                      ))
                  ) {
                    setFile(null);
                    setError("Choose a JPEG, PNG or WebP under 4 MB.");
                  } else setFile(f ?? null);
                }}
              />
              <button
                type="button"
                disabled={!file || busy}
                onClick={() => request(true)}
              >
                {busy ? "Analyzing…" : "Analyze photo"}
              </button>
            </>
          )}
        </div>
      )}
      {caps?.search && (
        <>
          <Field title="Search USDA FoodData Central">
            <input value={q} onChange={(e) => setQ(e.target.value)} />
          </Field>
          <button
            type="button"
            disabled={!q.trim() || busy}
            onClick={() => request(false)}
          >
            Search foods
          </button>
          {results.map((f) => (
            <button
              type="button"
              key={f.source}
              onClick={() => {
                append([f]);
                setResults([]);
              }}
            >
              {f.name} · {f.unit}
            </button>
          ))}
        </>
      )}
      {m.foods.map((f, i) => (
        <fieldset key={i}>
          <legend>Food {i + 1}</legend>
          <div className="row">
            <input
              aria-label="Food name"
              required
              placeholder="Food or dish name"
              value={f.name}
              onChange={(e) => edit(i, { name: e.target.value })}
            />
            <button
              type="button"
              className="icon"
              aria-label="Remove food"
              onClick={() =>
                change({ foods: m.foods.filter((_, k) => k !== i) })
              }
            >
              <X size={16} />
            </button>
          </div>
          <div className="formGrid">
            <Field title="Number of portions">
              <input
                type="number"
                min=".001"
                step="any"
                required
                value={f.quantity}
                onChange={(e) => edit(i, { quantity: e.target.value })}
              />
            </Field>
            <Field title="One portion equals">
              <input
                required
                value={f.unit}
                onChange={(e) => edit(i, { unit: e.target.value })}
                placeholder="1 bowl, 100 g, 1 roti…"
              />
            </Field>
          </div>
          <div className="formGrid">
            {(["kcal", "protein", "carbs", "fat"] as const).map((k, n) => (
              <Field
                key={k}
                title={
                  [
                    "kcal / portion",
                    "Protein g / portion",
                    "Carbs g / portion",
                    "Fat g / portion",
                  ][n]
                }
              >
                <input
                  type="number"
                  min="0"
                  step="any"
                  placeholder="Unknown"
                  value={f[k]}
                  onChange={(e) => edit(i, { [k]: e.target.value })}
                />
              </Field>
            ))}
          </div>
          <Field title="Nutrition source (optional)">
            <input
              value={f.source}
              onChange={(e) => edit(i, { source: e.target.value })}
              placeholder="e.g. Package label"
            />
          </Field>
        </fieldset>
      ))}
      <button
        type="button"
        onClick={() => change({ foods: [...m.foods, newFood()] })}
      >
        <Plus size={16} />
        Add food
      </button>
      <div className="formGrid">
        <Field title="Time (optional)">
          <input
            type="time"
            value={m.time}
            onChange={(e) => change({ time: e.target.value })}
          />
        </Field>
        <Field title="Notes">
          <input
            value={m.notes}
            onChange={(e) => change({ notes: e.target.value })}
          />
        </Field>
      </div>
      <label className="check">
        <input
          type="checkbox"
          checked={reuse}
          onChange={(e) => setReuse(e.target.checked)}
        />
        Save for reuse
      </label>
      {error && <p role="alert">{error}</p>}
      <footer>
        {remove && <DeleteButton onDelete={remove} />}
        <button className="primary" disabled={busy}>
          Save meal
        </button>
      </footer>
    </form>
  );
}
