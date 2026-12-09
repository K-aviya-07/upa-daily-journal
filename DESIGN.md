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
  display:
    fontFamily: "Georgia, Times New Roman, serif"
    fontWeight: 400
  body:
    fontFamily: "Segoe UI, Arial, sans-serif"
    fontSize: 16px
    lineHeight: 1.5
---

# UPA daily journal

## The page for a date

The root URL opens Today. Its date strip selects the day for the inline task field, checklist and daily log. A saved workout, drink, meal or habit check belongs to that date. Heatmaps open those same records. Carry the date through a handoff so a reader reviewing yesterday’s workout can also find yesterday’s supplement checks.

## Colour and type

Use the paper, ink, muted pencil grey and sunflower tokens in [the shared palette](app/palette.css). Yellow identifies a primary action or the selected date or tab. Keep prose and headings in ink. Pair a coloured state with a check, label or count. The heatmap has a separate eight-step scale for zero through seven recorded categories.

Set the date and journal section headings in Georgia, with system sans-serif for controls and records. Use sentence case and familiar verbs such as **Add task**, **Log water** and **Save workout**. Align measurements and times with tabular figures. Keep units next to their numbers and let long task and exercise names wrap. In dark mode, window and sheet surfaces follow the same hierarchy as light mode.

## Layout and components

The journal uses a single column up to 30rem wide on every screen. On a wide display, centre the column and use its margins as reading space. Keep the order of the date strip, checklist and daily log consistent at all widths. Place workouts, meals, water and steps in the daily log under their recorded date.

The top **Menu** contains the additional sections, account and optional **About this journal** walkthrough. Four bottom tabs open Today, Workouts, Meals and Heatmaps. Keep these controls and the selected date accessible with one hand. A checkbox label is part of its tap target. Open editors beside the record they change, preserve keyboard focus when returning, and reserve enough bottom space for the last row above the tabs.

Use the indexed-book mark in the app header, account view and home-screen icon. The optional walkthrough uses sample records and leads back to Today. A home-screen launch follows the same account and storage rules as a browser launch.

## Reading progress

The master heatmap counts distinct selected categories per date. Its number and drilldown explain the colour. An empty day stays neutral. Use comparable axes for current and previous periods and allow keyboard or touch selection of an individual date. Respect the device’s reduced-motion preference when animating a transition.
