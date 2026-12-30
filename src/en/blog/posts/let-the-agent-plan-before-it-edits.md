---
title: Let the agent plan before it edits
description: "Before a change that touches several files, ask the agent for a plan and read it before you let it start. One plan step by step in Claude Code, what six more runs of the same change showed, and how to ask in Codex and GitHub Copilot."
image: cover.png                 # a 1200 × 630 PNG in the article's media directory
imageAlt: "A checklist on a clipboard. The two steps at the top are ticked. Below them a green line with a check mark in a ring crosses the board: your yes. The three steps under the line have empty boxes, because the files are not edited yet."
date: 2026-12-30
category: ai-journey             # app-development | ai-journey
translationKey: let-the-agent-plan-before-it-edits
draft: false                     # published — set true to keep it out of the public build (see README)
aiGenerated: true                # AI produced this text
humanReviewed: true              # a person has read it
---

Before a change that touches several files, ask the agent (it reads your code, runs
commands and edits files on its own) for a plan, and read it before you let it start.
Ask for one too when you are not sure how to make the change. The plan can show you the
choices and what could go wrong, while you can still decide.

The program around the language model is called the harness. Plan mode is a setting of
the harness: the agent [researches and proposes
changes](https://code.claude.com/docs/en/permission-modes) before it starts the work. We
tried the steps for Claude Code. Those for Codex and GitHub Copilot come from their
documentation and Codex's source code, which we read in December 2026.

{% figure "plan-first", "wide" %}

## One plan in Claude Code, step by step

On 30 December 2026 we used Claude Code (version 2.1.358, model Opus 5.6) on [our example
repository](https://github.com/addable-labs/agent-examples), a small sign-up app. The
same prompt can give you other questions and another plan.

1. In a terminal, copy the app's code and start Claude Code in plan mode. You need Git
   and Node 22.18 or later.

   ```text
   git clone https://github.com/addable-labs/agent-examples
   cd agent-examples
   claude --permission-mode plan
   ```

   If it asks "Trust this folder?", choose "Yes, I trust this folder". The line at the
   bottom then says "plan mode on".

2. Paste the prompt and press Enter:

   ```text
   Two people can sign up with the same email address. Stop that,
   and tell the person who tries it.
   ```

3. Answer its questions: choose with the arrow keys and Enter, then "Submit answers". We
   got two. This is the first, with the choices shortened:

   ```text
   Your users table may already hold several accounts with the same
   email address. A unique index on the email column can't be created
   while it does, and the app won't start if that migration fails.
   What should happen to existing duplicates?

   1. There are none (Recommended)
   2. Keep them all
   3. Keep the oldest
   ```

   A unique index makes the database refuse a second row with the same address. A
   migration is a file with a change to the database. Our copy had no users, so we chose
   the first. In an app with users, look in the database before you answer: the third
   "permanently deletes the newer accounts".

4. Read the plan. From ours:

   ```text
   Changes
   1. New migration migrations/003_unique_user_email.sql [...]
      The database enforces the rule, so two sign-ups at the same
      moment cannot both succeed.
   2. src/users.js, addUser: wrap the insert in try/catch. [...]
   3. CHANGELOG.md: add a line under 1.4.0 [...]

   Before deploying
   This must print nothing on the production database. Otherwise the
   migration fails and the app does not start (no data is lost): [...]

   Worth knowing
   - The message lets anyone find out whether an address is signed
     up. [...]
   ```

   Look for the choices it names, what could go wrong and what it leaves out.

5. Answer "Would you like to proceed?":

   ```text
   1. Yes, and use auto mode
   2. Yes, manually approve edits
   3. Tell Claude what to change
   ```

   The first is already selected and lets the agent edit without asking you. We chose the
   second. It then asked twice, before it added the tests and before it changed the code,
   and we chose Yes. With the third, you say what to change and it keeps planning. Do not
   press `Shift+Tab` here: that approves the plan.

The app then refused a second sign-up with the same address. All tests passed: the
repository's eight and two that the agent had added.

In a project of your own, start Claude Code with the same command in the project's
folder. In a session that is already open, press `Shift+Tab` until the bottom line says
"plan mode on". If it never does, start again with the command.

No file in the project had changed when we got the plan, but a shell command that runs
during planning can change your files. A second model reviews those commands by default.
To be asked instead, type `/config` in Claude Code and turn off ["Use auto mode during
plan"](https://code.claude.com/docs/en/settings-reference#useautomodeduringplan).

## Three plans and three runs without one

Earlier that day we had given the same prompt six times, each in a fresh copy of the app.
The change leaves a real choice open: whether the database or the app's code enforces the
rule. Plans 1 to 3 in the table were alike, and we had the agent carry out plan 1.

| Run | What the agent chose | When we heard about duplicates already in the database | Cost at published API prices |
| --- | --- | --- | --- |
| The plan above | The database: a unique index that ignores capitals | Before the plan, in a question, and in the plan: the app would not start | $0.40 in all |
| Plan 1 | The same | In the plan: a question about which rows to keep, and a warning that the app would not start | $0.46 in all: $0.23 for the plan and $0.23 to carry it out |
| Plan 2 | The same | In the plan: the same question and warning | $0.22 for the plan |
| Plan 3 | The same | In the plan: the warning, with no question | $0.21 for the plan |
| Without a plan, 1 | The same | In the summary, after the edits: the app would not start | $0.28 |
| Without a plan, 2 | The app's code: a check when the user is saved, no index | In a line before the first edit, and in the summary: old duplicates stay, and an index would stop the app from starting while they are there | $0.34 |
| Without a plan, 3 | The same as 2 | In the summary, after the edits: the same as 2 | $0.31 |

These runs cannot show that plans give better code. What they do show is when we could
still decide: with a plan the agent stopped before any file had changed, while the other
runs made the choice and the change in one go.

## How to ask in Codex and GitHub Copilot

| Agent | Start planning | Then |
| --- | --- | --- |
| [Codex](https://learn.chatgpt.com/docs/developer-commands?surface=cli) | Type `/plan`, with your task after it if you like. The bottom line of the screen says "Plan mode". | Answer its questions. Under "Implement this plan?", choose "Yes, implement this plan", or "No, stay in Plan mode" and say what to change. |
| [GitHub Copilot in VS Code](https://code.visualstudio.com/docs/agents/run/planning) | In the Chat view, open Session Target and choose Copilot. Type `/plan`, then the outcome you want, the limits and how you will check it. | Answer its questions. On the Review Plan card, open the full plan and read it. Then choose Implement Plan or Reject, or write what to change and select Submit Feedback. |

You can also ask in plain words, for example "Plan this change and wait for my approval
before you edit anything", but that guides the agent without limiting it: in Copilot in
VS Code, such a request "does not change the session's permissions".

## When to skip a plan

For a small, clear edit, ask for the edit directly. A plan is an extra step: in our runs,
planning and making the change cost $0.40 and $0.46, and the three runs without a plan
$0.28 to $0.34.
