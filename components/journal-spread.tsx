"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";

const pages = ["Gym", "Plan", "Water", "Food"] as const;
type Page = (typeof pages)[number];

const planItems = ["Read a chapter", "Pack a gym bag", "Plan lunch"];
const workingSets = [
  { weight: 35, reps: 10 },
  { weight: 40, reps: 8 },
  { weight: 40, reps: 8 },
];
const headings: Record<Page, string> = {
  Plan: "Daily checklist",
  Gym: "Bench press",
  Water: "Water breaks",
  Food: "Lunch",
};

export function JournalSpread() {
  const [page, setPage] = useState<Page>("Gym");
  const [checked, setChecked] = useState([true, false, false]);
  const [taken, setTaken] = useState(false);
  const [water, setWater] = useState(250);
  const [grams, setGrams] = useState(100);
  const groupId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const finished = checked.filter(Boolean).length;

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const destination: Record<string, number> = {
      ArrowRight: (index + 1) % pages.length,
      ArrowLeft: (index + pages.length - 1) % pages.length,
      Home: 0,
      End: pages.length - 1,
    };
    const next = destination[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setPage(pages[next]);
    tabRefs.current[next]?.focus();
  }

  return (
    <section className="journalSpread" aria-label="Interactive sample journal">
      <div className="spreadTop">
        <span className="spreadCaption">Sample journal</span>
        <div
          className="spreadTabs"
          role="tablist"
          aria-label="Sample journal pages"
        >
          {pages.map((name, index) => (
            <button
              key={name}
              type="button"
              role="tab"
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={groupId + "-" + name}
              aria-controls={groupId + "-page"}
              aria-selected={page === name}
              tabIndex={page === name ? 0 : -1}
              onClick={() => setPage(name)}
              onKeyDown={(event) => moveTab(event, index)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div
        className="spreadLeaves"
        role="tabpanel"
        id={groupId + "-page"}
        aria-labelledby={groupId + "-" + page}
        tabIndex={0}
      >
        <div className="spreadSheet">
          <div className="spreadTitle">
            <h2>{headings[page]}</h2>
            {page === "Gym" && <span>{workingSets.length} working sets</span>}
          </div>
          {page === "Plan" && (
            <>
              <div className="spreadRows">
                {planItems.map((name, index) => (
                  <label className="spreadCheck" key={name}>
                    <input
                      type="checkbox"
                      checked={checked[index]}
                      onChange={() =>
                        setChecked((items) =>
                          items.map((value, i) =>
                            i === index ? !value : value,
                          ),
                        )
                      }
                    />
                    <span>{name}</span>
                  </label>
                ))}
              </div>
              <p className="spreadStatus" role="status">
                <span>
                  {finished} of {planItems.length} done
                </span>
              </p>
            </>
          )}
          {page === "Gym" && (
            <>
              <div className="spreadRows">
                <table
                  className="sampleSets"
                  aria-label="Bench press working sets"
                >
                  <thead>
                    <tr>
                      <th scope="col">Set</th>
                      <th scope="col">Weight</th>
                      <th scope="col">Reps</th>
                    </tr>
                  </thead>
                  <tbody>
                    {workingSets.map((set, index) => (
                      <tr key={index}>
                        <th scope="row">{index + 1}</th>
                        <td>{set.weight} kg</td>
                        <td>{set.reps}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <dl className="spreadNote">
                  <dt>Session note</dt>
                  <dd>Last two sets felt steady.</dd>
                </dl>
                <label className="spreadCheck">
                  <input
                    type="checkbox"
                    checked={taken}
                    onChange={(e) => setTaken(e.target.checked)}
                  />
                  <span>Protein powder taken</span>
                </label>
              </div>
            </>
          )}
          {page === "Water" && (
            <>
              <div className="spreadRows">
                <dl className="spreadFields">
                  <div>
                    <dt>Glass size</dt>
                    <dd>250 mL</dd>
                  </div>
                  <div>
                    <dt>Glasses logged</dt>
                    <dd>{water / 250}</dd>
                  </div>
                  <div>
                    <dt>Total</dt>
                    <dd>
                      <output aria-live="polite">{water} mL</output>
                    </dd>
                  </div>
                </dl>
                <button
                  type="button"
                  className="spreadAction"
                  onClick={() => setWater((total) => total + 250)}
                >
                  Add 250 mL
                </button>
              </div>
              <button
                className="spreadUndo"
                type="button"
                disabled={water <= 250}
                onClick={() => setWater((total) => Math.max(250, total - 250))}
              >
                Undo last glass
              </button>
            </>
          )}
          {page === "Food" && (
            <>
              <div className="spreadRows">
                <dl className="spreadFields">
                  <div>
                    <dt>Food</dt>
                    <dd>Banana, raw</dd>
                  </div>
                  <div>
                    <dt>Energy</dt>
                    <dd>97 kcal per 100 g</dd>
                  </div>
                </dl>
                <div
                  className="spreadPortions"
                  role="group"
                  aria-label="Banana portion"
                >
                  <span>Portion</span>
                  {[100, 150].map((weight) => (
                    <button
                      key={weight}
                      type="button"
                      aria-pressed={grams === weight}
                      onClick={() => setGrams(weight)}
                    >
                      {weight} g
                    </button>
                  ))}
                </div>
              </div>
              <p className="spreadStatus" role="status">
                {Math.round(grams * 0.97)} kcal logged
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
