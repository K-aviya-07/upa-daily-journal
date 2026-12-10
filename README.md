# UPA · Ultimate Productivity App

UPA keeps daily tasks, habits, workouts, meals, walks, water and a personal supplement checklist under one date. Open a previous day to see the workout you did, the weight you used and the entries you recorded around it.

[Read the interactive guide](public/readme.html)

On a phone, use the bottom bar for **Today**, **Workouts**, **Meals** and **Heatmaps**. Open **More** for Tasks, Habits, Water, Steps or Settings. The Today checklist also opens Tasks.

### A day in the journal

| When     | What you do                                                               | Where the record appears                                              |
| -------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Morning  | Complete a task or habit and log the water you drank.                     | Today and the selected activity’s calendar.                           |
| Lunch    | Choose a food, enter the portion in grams and save the meal.              | The food diary, daily totals and Food heatmap.                        |
| Training | Reuse a workout, record each set and mark a personal supplement as taken. | The gym diary and the same supplement checklist on Today.             |
| Later    | Open a date in Heatmaps.                                                  | One list of that day’s activities across the categories you selected. |

<details>
<summary>How does the master heatmap connect those entries?</summary>

The seven categories are Tasks, Habits, Gym, Food, Steps, Water and Supplements. A day with two water logs, a completed workout and a checked supplement has three active categories. Select only Water and Gym and its count becomes two. Select a date to see the contributing records.

The [standalone HTML guide](public/readme.html) includes a sample week with category filters, individual records and an adjustable heatmap. Open the file directly in a browser to use the guide offline.

</details>

### Sign in

Open **Menu** and choose **Sign in** or **Account** to reach the account page. The hosted version uses ChatGPT sign-in; choose **Continue with Google** there when your account offers it. Your email appears on the account page. Without signing in, the journal stays on this device only.

### Add UPA to your home screen

Open the journal in your phone's browser. On iPhone, use Safari's Share menu and choose **Add to Home Screen**. On Android, use Chrome's menu and choose its install or create-shortcut option. Account access and syncing need an internet connection.

## Run locally

Requires Node.js 22.13 or later and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed in the terminal. The unsigned local preview saves entries in the browser's local storage. Export a JSON backup from Settings before clearing browser data.

## Core workflows

