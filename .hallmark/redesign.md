# Hammad GPT redesign

The public cover, both account forms, and the protected chat share the Lumen night system in `design.md`. Auth and chat use the existing server endpoints and account storage. No new runtime dependencies.

## Material and copy
- `frontend/public/assistant-print.webp` is a 595 × 703 transparent brass halftone print made from the existing `robo.png`. The original is retained. The framed portrait is the only hero image; a higher-resolution original with the robot separated from its speech bubble would be the most useful future asset.
- Landing heading: “Welcome to Hammad GPT” → “Ask me anything.”
- Landing description: “Experience the future of AI-powered conversations. Hammad GPT delivers intelligent, seamless assistance with cutting-edge design and a human touch.” → “Start a conversation with Hammad GPT and return to it anytime.”
- “Get Started” → “Start a conversation”. “Sign In” → “Sign in” in the masthead. The original four feature claims remain in sentence case, as supplied: smart responses, real-time sync, always available, secure & private. No new evidence of availability, privacy, or sync is asserted by this review.
- Chat replaces the greeting emoji, icon-only copy/send controls and typing animation with named controls and a writing status. Forms retain their fields and add persistent labels. The transcript identifies speakers and keeps timestamps and Markdown.

## Verification
- Frontend production build and strict TypeScript check passed.
- Hallmark: before 97 Floor failures and 11 Reflex findings; after 0 of either. Public links 3/3, field signatures 3/3, handler signatures 17/17. Public comparisons: `compare.html`; protected-chat fixture captures: `shots/`.
- Browser checks ran against the production frontend with a local API fixture, including auth success and error, protected access, reload, send, stop, copy, history selection and deletion, per-conversation drafts, recovery from a failed send, sign-out, and mobile keyboard navigation. Checked widths 320–1920px. The suite did not call a live Gemini or MongoDB service.
- Hero review: shipped after recapture. Finish review: removed duplicate account-page lettering, corrected portrait/caption alignment, kept drafts with saved conversations, and moved failed sends out of the transcript with text restored for retry.
- Stop halts client-side playback, as before; the server may complete and save a pending reply.
