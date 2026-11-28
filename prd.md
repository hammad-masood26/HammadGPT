# Hammad GPT — Product Requirements Document

**Scope:** The website at commit `2d84102`. This document describes the current release.

## Product goal and users

Hammad GPT lets a person ask a question, work through follow-ups with an AI assistant, and return to the conversation later without restating the context. The core journey is complete when a user can sign up, receive a useful reply, leave, and reopen the same thread.

| User | Need |
| --- | --- |
| First-time visitor | Understand what the site offers and find the way to start a conversation. |
| Signed-in user | Ask a question, read or copy the answer, and follow up within the same thread. |
| Returning user | Find an earlier discussion, resume it, or start fresh without losing saved work. |

## Pages and entry points

| Route | Access | Required experience |
| --- | --- | --- |
| `/` | Public | Lead with “Ask anything.” **Start a conversation** opens signup; **Login** opens login. |
| `/signup` | Public | Collect full name, email, and password. Successful registration signs the user in and opens chat. |
| `/login` | Public | Accept email and password. Open chat on success; show an inline error on failure. |
| `/chat` | Signed in | Show the transcript, message composer, conversation history, and sign-out action. A signed-out visit redirects to `/`. |

## Core requirements and acceptance criteria

| Requirement | How to verify it |
| --- | --- |
| **Account access.** Both forms have labeled fields and a password visibility control. A duplicate email must not create a second account. | Register, reload the page, then sign out and sign back in. The session survives reload; after sign-out, `/chat` returns to the landing page. Try a duplicate signup and an incorrect password: both leave the form available with an error. |
| **Conversation context.** Each successful exchange saves the question and reply. Follow-ups use the selected thread’s history. | Send “Call the project Cedar,” then “What did I call it?” in the same thread. Verify that the model request includes the earlier exchange. Start a new chat and verify its first request has no prior thread history. |
| **Reading and reply controls.** Users can send nonblank text with Enter or Send, read Markdown, copy the reply’s source text, and stop reply playback. | An empty composer cannot send. Copy a formatted reply and check that the clipboard retains its Markdown. Stop during playback: the visible text stops advancing. The server may still finish and save the full reply. |
| **Saved history.** List threads by most recent update, with a title derived from the first message. Users can open, continue, and delete their own threads. | Create two threads, reopen the older one, and send a follow-up. It moves to the top. Reload to restore the selected thread. Delete it: it disappears from history and the workspace returns to a new chat. |
| **Drafts and recovery.** Switching between saved threads preserves their unsent text while the workspace remains open. A late response must not overwrite another thread. | Type a draft in A, visit B, then return to A. Simulate a failed send: the error is visible and the message is available to retry. Switch threads before a delayed reply arrives and confirm the newly selected transcript stays intact. |
| **Account isolation.** The server scopes history and conversation operations to the authenticated owner. | Sign in as a second account. The first account’s thread is absent from history; attempts to read, continue, or delete it by ID return `404`. Chat requests without a valid token return `401`. |

## Interface and accessibility

- Use the shared Hammad GPT wordmark and rounded navbar on all four routes. Show the saved account name in chat and its initial beside **You**. Older accounts without a name get a neutral greeting and an email initial.
- On desktop, history occupies a full-height sidebar. Closing it gives the navbar and conversation more room. On smaller screens, history opens as a modal drawer that can be dismissed with Escape. **New chat** stays at the bottom of history.
- Follow the device theme until the user chooses light or dark; persist that choice across routes and reloads. [The design specification](design.md) defines the stone, charcoal, bronze, and brass palette.
- Keep Send, Stop, and Copy icon-only with accessible names. Keyboard focus must remain visible. Respect reduced motion by displaying the completed reply without animated playback.

## Data, dependencies, and limits

MongoDB stores accounts with hashed passwords and conversations with an owner, title, and timestamped messages. The browser stores the session token, account details, last selected thread ID, and theme preference. Unsent drafts stay in memory. The server sends the current prompt and that thread’s prior messages to Google Gemini to generate a reply.

This release supports individual text conversations. Guest chat, shared threads, attachments, and account recovery are outside its scope. Reply playback is client-side; it is not server-side token streaming.

## Evaluating success

The primary release check is the full signup → first reply → return to a saved thread journey on both desktop and mobile. If usage measurement is added, track the share of new accounts that receive a first reply and the share of returning chat users who continue a saved thread. These are proposed measures, not reported results or targets.

**Source references:** [Page routing](frontend/src/App.tsx), [chat workspace](frontend/src/pages/Chat.tsx), [history sidebar](frontend/src/pages/Sidebar.tsx), [account handling](backend/src/controllers/auth.controller.js), and [conversation handling](backend/src/controllers/chat.js).
