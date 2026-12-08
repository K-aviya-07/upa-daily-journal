"use client";

import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Footprints,
  Grid2X2,
  Repeat2,
  Utensils,
} from "lucide-react";
import { Wordmark, ThemeSwitch } from "./identity";
import { DayLandscape } from "./day-landscape";

const sections = [
  {
    route: "Checklist",
    title: "Checklist",
    detail: "Tasks & due dates",
    icon: CheckSquare,
  },
  {
    route: "Habits",
    title: "Habits",
    detail: "Routines & streaks",
    icon: Repeat2,
  },
  {
    route: "Gym",
    title: "Gym diary",
    detail: "Sets, reps & weights",
    icon: Dumbbell,
  },
  {
    route: "Food",
    title: "Food diary",
    detail: "Meals & calories",
    icon: Utensils,
  },
  {
    route: "Steps",
    title: "Steps",
    detail: "Walks & step counts",
    icon: Footprints,
  },
] as const;

const stops = [
  { time: "07:00", name: "Read a chapter", section: "Habits", x: 70, y: 282 },
  {
    time: "09:15",
    name: "Finish the first draft",
    section: "Checklist",
    x: 192,
    y: 243,
  },
  {
    time: "12:30",
    name: "Log rice and dal",
    section: "Food diary",
    x: 323,
    y: 251,
  },
  {
    time: "17:00",
    name: "Record three bench sets",
    section: "Gym diary",
    x: 424,
    y: 201,
  },
  {
    time: "18:20",
    name: "Take an evening walk",
    section: "Steps",
    x: 550,
    y: 172,
  },
] as const;

function SampleDay() {
  const [index, setIndex] = useState(0);
  const stop = stops[index];
  return (
    <figure className="dayIllustration" aria-label="Interactive sample day">
      <div className="dayPrint">
        <div className="printCaption">
          <span>Sample day</span>
          <span>
            {stops[0].time} – {stops[stops.length - 1].time}
          </span>
        </div>
        <DayLandscape points={stops} active={index} />
      </div>
      <figcaption>
        <div className="sampleMoment" aria-live="polite" aria-atomic="true">
          <span>
            {stop.time} <span aria-hidden="true">/</span> {stop.section}
          </span>
          <strong>{stop.name}</strong>
        </div>
        <div className="sampleControls">
          <button
            type="button"
            aria-label="Previous sample activity"
            onClick={() => setIndex((index + stops.length - 1) % stops.length)}
          >
            <ChevronLeft size={17} />
          </button>
          <span aria-hidden="true">
            {index + 1} / {stops.length}
          </span>
          <button
            type="button"
            aria-label="Next sample activity"
            onClick={() => setIndex((index + 1) % stops.length)}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </figcaption>
    </figure>
  );
}

export function Welcome({
  day,
  onOpenToday,
}: {
  day: string;
  onOpenToday: () => void;
}) {
  const date = day
    ? new Intl.DateTimeFormat(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
      }).format(new Date(day + "T12:00:00"))
    : "Daily journal";
  return (
    <div className="cover">
      <header className="coverHead">
        <div className="coverBrand">
          <Wordmark home />
          <span>Daily journal</span>
        </div>
        <div className="coverNav">
          <a href="/readme.html">
            Project guide <ArrowUpRight size={15} />
          </a>
          <ThemeSwitch />
        </div>
      </header>
      <main className="coverMain">
        <section className="coverHero" aria-labelledby="cover-title">
          <div className="coverIntro">
            <p className="coverDate">
              <span aria-hidden="true" />
              {date}
            </p>
            <h1 id="cover-title">
              A journal
              <br />
              <em>for today.</em>
            </h1>
            <p className="coverLead">
              Plan a task, record a workout, log a meal. Keep the small things
              together and see your year take shape.
            </p>
            <div className="coverActions">
              <a className="coverPrimary" href="#Today" onClick={onOpenToday}>
                Open today’s journal <ArrowRight size={18} />
              </a>
              <a className="coverSecondary" href="#Progress">
                <Grid2X2 size={17} /> View heatmaps
              </a>
            </div>
          </div>
          <SampleDay />
        </section>
        <nav className="coverIndex" aria-label="Journal sections">
          <h2>Your journal</h2>
          <div className="sectionLinks">
            {sections.map(({ route, title, detail, icon: Icon }) => (
              <a key={route} href={"#" + route}>
                <Icon size={22} strokeWidth={1.6} />
                <strong>{title}</strong>
                <span>{detail}</span>
                <ArrowUpRight className="sectionArrow" size={14} />
              </a>
            ))}
          </div>
        </nav>
      </main>
    </div>
  );
}
