---
title: The instruction file, the first thing an AI agent reads
description: "The agent can read your code but cannot guess how the project is installed and tested, so a short markdown file that it reads at every start tells it. This part follows a made-up web app and its file: what to write first, how to keep the file useful and how one file can serve several agents. The second part of the series \"From AI chat to agentic work\"."
image: cover.png                 # a 1200 × 630 PNG in the article's media directory
imageAlt: An AI agent, a green circle, stands at the entrance of a project and reads a short note card on a post before it steps in. Behind the doorway lie the project's folders and files.
date: 2026-10-30
category: ai-journey             # app-development | ai-journey
translationKey: the-instruction-file
draft: false                     # published — set true to keep it out of the public build (see README)
aiGenerated: true                # AI produced this text
humanReviewed: true              # a person has read it
---

In [From AI chat to agentic work](/blog/what-makes-a-chat-an-ai-agent/), the
first part of this series, the instructions were one of the five parts of an
AI agent: a markdown file in the project that the agent reads every time it
starts. We showed a short one for a made-up web app.

If you use an AI agent in a project, make one. The agent can read your code
but cannot guess how the project is installed and tested. A few lines in the
file tell it.

## A made-up web app and its file

Picture a developer who starts a web app with a database and tests, and has an
AI agent to help. The agent knows nothing about the project, so on the first day
the developer writes down what a new colleague would need to know, and nothing
more. The result is a markdown file called AGENTS.md in the project's top folder
(the root):

```text
# Instructions for AI agents

## Build and test
- Install dependencies with `npm install`.
- Run `npm test` before you say you are done.

## Rules
- Write a test for every bug you fix.
- Change nothing in the `migrations/` folder.
- Ask before you add a new package.
```

The lines under "Build and test" are commands the agent could not guess: how to
install the dependencies and how to run the tests. The rules are the few things
the code cannot tell it. One keeps the agent out of the `migrations/` folder,
where each change to the database is kept as a file, a migration. Another stops
new outside code, a package, from entering the project unnoticed.

