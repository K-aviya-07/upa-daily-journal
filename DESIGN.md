---
version: alpha
name: UPA daily journal
description: A dated checklist for plans, training, meals, water and walking.
colors:
  ground: "#fdfdfb"
  ink: "#252620"
  muted: "#55594f"
  signal: "#f4cd54"
typography:
  body:
    fontFamily: "Segoe UI, Arial, sans-serif"
    fontSize: 16px
    lineHeight: 1.5
---

# UPA daily journal

## The page for a date

Today opens on the selected day’s checklist. A saved workout, drink, meal or habit check belongs to that date. Heatmaps open those same records. Carry the date through a handoff so a reader reviewing yesterday’s workout can also find yesterday’s supplement checks.

## Colour and type

Use the paper, ink, muted pencil grey and sunflower tokens in [the shared palette](app/palette.css). Yellow identifies a primary action or the selected date or tab. Keep prose and headings in ink. Pair a coloured state with a check, label or count. The heatmap has a separate eight-step scale for zero through seven recorded categories.

Use sentence case and familiar verbs such as **Add task**, **Log water** and **Save workout**. Align measurements and times with tabular figures. Keep units next to their numbers and let long task and exercise names wrap. In dark mode, window and sheet surfaces follow the same hierarchy as light mode.

## Layout and components

Use the indexed-book mark in the masthead and account view. The landing page contains a working example with sample records. Its primary action opens the journal. Inside the app, separate dated rows with fine rules. Use headings for the screen or activity, and reserve compact labels for measurements and controls.

On phones the bottom bar provides Today, Workouts, Meals, Heatmaps and More. Keep the primary action reachable with a thumb. Give a checkbox its whole row or a generous label target. Place secondary tools and filters close to their records. Keep the calendar and charts within the screen as text grows. The top bar includes Sign in or Account.

## Reading progress

The master heatmap counts distinct selected categories per date. Its number and drilldown explain the colour. An empty day stays neutral. Use comparable axes for current and previous periods and allow keyboard or touch selection of an individual date. Respect the device’s reduced-motion preference when animating a transition.

## Locked journal

The journal is encrypted on the device. Opening it asks for the passphrase on the same paper sheet and yellow top rule as the account page. Setup ends with a recovery key screen that cannot be skipped until the reader confirms they saved it. Error text is plain and specific: say what failed and what to do.
