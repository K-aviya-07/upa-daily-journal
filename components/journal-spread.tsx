"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";

const pages = ["Plan", "Gym", "Water", "Food"] as const;
type Page = (typeof pages)[number];

/** Small two-ink drawings mark the four sample pages. */
function Plate({ page }: { page: Page }) {
  return (
    <svg
      viewBox="0 0 180 156"
      className="spreadPlate"
      aria-hidden="true"
      focusable="false"
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {page === "Plan" && (
          <>
            <path fill="var(--plate-tone)" d="m18 95 72-30 61 28-76 41z" />
            <path fill="var(--art-paper)" d="m18 88 72-30 61 28-76 40z" />
            <path d="m25 93 50 26 65-34M38 88l16-7m-7 12 24-11m-15 16 33-16" />
            <g transform="rotate(35 115 60)">
              <path fill="var(--pad-yellow)" d="M107 9h13v63l-6.5 17-6.5-17z" />
              <path fill="var(--art-paper)" d="M107 65h13v7l-6.5 17-6.5-17z" />
              <path d="M111 13v48m6-48v48m-5 18 1.5 6 2-6" />
            </g>
            <path d="m72 105 10 2 14-15" strokeWidth="3.3" />
          </>
        )}
        {page === "Gym" && (
          <g transform="rotate(-23 90 83)">
            <path fill="var(--plate-tone)" d="M29 70h119v16H29z" />
            <path fill="var(--art-paper)" d="M19 61h9v34h-9zm131 0h9v34h-9z" />
            <path fill="var(--pad-yellow)" d="m31 48 8-3 13 7v52l-10 6-11-5z" />
            <path
              fill="var(--art-paper)"
              d="m49 40 10-4 14 7v68l-12 6-12-5zm62 1 9-5 14 6v68l-10 7-13-6z"
            />
            <path
              fill="var(--pad-yellow)"
              d="m131 49 8-4 12 6v53l-10 7-10-5z"
            />
            <path d="m50 41 11 7 12-5m-12 5v64m51-70 11 6 10-5m-10 5v63m10-60 8 5 9-5m-9 5v49M32 49l9 6 9-3m-9 3v50m35-23 5-8m3 8 5-8m3 8 5-8m3 8 5-8" />
          </g>
        )}
        {page === "Water" && (
          <>
            <path
              fill="var(--art-paper)"
              d="M49 34c19-7 66-7 86 0l-12 91c-12 10-47 10-60 0z"
            />
            <path
              fill="var(--plate-tone)"
              d="M54 64c16 5 28 2 40-1s23-6 37-1l-9 62c-16 8-43 8-58 0z"
            />
            <ellipse fill="var(--art-paper)" cx="92" cy="34" rx="43" ry="8" />
            <path d="m61 49 4 29m6 33 1 7m5-24 3 24m35-56-6 54m-38 9c10 3 30 3 39-1" />
            <path
              fill="var(--pad-yellow)"
              d="M137 26c7-9 9-14 11-20 5 9 11 17 11 23a11 11 0 1 1-22-3z"
            />
          </>
        )}
        {page === "Food" && (
          <>
            <ellipse
              fill="var(--plate-tone)"
              cx="89"
              cy="108"
              rx="72"
              ry="25"
            />
            <ellipse fill="var(--art-paper)" cx="89" cy="104" rx="70" ry="24" />
            <ellipse cx="89" cy="104" rx="55" ry="16" />
            <path
              fill="var(--pad-yellow)"
              d="M43 87c36 7 74-14 84-53l7 2 4 7c5 27-19 65-57 69-22 3-39-5-48-19l4-6z"
            />
            <path d="M39 89c20 16 51 11 73-9 11-11 18-25 21-40m-95 52 4-3m86-54 8 4" />
          </>
        )}
      </g>
    </svg>
  );
}

const planItems = ["Read a chapter", "Pack a gym bag", "Plan lunch"];
const headings: Record<Page, string> = {
  Plan: "Daily checklist",
  Gym: "Gym checklist",
  Water: "Water log",
  Food: "Meal log",
};

export function JournalSpread() {
  const [page, setPage] = useState<Page>("Plan");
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
        <span className="spreadCaption">Interactive sample</span>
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
        <div className="spreadPrint" aria-hidden="true">
          <div className="spreadStamp">
            <Plate page={page} />
          </div>
        </div>
        <div className="spreadSheet">
          <h2>{headings[page]}</h2>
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
                <span className="padProgress" aria-hidden="true">
                  {planItems.map((name, index) => (
                    <i key={name} data-filled={index < finished} />
                  ))}
                </span>
              </p>
            </>
          )}
          {page === "Gym" && (
            <>
              <div className="spreadRows">
                <div className="spreadEntry">
                  <strong>Bench press</strong>
                  <span>3 sets · 8 reps · 40 kg</span>
                </div>
                <label className="spreadCheck">
                  <input
                    type="checkbox"
                    checked={taken}
                    onChange={(e) => setTaken(e.target.checked)}
                  />
                  <span>Protein powder taken</span>
                </label>
              </div>
              <p className="spreadStatus" role="status">
                {taken ? "Supplement checked off" : "1 supplement on the list"}
              </p>
            </>
          )}
          {page === "Water" && (
            <>
              <div className="spreadRows">
                <div className="spreadEntry">
                  <strong>Water logged</strong>
                  <output aria-live="polite">{water} mL</output>
                </div>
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
                <div className="spreadEntry">
                  <strong>Banana, raw</strong>
                  <span>97 kcal per 100 g</span>
                </div>
                <div
                  className="spreadPortions"
                  role="group"
                  aria-label="Banana portion"
                >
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
