# UPA · Ultimate Productivity App

A personal daily journal for checklists, recurring habits, gym sessions and meals. The Today screen combines a date selector, checklist, workout diary, food diary and a full-year master heatmap.

## Run locally

Requires Node.js 22.13 or later and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed in the terminal. The unsigned local preview saves entries in the browser's local storage. Export a JSON backup from Settings before clearing browser data.

## Core workflows

- **Checklist** supports due dates and times, priorities, categories, subtasks, selected weekdays and intervals. Complete a task or open its name to edit it.
- **Habits** supports selected days and weekly targets, pauses, archives, current and longest streaks, and date-specific history. Schedule changes take effect from today.
- **Gym** records weighted, bodyweight and timed sets. Start from a routine or copy a session, compare previous sets, and save a plan, draft or finished workout. Link a task or habit under session details. A completed linked session contributes one completion per linked activity and date.
- **Food** multiplies each food's nutrient values per portion by its portion count. Unreported nutrients remain unknown. Frequently used meals can be saved for reuse.
- **Progress** shows yearly maps by category, habit, task, exercise and food. Select a date to inspect its records. The master scale counts distinct selected categories with entries. Phones open the heatmap as a monthly calendar with labeled dates. Switch to Year for the full-year view. The week and month summaries count records through the selected date. Settings includes a larger reading size.

## Account storage

The private hosted Site uses the Sites sign-in identity and a Cloudflare D1 database bound as `DB`. The server derives the journal owner from the authenticated identity. Revisions prevent one signed-in session from silently overwriting another. A conflict prompts a reload. Settings provides JSON export and erases journal contents on request.

To exercise account storage locally, build the Worker, apply the schema to the local D1 emulator once, then run the development server and visit `/signin-with-chatgpt?return_to=/`. Local sign-in supplies a development identity. Local and hosted databases are separate.

```sh
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_brave_micromax.sql
npm run dev
```

## Optional food services

Set runtime secrets in the hosting environment, or in an untracked local `.dev.vars` file for development.

| Setting | Purpose |
| --- | --- |
| `USDA_API_KEY` | Enables FoodData Central search, including source IDs and nutrients per 100 g. |
| `OPENAI_API_KEY` | Enables server-side photo suggestions through OpenAI. |
| `FOOD_VISION_MODEL` | Optional vision model override. Defaults to `gpt-4o-mini`. |

Manual logging and saved meals work without credentials. Photo analysis accepts a JPEG, PNG or WebP up to 4 MB. The image is sent when the user selects Analyze. UPA keeps the reviewed meal entry and does not retain the photo. With both services configured, the server can match suggested foods and estimated portions to database values. Check the match and portion before saving. When matches or values are missing, enter the label or recipe information manually.

## Verification

```sh
npx tsc --noEmit
npm run build
```

The app uses React, TypeScript, Vinext and plain CSS. The deployment manifest is in `.openai/hosting.json` and the database migration is in `drizzle/`.
