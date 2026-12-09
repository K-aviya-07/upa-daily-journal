"use client";
import {
  BookOpen,
  CheckSquare,
  Dumbbell,
  Droplets,
  Grid2X2,
} from "lucide-react";
import { Wordmark, ThemeSwitch } from "./identity";
import { JournalSpread } from "./journal-spread";

const sections = [
  {
    route: "Checklist",
    title: "Plan the day",
    detail: "Tasks, recurring habits and streaks",
    Icon: CheckSquare,
  },
  {
    route: "Gym",
    title: "Keep a training diary",
    detail: "Working sets and supplements",
    Icon: Dumbbell,
  },
  {
    route: "Food",
    title: "Record a meal",
    detail: "Food photos, portions and calories",
    Icon: BookOpen,
  },
  {
    route: "Water",
    title: "Take a water break",
    detail: "Drinks and timed reminders",
    Icon: Droplets,
  },
  {
    route: "Progress",
    title: "Look back",
    detail: "Activity maps and weekly trends",
    Icon: Grid2X2,
  },
] as const;

export function Welcome({
  day,
  onOpenToday,
  account,
}: {
  day: string;
  onOpenToday: () => void;
  account: boolean;
}) {
  return (
    <div className="frontDoor">
      <header className="masthead">
        <div className="brandLock">
          <Wordmark home />
          <span>Daily journal</span>
        </div>
        <div>
          <a className="guideNav" href="/readme.html">
            Field guide
          </a>
          <a href="/login">{account ? "Your account" : "Sign in"}</a>
          <ThemeSwitch />
        </div>
      </header>
      <main className="frontMain">
        <div className="frontSpread">
          <section className="frontCopy">
            {day && (
              <p className="folioLabel">
                {new Intl.DateTimeFormat(undefined, {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }).format(new Date(day + "T12:00:00"))}
              </p>
            )}
            <h1>
              The daily
              <br />
              <em>logbook.</em>
            </h1>
            <p className="standfirst">
              A place for what you planned, what you lifted and how you looked
              after yourself today.
            </p>
            <div className="frontActions">
              <a href="#Today" onClick={onOpenToday} className="solidLink">
                <BookOpen size={17} />
                Open today’s journal
              </a>
              <a className="underLink" href="#Progress">
                See my heatmaps
              </a>
            </div>
          </section>
          <JournalSpread />
        </div>
        <nav className="frontIndex" aria-label="Journal shortcuts">
          <h2>Open to a section</h2>
          <div>
            {sections.map(({ route, title, detail, Icon }) => (
              <a href={"#" + route} key={route}>
                <Icon size={21} />
                <strong>{title}</strong>
                <span>{detail}</span>
              </a>
            ))}
          </div>
        </nav>
      </main>
      <footer className="frontFoot">
        <span>UPA · Personal journal</span>
        <a href="/readme.html">How the journal works</a>
      </footer>
    </div>
  );
}
