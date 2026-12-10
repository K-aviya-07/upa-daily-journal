"use client";
import { Wordmark, ThemeSwitch } from "./identity";
import { AccountLink } from "./account-link";
import { JournalSpread } from "./journal-spread";

const sections = [
  {
    route: "Checklist",
    title: "Tasks",
    detail: "Daily checklist and recurring habits",
  },
  { route: "Gym", title: "Workouts", detail: "Sets, reps and weight" },
  { route: "Food", title: "Meals", detail: "Food photos and calories" },
  { route: "Water", title: "Water", detail: "Drinks and reminders" },
  { route: "Progress", title: "Heatmaps", detail: "Your activity by day" },
] as const;

export function Welcome({
  day,
  onOpenToday,
  mode,
  email,
}: {
  day: string;
  onOpenToday: () => void;
  mode: string;
  email: string | null;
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
            Help
          </a>
          <AccountLink mode={mode} email={email} />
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
            <h1>Your daily journal</h1>
            <p className="standfirst">
              Keep today’s list, the weights you lifted and the meals you ate in
              one place.
            </p>
            <div className="frontActions">
              <a href="#Today" onClick={onOpenToday} className="solidLink">
                Open today’s log
              </a>
              <a className="underLink" href="#Progress">
                View my heatmaps
              </a>
            </div>
          </section>
          <JournalSpread />
        </div>
        <nav className="frontIndex" aria-label="In your journal">
          <h2>In your journal</h2>
          <div>
            {sections.map(({ route, title, detail }) => (
              <a href={"#" + route} key={route}>
                <strong>{title}</strong>
                <span>{detail}</span>
              </a>
            ))}
          </div>
        </nav>
      </main>
      <footer className="frontFoot">
        <span>UPA, a personal journal</span>
        <a href="/readme.html">How the journal works</a>
      </footer>
    </div>
  );
}