- **Tasks** supports due dates and times, priorities, categories, subtasks, selected weekdays and intervals. Complete a task or open its name to edit it.
- **Habits** supports selected days and weekly targets, pauses, archives, current and longest streaks, and date-specific history. Schedule changes take effect from today.
- **Workouts** records weighted, bodyweight and timed sets. Start from a routine or copy a session, compare previous sets, and save a plan, draft or finished workout. Link a task or habit under session details. A completed linked session contributes one completion per linked activity and date.
- **[Workouts → Supplements](/#Gym/Supplements)** keeps your own named items and a check for each date taken. Today and Workouts share the same checklist. Untick to correct an entry or retire an item to preserve its earlier checks.
- **[Water](/#Water)** records each drink in millilitres. Reminders are optional. Set an interval of 1–1,440 minutes, keep UPA visible, and dismiss the prompt or record 250 mL from it. In-app reminders run while the journal is open. You can switch them off and keep logging manually.
- **Meals** multiplies each food's nutrient values per portion by its portion count. Unreported nutrients remain unknown. Frequently used meals can be saved for reuse.
- **Heatmaps** shows yearly maps by category, habit, task, exercise, food and supplement. Select a date to inspect its records. The master scale counts distinct selected categories with entries. Phones open the heatmap as a monthly calendar with labeled dates. Switch to Year for the full-year view. The week and month summaries count records through the selected date. Settings includes a larger reading size.

## Privacy and encryption

Your journal is encrypted in the browser before it is saved. The server and the browser's local storage only ever hold ciphertext.

- **Passphrase.** The first time you open the journal you choose a passphrase (at least 10 characters). It never leaves your device. A key is derived from it with PBKDF2-SHA256 (600,000 rounds).
- **Data key.** A random 256-bit key encrypts the journal with AES-256-GCM, using a fresh random nonce for every save. That key is stored only in wrapped form: once under your passphrase and once under a recovery key.
- **Recovery key.** Shown once, right after you set the passphrase. It is the only way back in if you forget the passphrase. Nobody, including whoever runs the site, can reset or recover it for you.
- **Auto-lock.** The journal locks after 10 minutes without use, or after 3 minutes in the background. The unlocked key lives in memory only.
- **Older journals.** An entry set saved before encryption existed is encrypted the first time you set a passphrase.

What encryption does not cover: your email address, the time of each save, and the size of the journal are visible to the server. The optional cloud photo analyzer sends the photo to OpenAI when you choose it, and the optional USDA lookup sends the search text to USDA. The on-device photo analyzer sends nothing.

Signed-in storage uses a Cloudflare D1 database bound as `DB`. The server derives the journal owner from the authenticated identity, stores the encrypted envelope, and uses a revision number so one session cannot silently overwrite another. A conflict prompts a reload. Settings provides a JSON export and erases journal contents on request.

To exercise account storage locally, build the Worker, apply the schema to the local D1 emulator once, then run the development server and visit `/signin-with-chatgpt?return_to=/`. Local sign-in supplies a development identity. Local and hosted databases are separate.

```sh
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_brave_micromax.sql
npm run dev
```

## Security notes

- **Headers.** Every page response carries a Content-Security-Policy with a per-request script nonce, plus `X-Content-Type-Options`, `Referrer-Policy: no-referrer`, `Strict-Transport-Security`, `Cross-Origin-*` and `Permissions-Policy`. Static files get the same set from `public/_headers`, which `npm run build` regenerates. Page scripts may only come from this site. The app makes no requests to other sites.
- **APIs.** Write requests must come from this site (`Sec-Fetch-Site`/`Origin` check) and be JSON. The journal API accepts only a well-formed encrypted envelope. Photo analysis and the USDA fallback need a signed-in user so strangers cannot spend your API keys.
- **Identity.** The server trusts the identity headers the hosting platform sets (`app/chatgpt-auth.ts`). Only deploy behind a platform that strips those headers from outside requests. If you move to your own host, replace this with a verified session such as Google OAuth.
- **Dependencies.** `npm audit` reports no known issues in production dependencies. Run `npm audit` before each release.
- **Secrets.** Keep keys in the hosting environment or an untracked `.dev.vars` file. Never commit them.

## Meals, photos and nutrition data

Food search includes 5,431 foods with published energy values from the USDA FoodData Central FNDDS 2021–2023 data release. The bundled index contains the description, FDC identifier, and energy, protein, carbohydrate and fat per 100 g. Search for a dish, select its preparation and enter the grams eaten. Manual foods use the nutrient values per serving entered by the user. Missing values remain unknown.

Photo suggestions use the Google AIY Food V1 model and MediaPipe Tasks Vision on the device. The first scan downloads the model (about 21 MB) and runtime. A close photo of one dish works best. The user chooses a suggested name, confirms a database match, enters the weight and saves the meal. Nutrition comes from the selected food record. Photos used by the default analyzer stay in the browser. The model and runtime use Apache 2.0. The license and notices ship under `public/models/`.

Optional server secrets can enable additional food services. `USDA_API_KEY` extends searches with no bundled matches. `OPENAI_API_KEY` adds a separate, explicitly selected cloud photo analyzer. `FOOD_VISION_MODEL` overrides its default model. Keep secrets in the hosting environment or an untracked local `.dev.vars` file.

## Walking and progress

Open **Steps** or the shortcut on **Today**. Start a walk to count estimated steps using motion samples while the browser is visible. Motion permission and sensor availability vary by phone and browser. Pausing, backgrounding the page or losing samples stops counting. Save the session to the journal. Manual entries add steps for an individual walk. UPA does not read system-wide or historical pedometer data.

The **Heatmaps** chart supports 7- and 30-day windows, previous-period comparisons, and drilldown into the entries for a day. Measures include recorded categories, steps, working sets, water volume and logged calories. Missing meal and walking records remain distinct from measured zero.

The home URL opens an interactive sample journal. Try the sample, then open your own journal to record a real day. Direct links such as `/#Today` and `/#Progress` go straight to the user's records. The appearance control switches light and dark palettes. Settings also supports following the device theme. The cover animation respects reduced-motion preferences.

## Verification

```sh
npx tsc --noEmit
npm test
npm run build
```

`npm test` runs the encryption tests: round trip, wrong passphrase, recovery key, tampering and passphrase replacement.

The app uses React, TypeScript, Vinext and plain CSS. The deployment manifest is in `.openai/hosting.json` and the database migration is in `drizzle/`.
