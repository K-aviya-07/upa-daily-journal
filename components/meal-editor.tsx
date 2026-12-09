"use client";
import { useState } from "react";
import { Plus, X } from "lucide-react";
import {
  type Journal,
  type Meal,
  type Food,
  newFood,
  nutrients,
  dateKey,
} from "@/lib/journal";
import { FoodLookup } from "./food-lookup";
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
    [reuse, setReuse] = useState(false),
    [error, setError] = useState("");
  const energy = nutrients(m.foods, "kcal");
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
      <FoodLookup initialPhoto={photo} onAdd={append} />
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
          {f.basis === "100g" ? (
            <div className="weighedFood">
              <Field title="Weight eaten (g)">
                <input
                  required
                  type="number"
                  min="0.1"
                  step="any"
                  value={
                    f.quantity === ""
                      ? ""
                      : Number((Number(f.quantity) * 100).toFixed(4))
                  }
                  onChange={(e) =>
                    edit(i, {
                      quantity:
                        e.target.value === ""
                          ? ""
                          : String(Number(e.target.value) / 100),
                    })
                  }
                />
              </Field>
              <strong>
                {j.prefs.calories && f.kcal !== ""
                  ? "≈ " +
                    Math.round(Number(f.kcal) * Number(f.quantity)) +
                    " kcal"
                  : ""}
              </strong>
            </div>
          ) : (
            <>
              {" "}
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
            </>
          )}
          <details
            key={f.basis}
            className="nutritionDetails"
            open={f.basis !== "100g"}
          >
            <summary>Edit nutrition details</summary>
            <div className="formGrid">
              {(["kcal", "protein", "carbs", "fat"] as const).map((k, n) => (
                <Field
                  key={k}
                  title={[
                    "kcal / portion",
                    "Protein g / portion",
                    "Carbs g / portion",
                    "Fat g / portion",
                  ][n].replace(
                    "portion",
                    f.basis === "100g" ? "100 g" : "portion",
                  )}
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
          </details>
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
      {j.prefs.calories && (
        <div className="mealEstimate" aria-live="polite">
          <span>Estimated meal total</span>
          <strong>
            {energy.has
              ? Math.round(energy.value).toLocaleString() + " kcal"
              : "Calories unknown"}
          </strong>
          {energy.partial && <small>Some foods have no calorie value.</small>}
        </div>
      )}
      <footer>
        {remove && <DeleteButton onDelete={remove} />}
        <button className="primary">Save meal</button>
      </footer>
    </form>
  );
}
