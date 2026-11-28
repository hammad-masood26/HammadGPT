# Design: Hammad GPT

## System
The three images in `reference/` guide the layouts:
- **Landing:** a left-aligned invitation and signup action share a cool blue canvas with a floating glass sculpture. The artwork moves above the invitation on narrow portrait screens.
- **Login and signup:** a rounded card pairs the mascot illustration with a labeled form. On small screens the illustration becomes a short header above the fields.
- **Chat:** a lavender orb, personal greeting, composer, and three editable prompt starters introduce a new conversation. Once a conversation starts, the composer sits below the transcript. History uses a desktop sidebar and a mobile drawer.

## Materials
- `frontend/src/tokens.css` defines shared colors, spacing, and typography. Use locally hosted Geist for headings, labels, controls, and body text.
- Light mode pairs sky blue, white panels, and dark ink. Dark mode uses slate, charcoal panels, and pale ink. Violet marks the brand initial, chat greeting, send control, and keyboard focus.
- Use the shared `Brand` wordmark. Primary account actions are solid and high contrast; secondary actions are outlined. The shared header switch overrides the device theme and remembers the choice across pages and visits.

## Interaction
- Aim for 44px hit areas, visible labels, native form semantics, and a visible keyboard-focus outline. Choosing a prompt starter fills and focuses the composer so the user can edit it before sending.
- Text and data should reflow independently of the navigation. Long code samples may scroll within the transcript. Respect reduced motion.

The [PRD](prd.md) documents checkpoint `2d84102`, whose Lumen palette used stone, charcoal, bronze, and brass.