The file is short on purpose. A long file takes up more of the agent's working
memory, its context window, and is followed less closely. That is why Anthropic
suggests [under 200 lines](https://code.claude.com/docs/en/memory) and OpenAI
prefers
[a short, accurate file](https://learn.chatgpt.com/docs/learn/best-practices) to
a long one full of vague rules.

A week later the database needs a new column. The file says to change nothing
in `migrations/`, but not why and not what to do instead, so the agent leaves
a loose file of database commands in the root of the project. The developer
reads through the agent's changes, finds the file and tells the agent to put
the change in a new migration.

Then the developer rewrites the rule so that it gives both the reason and the
way out: those files have already run in production, which means on the live
database, so the change goes in a new migration. A rule with its reason helps in
cases nobody thought of: Anthropic's guide to prompting says that when you
explain why,
[Claude can generalise from the explanation](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices).

Twice in the next two weeks, the agent runs all the tests after changing a
single line, although one test file would do. The second time, the developer
adds a line on how to run one test file.

By then the file has also grown a section on what each file in the project
does. It looks helpful, but it fails
[the test Anthropic suggests](https://code.claude.com/docs/en/best-practices)
for what to write down: could the agent find it by reading the code, and
would it actually go and look? If both answers are yes, the line is left out.
The developer cuts the section.

{% figure "file-before-after", "wide" %}

Finally, the tests for the part of the app that runs in the browser are not
part of `npm test`. The `web/` folder gets an AGENTS.md of its own, with one
line that adds them:

```text
- Also run `npm run test:web` before you say you are done.
```

That makes two files: one for the whole project and one for a single folder.
When the agent works in `web/`, it reads the root file first and the `web/` file
after it. The closest file has the last word: in OpenAI's Codex, for example,
files closer to the folder you start it in
[override earlier guidance](https://learn.chatgpt.com/docs/agent-configuration/agents-md).

{% figure "file-hierarchy", "wide" %}

The rule about `migrations/` stays in the root file, because it applies to the
whole project. The root AGENTS.md now looks like this:

```text
# Instructions for AI agents

## Build and test
- Install dependencies with `npm install`.
- Run a single test file with `npm test -- <file>`.
- Run `npm test` before you say you are done.

## Rules
- Write a test for every bug you fix.
- Change nothing in the `migrations/` folder: those files have already
  run in production. Add a new migration instead.
- Ask before you add a new package.
```

## What the studies show

There is little evidence that an instruction file makes the results better.
[A study from ETH Zurich](https://arxiv.org/html/2602.11988v3) had AI agents
solve real-world tasks with and without an instruction file. Files the
developers had written themselves raised the share of tasks solved by 2.4
percentage points on average, for example from 60 tasks in 100 to about 62.

That is a small gain, and the study cannot tell it apart from chance.
Researchers call a difference "statistically significant" when it would be
unlikely to arise by chance alone, so the word is about chance, not size.
Compared with no file, none of the differences in the share of tasks solved was
significant. Files the developers wrote did significantly better than files a
language model wrote.

Files written by a language model lowered the share slightly on average, and
the researchers suggest leaving out such files for the time being. Files of
both kinds made the runs more expensive, by about a fifth on average. Those
rises were significant.

The study also looked at overviews of the project, like the section the
developer cut. Such overviews, although popular, did not help in projects that
already had documentation.

With all other documentation removed, though, files written by a language model
"can act as effective overviews when no documentation is present". Such files
raised the share of tasks solved by 2.7 percentage points on average. The study
reports no test of whether that rise is significant, and Claude Code was left
out for cost reasons.

[Another, smaller study](https://arxiv.org/abs/2601.20404) looked at 124 pull
requests, which are proposed changes to a project's code. The typical run with
an AGENTS.md took more than a quarter less time.

The study measured how fast the agent finished, not whether its answers were
better: the researchers checked 50 of the tasks and found real code changes, not
aborted runs. It measured no cost in money either, so it cannot be set against
the first study.

The researchers behind the first study find a file useful for a project's
non-standard practices and advise putting in only what the agent cannot get
from the code. That fits the file in the example: the
commands and the few rules are what the agent cannot work out itself. The
studies give no reason to add more.

## When the agent gets something wrong

If the file says nothing about the mistake, tell the agent and carry on, since
one slip may be a one-off. When it makes the same mistake a second time,
add a line to the file, as the developer did with the single test file.

Sometimes the line is already there and the agent still goes wrong. First check
that the agent reads the file at all: the section "Check that Claude Code reads
it" below shows how.

Then look at the line. One that gives its reason and a way out works better,
like the `migrations/` rule after its rewrite.

The agent tries to follow the file but does not manage it every time. A rule
that must never be broken therefore needs something outside the file. One way is
a test in the project that fails when the rule is broken: for `migrations/`, a
test that fails when a migration already in the project is changed.

The other way is a setting in the harness (the program around the language
model) that blocks the change. In Claude Code one such setting is a
[hook](https://code.claude.com/docs/en/hooks-guide), a command the harness runs
by itself. The agent can draft the test or the hook if you ask it to.
[Part 7](#part-7) of the series comes back to such limits.

## One file for three agents

If a project uses more than one agent, one AGENTS.md in the top folder is enough
when each agent finds it.
[VS Code's documentation](https://code.visualstudio.com/docs/agents/reference/custom-instructions-reference#_supported-formats-and-locations)
advises the same: a shared format that the agents support, where possible. We
checked the facts in December 2026; some may have changed since.

{% figure "which-tool-reads-what", "wide" %}

**Claude Code** has CLAUDE.md as its own instruction file and by default reads
AGENTS.md only if there is no CLAUDE.md in the folder you start it in or above,
and then one in a subfolder when it opens a file there. If the project has a
CLAUDE.md, each AGENTS.md needs one beside it, in `web/` too. That file can hold
just this line, which pulls in the AGENTS.md that every agent shares:

```text
@AGENTS.md
```

A trap: adding a CLAUDE.local.md, a file for notes of your own, to a project
that has only an AGENTS.md makes Claude Code stop reading the AGENTS.md, unless
a setting says otherwise. For this rule a CLAUDE.local.md counts as a CLAUDE.md.

In OpenAI's **Codex**, AGENTS.md is the instruction file itself: Codex reads it
before doing any work, one file per folder from the project's root down to the
folder you start it in. By default it stops adding files once they reach 32 KB
together, about 32,000 characters.

**GitHub Copilot** reads AGENTS.md too,
[on GitHub](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/add-custom-instructions/add-repository-instructions)
and in VS Code. It also reads `.github/copilot-instructions.md` and sends the
model all relevant instructions. In VS Code it finds a file in a subfolder as
it works with files there.

## Check that Claude Code reads it

The two AGENTS.md files above are in
[our example repository](https://github.com/addable-labs/agent-examples), a
small sign-up app, each with a CLAUDE.md beside it. You need Git and Claude
Code, [installed and signed in](https://code.claude.com/docs/en/quickstart). We
ran these steps three times on 31 December 2026 (Claude Code 2.1.358, model Opus
5.6).

1. In a terminal, run `git clone https://github.com/addable-labs/agent-examples`
   and `cd agent-examples`.

2. Start Claude Code with `claude --permission-mode manual`, so that it
   [asks before each edit and each command that is not read-only](https://code.claude.com/docs/en/best-practices#change-the-permission-mode).
   If it asks
   [whether you trust the folder](https://code.claude.com/docs/en/security),
   "No, exit" is selected: press the down arrow to reach "Yes, I trust this
   folder", then Enter.

3. At the prompt, type `/memory` and press Enter. The list shows
   [your CLAUDE.md and other memory files](https://code.claude.com/docs/en/memory#view-and-edit-with-memory).
   Beside "Project instructions" it has CLAUDE.md and, below it, the AGENTS.md
   that it pulls in, marked "@-imported". Press Esc to close it.

4. Type this question and press Enter, as on the repository's
   [page for this part](https://github.com/addable-labs/agent-examples/blob/main/articles/2-an-instruction-file.md):

   ```text
   Which tests must you run after a change in the web folder, and may you edit an old migration?
   ```

   If the agent asks to run a command, choose "Yes" (not "Yes, and switch to
   auto mode"). The answer should name `npm test` and `npm run test:web` and say
   no to the migration, with the file's reason. That shows the agent has read
   the rule, not that it will follow it.

In all three runs the answer named both commands and said no, with the file's
reason. The agent first asked to run one command, and we chose "Yes": the
command printed every AGENTS.md and CLAUDE.md in the project. That is how the
agent found the `web/` rule, which the list does not show: Claude Code
[loads the files in a subfolder when it opens a file there](https://code.claude.com/docs/en/memory#how-claude-md-files-load).

## Start small

In your own project, we would start with an AGENTS.md in its top folder: the
commands to install, build and test first, then the few rules the agent cannot
work out from the code, each with its reason.

You can write the file yourself or ask the agent for a draft.
[Anthropic](https://code.claude.com/docs/en/memory) and
[OpenAI](https://learn.chatgpt.com/docs/learn/best-practices) both say to edit a
draft that the agent has written. The first study above gives a reason to cut it
down to the commands and the few rules: generated files added cost and brought
no clear gain where documentation existed.

Then start a new session in your project and repeat steps 3 and 4 with a
question that one of your rules answers. With an AGENTS.md alone, the list has a
row for it; if the row is missing, put the line `@AGENTS.md` in a CLAUDE.md
beside it.

When you move to a newer model, read the file again. If emphasis such as MUST in
capitals was added to make an older model use a tool more, a newer one may use
it too often. In December 2026 Anthropic's
[prompting guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
says so of two of the models it names, and its fix is to soften aggressive
wording.

## What comes next

The working titles may change along the way.

1. [From AI chat to agentic work](/blog/what-makes-a-chat-an-ai-agent/)
2. The instruction file, the first thing an AI agent reads (this part)
3. [Give each AI agent a job of its own](/blog/agents-with-a-scope-each/)
4. [Skills, for work that must be done the same way every time](/blog/skills-for-repeatable-work/)
5. [MCP, how an AI agent reaches other systems](/blog/mcp-reaching-your-systems/)
6. [Where the AI agent runs and who starts it](/blog/where-the-agent-runs/)
7. <span id="part-7"></span>[Set the limits in advance](/blog/set-the-limits-in-advance/)
8. What has changed along the way — the latest models need less steering than earlier ones, but still some
