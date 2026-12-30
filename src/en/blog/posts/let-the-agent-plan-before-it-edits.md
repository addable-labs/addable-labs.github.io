---
title: Let the agent plan before it edits
description: "Before a change that touches several files, have the agent write a plan and read it before it edits anything. Three plans and three runs without one for the same change, and how to ask for a plan in Claude Code, Codex and GitHub Copilot."
image: cover.png                 # a 1200 × 630 PNG in the article's media directory
imageAlt: "A page with grey lines and one green line on the left, a green check mark in a circle in the middle, and on the right three empty boxes with dashed edges: the plan is approved, and the files are not edited yet."
date: 2026-12-30
category: ai-journey             # app-development | ai-journey
translationKey: let-the-agent-plan-before-it-edits
draft: true                      # true keeps it out of the public build (see README)
aiGenerated: true                # AI produced this text
humanReviewed: false             # a person has read it
---

Before a change that touches several files, ask the agent (the assistant that reads
your code, runs commands and edits files on its own) for a plan, and read it before
it edits anything. Then you settle what the change leaves open before a single file
has changed.

The program around the language model, such as Claude Code, is called the harness.
Plan mode is a setting of the harness: the agent researches and proposes changes
before it starts the work. We checked the facts in December 2026.

## Three plans for one change

On 30 December 2026 we asked Claude Code (version 2.1.358, model Opus 5.6) for a plan
three times, each in a fresh copy of [our example
repository](https://github.com/addable-labs/agent-examples), a small sign-up app. The
change spans several files and leaves a real choice open: where the rule lives.

```text
Two people can sign up with the same email address. Stop that, and tell the person who tries it.
```

We used `claude -p`, so the plans asked their questions in writing, not in a menu. The
three plans were close: a unique index in a new migration, a message on the form, tests
first, and two or three questions each. We let the first be carried out. The repository's
own tests passed (10, where there had been 8), a second sign-up with the same address was
refused, and a database that already held duplicates no longer opened, as the plan had
warned.

Then we gave the same prompt three times without plan mode. All three passed the tests
too, but two put the check inside the insert and added no index. Four runs that wrote
code cannot show that plans give better code. What we saw was when we heard about the
choices: from the plans before a file had changed, from the other runs afterwards.

| Run | What the agent chose | When we heard about duplicates already in the database | Cost at list price |
| --- | --- | --- | --- |
| Plan 1 | A unique index on the email address, ignoring capitals, in a new migration | In the plan: a question about which rows to keep, and a warning that the app would not start | $0.23, then $0.46 to carry it out |
| Plan 2 | The same | In the plan: the same question and warning | $0.22 |
| Plan 3 | The same | In the plan: the warning, with no question | $0.21 |
| Without a plan, 1 | The same | In the summary, after the edits: the app would not start | $0.28 |
| Without a plan, 2 | The check inside the insert, no index | In the summary, after the edits: why there is no index | $0.34 |
| Without a plan, 3 | The check inside the insert, no index | In the summary, after the edits: why there is no index | $0.31 |

In the first build of this website nobody approved the plan, and the founder's verdict on
the finished site was "a page from the 90s". In the second build the plan needed our
approval, as [How this site was built by
agents](/blog/how-this-site-was-built-by-agents/) describes.

## How to ask for a plan

Ask for one when a change spans several files or you are not sure how to make it, as
[VS Code's guide](https://code.visualstudio.com/docs/agents/run/planning) puts it.

| Agent | Start planning | Then |
| --- | --- | --- |
| [Claude Code](https://code.claude.com/docs/en/permission-modes) | Start with `claude --permission-mode plan`. In a running session, press `Shift+Tab` until the status bar says "plan mode on" (three presses from auto mode), or begin a prompt with `/plan`. If `/plan` opens a sidebar (in fullscreen terminals 110 columns wide or more), the session keeps its mode and the agent can edit while it plans: use the flag. | It shows the plan and asks whether to go ahead. Approve it, or tell it what to change. `Ctrl+G` opens the plan in your editor. |
| [Codex](https://learn.chatgpt.com/docs/developer-commands?surface=cli) | Type `/plan`, with your task after it if you like, or press `Shift+Tab`. | It gathers context and asks clarifying questions before it builds the plan. "Yes, clear context and implement" starts a fresh chat with the plan. |
| GitHub Copilot in VS Code | Choose the Copilot session target and type `/plan`, then the outcome you want, the limits and how you will check it. | Answer its questions, then read the Review Plan card: Implement Plan, Approve Plan Only, Implement with Autopilot or Reject. |

In Claude Code, a shell command that runs during planning can still change your files.
You can also ask in plain words, for example "Plan this change and wait for my
approval before you edit anything", but that guides the agent without limiting it. In
[VS Code](https://code.visualstudio.com/docs/agents/run/planning), such a request
"does not change the session's permissions". If you do not yet know what you want,
[Anthropic](https://code.claude.com/docs/en/best-practices) and
[OpenAI](https://learn.chatgpt.com/guides/best-practices) both suggest asking the
agent to interview you.

## When to skip it

For a small, clear edit, ask for it directly. A plan is an extra step: in our runs it
cost $0.21 to $0.23 before the first edit.
