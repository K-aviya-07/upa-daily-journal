"use client";
import { useState } from "react";
import {
  BookOpen,
  CalendarCheck,
  Check,
  Dumbbell,
  Utensils,
  Footprints,
  Grid2X2,
} from "lucide-react";
import { Wordmark, ThemeSwitch } from "./identity";
const examples = [
  {
    label: "Checklist",
    name: "Read a chapter",
    detail: "Daily habit",
    icon: CalendarCheck,
  },
  {
    label: "Training",
    name: "Upper body",
    detail: "Bench press · 3 sets",
    icon: Dumbbell,
  },
  { label: "Food", name: "Lunch", detail: "Rice and dal", icon: Utensils },
  {
    label: "Walk",
    name: "Afternoon walk",
    detail: "Phone step counter",
    icon: Footprints,
  },
];
export function Welcome() {
  const [marks, setMarks] = useState<number[]>([]);
  const toggle = (i: number) =>
    setMarks((old) =>
      old.includes(i) ? old.filter((k) => k !== i) : [...old, i],
    );
  return (
    <div className="cover">
      <header className="coverHead">
        <Wordmark home />
        <div>
          <ThemeSwitch />
          <a className="quietLink" href="#Today">
            Open journal <BookOpen size={16} />
          </a>
        </div>
      </header>
      <main className="coverMain">
        <section className="coverHero">
          <div className="coverIntro">
            <div className="coverRule">
              <span />
              Ultimate Productivity App
            </div>
            <h1>
              Your day,
              <br />
              <em>on one page.</em>
            </h1>
            <p>
              Check off a task, record a set, log your lunch and count a walk.
              See how those days add up in your own activity map.
            </p>
            <div className="coverActions">
              <a className="coverPrimary" href="#Today">
                <BookOpen size={18} />
                Open my journal
              </a>
              <a className="quietLink" href="#Progress">
                <Grid2X2 size={16} />
                View progress
              </a>
            </div>
          </div>
          <div className="bookStage">
            <div className="notebook">
              <div className="bookBinding" aria-hidden="true" />
              <div className="bookPage">
                <div className="bookTitle">
                  <span>Daily log</span>
                  <small>Interactive sample</small>
                </div>
                <p className="sampleHint">
                  Tap an entry to mark it in the map.
                </p>
                <div className="sampleList">
                  {examples.map((item, i) => (
                    <button
                      key={item.label}
                      type="button"
                      aria-pressed={marks.includes(i)}
                      onClick={() => toggle(i)}
                    >
                      <span className="sampleCheck">
                        {marks.includes(i) && <Check size={15} />}
                      </span>
                      <span>
                        <b>{item.name}</b>
                        <small>{item.detail}</small>
                      </span>
                      <item.icon size={18} />
                    </button>
                  ))}
                </div>
                <div className="sampleFoot">
                  <strong>Activity map</strong>
                  <span aria-live="polite">{marks.length} / 4 categories</span>
                </div>
                <div className="sampleMap" aria-hidden="true">
                  {Array.from({ length: 70 }, (_, i) => (
                    <i
                      key={i}
                      className={
                        i === 66
                          ? "sampleCurrent l" + marks.length
                          : "sampleDot l" +
                            (i < 66
                              ? [0, 1, 0, 2, 0, 0, 3, 0, 1, 0, 4][
                                  (i * 7 + Math.floor(i / 7)) % 11
                                ]
                              : 0)
                      }
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="coverIndex" aria-label="Open a journal section">
          {[
            {
              title: "Plan the day",
              body: "Tasks, habits and streaks",
              route: "Checklist",
              icon: CalendarCheck,
            },
            {
              title: "Record a workout",
              body: "Exercises, sets and weights",
              route: "Gym",
              icon: Dumbbell,
            },
            {
              title: "Log a meal",
              body: "Food photos, portions and calories",
              route: "Food",
              icon: Utensils,
            },
          ].map((v) => (
            <a key={v.title} href={"#" + v.route}>
              <v.icon size={22} />
              <strong>{v.title}</strong>
              <span>{v.body}</span>
            </a>
          ))}
        </section>
      </main>
    </div>
  );
}
