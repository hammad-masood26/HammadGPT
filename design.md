# Design: Hammad GPT

## System
Lumen, day and night: a left-aligned typographic cover for the public site and a reading room for the signed-in conversation. The action on the cover is sign-up; the action in the workspace is sending a message.

## Materials
- `frontend/src/tokens.css` owns all colors, faces, spaces and motion durations.
- `--color-paper` is warm stone by day and charcoal by night. The rounded landing navbar and account panels share `--color-panel`: muted oat in light mode and warm charcoal in dark mode.
- Use Instrument Serif roman for headings and Geist for body, labels and controls. Both are locally hosted. Keep proper brand capitalization. Use normal sentence case in the workspace.
- Dark ink by day, pale ink by night, readable muted labels. Use spacing rather than horizontal dividers between sections. The shared header switch overrides the device theme and remembers the choice across pages and visits.
- Use the shared `Brand` component and action classes `.button` / `.button.secondary`. Primary actions are bronze by day and brass by night. Secondary actions use an outline. Public content shares a centered capped container. No fabricated quotes or metrics.

## Interaction
- Aim for 44px hit areas, visible labels, native form semantics, and an instant brass keyboard-focus outline.
- Text and data should reflow independently of the navigation. Long code samples may scroll within the transcript. Respect reduced motion.
