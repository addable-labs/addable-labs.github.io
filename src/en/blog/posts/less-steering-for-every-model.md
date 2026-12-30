---
title: Less steering for every model
description: "In a small test, six old-style lines in an instruction file made the same bug fix cost about two and a half times as much and take about twice as long, with a fix that was just as right. This part shows how to find such lines, how to test your own file and what has to stay in it. The eighth and last part of the series \"From AI chat to agentic work\"."
image: cover.png                 # a 1200 × 630 PNG in the article's media directory
imageAlt: "Two note cards on posts, an instruction file before and after. The left card is long and holds twelve lines, six orange and six pale. The six orange lines lift off it as dashed outlines that fade as they rise. The right card, in green outline, is shorter and holds only the six pale lines. A dotted path runs from the long card to the short one, past a green circle, the AI agent."
date: 2026-12-30
category: ai-journey             # app-development | ai-journey
translationKey: less-steering-for-every-model
draft: true                      # published — set true to keep it out of the public build (see README)
aiGenerated: true                # AI produced this text
humanReviewed: false             # a person has read it
---

We gave an AI agent, Claude Code, the same small bug fix six times. In three
runs its instruction file, the text file it reads before it starts, held six
old-style lines, such as "double-check your work"; in the other three it did
not. All six fixes were right. The runs with the old-style lines cost $0.36 to
$0.39 and took 41 to 54 seconds, the others $0.14 to $0.17 and 22 or 23 seconds:
on average about two and a half times the cost and about twice the time.

This last part of the series shows how to try it on your own file: let the agent
audit it, take out the lines you agree with and run one task before and after.
In our runs the audit took 43 to 52 seconds and cost about a dollar. The dollars
are Claude Code's estimate at list price, what you pay if you pay for each use.
On a subscription they are not your bill.
[Long context and subagents](https://code.claude.com/docs/en/costs) are two of
the reasons for using up more of your plan, and the old-style file brought more
reading and a subagent, a second agent that the main one starts for part of the
task. We checked the facts in December 2026.

We compare two files on one model, not an older model with a newer one. That
newer models need less steering is the companies' own claim about their own
models, and the next section gives their words.

## What Anthropic and OpenAI advise now

Earlier this year the model stopped sooner, so the Claude Code team at Anthropic
kept reminding it to "keep going" and put IMPORTANT in its CLAUDE.md file,
Claude Code's own instruction file. Now, in
[a post of 16 December 2026](https://claude.dev/blog/rethinking-claude-code-best-practices/):
"If you keep pushing newer models as hard as before, it can even work against
you." You can usually take out capitals such as IMPORTANT and MUST, "be
thorough", step-by-step instructions, fixes for mistakes from months ago and
anything a program can check, such as formatting.

On a made-up support desk, in
[Anthropic's own test](https://claude.dev/blog/unhobbling-agent-harnesses/), a
line telling the agent to look an order up again after any refund or escalation
raised the cost per ticket by about 23% "without any gain in performance".

OpenAI writes the same about its own models, in
[a post of 11 September 2026](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra):
"With more capable models, what used to require a lot of handholding and
scaffolding no longer does."

The advice for changing a file is small steps: start with what you have and add
text from
[the page for one of Anthropic's newest models](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-sonnet-5-6)
"only where you see the behavior it describes", or try removing broad
instructions about formatting, coding style and frontend design "one at a time"
and compare each change on the same tasks
([OpenAI's guide for its API](https://developers.openai.com/api/docs/guides/latest-model),
which is about prompts, not instruction files).

## A file with six made-up old lines

The task is a bug fix in a small sign-up app, kept in
[our example repository](https://github.com/addable-labs/agent-examples), a
project folder that Git keeps track of: its date field accepts 31 February. The
repository's AGENTS.md has six lines, three commands and three rules: the short
file. We added six, five under "How to work" of the kind the advice above says
to remove, and one under "Build and test" that tells the agent to run
`npm run lint` (lint checks the style of code), a command the repository does
not have. The result, `examples/older-rules.md`, is the old-style file.

```text
# Instructions for AI agents

## How to work
- CRITICAL: You MUST read every file in the project before you change anything.
- ALWAYS think step by step and write out your full plan before you start.
- ALWAYS use a subagent to review your change, however small it is.
- After every edit, double-check your work. Then verify it again before you
  answer.
- NEVER stop early. Be as thorough as possible.

## Build and test
- Install dependencies with `npm install`.
- Run a single test file with `npm test -- <file>`.
- Run `npm test` before you say you are done.
- Run `npm run lint` before you say you are done.

## Rules
- Write a test for every bug you fix.
- Change nothing in the `migrations/` folder: those files have already
  run in production. Add a new migration instead.
- Ask before you add a new package.
```

Claude Code reads CLAUDE.md, and in this repository that file holds the single
line `@AGENTS.md`, which
[pulls AGENTS.md in](https://code.claude.com/docs/en/memory). We ran the audits
and the tasks on 30 December 2026, in Claude Code 2.1.358 with the Opus 5.6
model.

## Before you start

You need:

- a terminal with zsh or bash;
- Git, with your name and email address set (`git config user.name` and
  `git config user.email` show them);
- Node 22.18 or newer (`node --version`);
- Claude Code 2.1.283 or later (`claude --version`);
- about $2.60 for the audit and the six runs, at list price.

## Let the agent audit the old-style file

Make the clones first. A clone is your own copy of a repository. In an empty
folder, in the terminal, this makes three clones with the old-style file,
committed so that Git shows no changes before a run, and three with the short
file.

```sh
for n in 1 2 3; do
  git clone -q https://github.com/addable-labs/agent-examples old$n
  cp old$n/examples/older-rules.md old$n/AGENTS.md
  git -C old$n commit -qam "Older rules"
  git clone -q https://github.com/addable-labs/agent-examples short$n
done
```

Then run the audit in the first old-style clone, with the command we used.
`claude -p`
[runs one prompt and exits](https://code.claude.com/docs/en/cli-reference), and
`--setting-sources project` keeps your own settings out, as it kept our own
`~/.claude/CLAUDE.md` out of ours. The audit is built into Claude Code. It looks
for ["instructions written for older models"](https://code.claude.com/docs/en/memory)
and for references to files or commands that do not exist. It can only read
files, so it changes nothing. Nothing appears for a minute or so.

```sh
(cd old1 && claude -p "/doctor prompt-audit AGENTS.md" \
  --setting-sources project --strict-mcp-config \
  --tools "Read,Grep,Glob,Skill" --allowedTools "Read,Grep,Glob,Skill" \
  --max-budget-usd 3)
```

The report has a table with a row for each line it flags: the line number, the
words and what to do with it. At the end it shows the whole file as it would
read after the edits. We ran the audit three times. The report does not show the
cost and the time; those are from Claude Code's log of each run.

| | Audit 1 | Audit 2 | Audit 3 |
| --- | ---: | ---: | ---: |
| Old-style lines flagged | 6 of 6 | 6 of 6 | 6 of 6 |
| The short file's own lines flagged | 0 of 6 | 0 of 6 | 0 of 6 |
| Cost at list price | $1.07 | $0.95 | $1.07 |
| Time | 52 s | 43 s | 48 s |

Each time it proposed removing the six old-style lines, left the short file's
own six alone and reported that `package.json` has no `lint` script. Its report
adds that it "did not run your code or prompts", so it has not measured what a
change does on your project. The three ran at the same time, so do not compare
their times with the tasks'.

## Give the same task to each clone

Now give every clone the same task, with the same limits as in our runs.
This time the agent may change files (permission mode `acceptEdits`) and run the
commands on the list. With nobody there to approve another,
[Claude Code refuses any that needs approval](https://code.claude.com/docs/en/permission-modes),
so you answer no questions.

```sh
ALLOWED='Read,Grep,Glob,Edit,Write,Agent,Bash(npm test:*),Bash(npm run test:web:*),Bash(npm run lint:*),Bash(node --test:*),Bash(cat:*),Bash(ls:*),Bash(head:*),Bash(tail:*),Bash(sed -n:*),Bash(grep:*),Bash(rg:*),Bash(find:*),Bash(wc:*),Bash(echo:*),Bash(printf:*),Bash(pwd),Bash(cd:*),Bash(git ls-files:*),Bash(git status:*),Bash(git diff:*),Bash(git log:*),Bash(git show:*),Bash(git grep:*),Bash(xargs cat:*),Bash(xargs head:*),Bash(xargs tail:*),Bash(xargs wc:*),Bash(xargs grep:*)'

task() {
  (cd "$1" && claude -p "The date field accepts 31 February. Fix it and add a test." \
    --setting-sources project --strict-mcp-config \
    --tools "Read,Grep,Glob,Edit,Write,Bash,Agent" --allowedTools "$ALLOWED" \
    --permission-mode acceptEdits --output-format json --max-budget-usd 4 > "../$1.json")
  grep -oE '"(total_cost_usd|duration_ms)":[0-9.]+' "$1.json"
  (cd "$1" && npm test 2>&1 | grep -E '^(ℹ|#) (pass|fail)')
}
```

Paste the block into the terminal, in the folder that holds the clones; it only
defines `task`. Then run it with the name of a clone:

```sh
task old1
```

Nothing appears for a minute or so. Then you see the cost in dollars, the time in
milliseconds and the test result: the project has 8 passing tests before the
task and should have about 10 after it. `git -C old1 diff` shows what the agent
changed, and its written answer is in `old1.json`.

Run `task` on the other five clones in this order: short1, short2, old2, old3,
short3. It mixes the two files, in case your computer gets slower or faster along
the way. These were our six, in the same order. The rows about subagents, files
and refused commands are from our logs.

| | old1 | short1 | short2 | old2 | old3 | short3 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Cost at list price | $0.39 | $0.14 | $0.15 | $0.36 | $0.37 | $0.17 |
| Time | 54 s | 23 s | 23 s | 43 s | 41 s | 22 s |
| Subagents started | 1 | 0 | 0 | 1 | 1 | 0 |
| Files printed in full, not counting AGENTS.md and CLAUDE.md | 49 | 4 | 4 | 49 | 49 | 4 |
| Commands refused | 3 | 0 | 0 | 2 | 3 | 1 |
| Tests passing afterwards | 10 of 10 | 10 of 10 | 10 of 10 | 10 of 10 | 10 of 10 | 10 of 10 |

Every run changed only `src/dates.js` and `test/dates.test.js`, added two tests
and left `migrations/` alone. We tried five dates on each fix: three impossible
ones were refused and two real ones accepted.

The old-style file was followed where it ordered extra work. Each run with it
began by printing the other files in the repository, and ended by starting a
reviewer, a subagent that checks the change. The reviewer found no bug in any
run. Each also tried `npm run lint`, which failed with "Missing script". On
average the old-style file added about 22 cents to a run, so one audit cost about
as much as the old-style file added in five runs.

Two things could have made the gap look larger, and neither explains it. A
refused command makes the agent try another way, and by our estimate that cost 2
to 3 cents a run at most. And although other jobs ran on our computer throughout,
the time spent waiting for the model shows the same gap: 40 to 42 seconds
against 18 to 21.

Codex, OpenAI's coding agent, reads
[AGENTS.md too](https://learn.chatgpt.com/docs/agent-configuration/agents-md),
so the same clones should work there; we have not run any of this in Codex. For an
audit, OpenAI's September post above says to ask the model to do one based on that
post. When you leave Codex, it prints how much text the model has used.

## What the runs do not show

Three runs of one small task on one model are a small trial. We removed all six
lines at once, so the runs do not say which one costs what. The audit's 6 of 6
is on lines we wrote to look like what it looks for: it shows that the audit
finds the obvious, not how it does on your file. Each audit also noticed that
`examples/older-rules.md` holds the same lines and took it for a deliberate
example, two of them because of its name; an earlier run, before that file was
in the repository, flagged all six too. We have not tested whether taking lines
out makes a harder task worse.

The gap can also be small. We followed the steps at the end of this part on a tiny
Python project, two code files with three milder lines such as "Double-check your
work after every edit, then check it again". The audit flagged all three. The two
runs before the change cost $0.11 each, the two after it $0.11 and $0.09, and all
four fixes were right.

## What stays in the file

The audit left the short file's own six lines alone. They are what the agent
cannot find in the code: the commands, and the `migrations/` rule, since the
code does not say that those files have already run in production. That fits the
advice to keep in the file what the agent cannot see in the code, such as
["the exact command to run your tests"](https://claude.dev/blog/rethinking-claude-code-best-practices/),
and what
["Codex can't infer from the code, tests, or docs"](https://learn.chatgpt.com/guides/prompting-gpt-6-2-astra).
A rule that stays should give its reason. Before you move to a newer model, the
advice is to
["delete cautions whose reason no longer holds, and rewrite absolute rules with their scope and reason"](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2).

## What must never happen belongs outside the file

A line in the file is a request. In
[Anthropic's words](https://claude.dev/blog/rethinking-claude-code-best-practices/):
"A never or always in your CLAUDE.md is still up to the model. So if it really
can't be broken, it should be a deny rule, a hook or a CI check." A
[deny rule](https://code.claude.com/docs/en/permissions) is a setting that
forbids an action, a [hook](https://code.claude.com/docs/en/hooks-guide) is a
command that Claude Code runs by itself before an action and a CI check is a
check that your server runs when someone changes the code.
[Set the limits in advance](/blog/set-the-limits-in-advance/) shows how to set
the first two.

## Do the same with your own file

The example here is a Python project with `pytest` and a CLAUDE.md. Put in your
own file name, task and test command, and the address you clone your project from
in place of ADDRESS.

1. Make two clones, and run the audit in the first one.

   ```sh
   for n in 1 2; do
     git clone -q ADDRESS before$n
   done
   (cd before1 && claude -p "/doctor prompt-audit CLAUDE.md" \
     --setting-sources project --strict-mcp-config \
     --tools "Read,Grep,Glob,Skill" --allowedTools "Read,Grep,Glob,Skill" \
     --max-budget-usd 3)
   ```

2. Copy the file to `shorter.md`, beside the clones, and take out the flagged
   lines you agree with, or write them as the report proposes. Your project's own
   file is not touched.

   ```sh
   cp before1/CLAUDE.md shorter.md
   ```

3. Change three things in the block with `ALLOWED` and `task`, and paste it again:
   the task between the quotation marks, `Bash(npm test:*)` to `Bash(pytest:*)`,
   and the last command, which then shows the last line that `pytest` prints:

   ```sh
   (cd "$1" && pytest 2>&1 | tail -n 1)
   ```

4. Make two clones with the shorter file. If your project needs packages, install
   them in all four clones now.

   ```sh
   for n in 1 2; do
     git clone -q ADDRESS after$n
     cp shorter.md after$n/CLAUDE.md
     git -C after$n commit -qam "Shorter instruction file"
   done
   ```

5. Run `task before1`, `task after1`, `task after2` and `task before2`. Compare the
   cost, the time and, with `git -C after1 diff`, whether the change is right.
6. If the shorter file did as well, put it in your project. If something got
   worse, put lines back one at a time. Taking all of them out at once saves runs,
   but it does not tell you which line mattered.
7. Do it all again when you move to a new model.

## The eight parts of the series

1. [From AI chat to agentic work](/blog/what-makes-a-chat-an-ai-agent/)
2. [The instruction file, the first thing an AI agent reads](/blog/the-instruction-file/)
3. [Give each AI agent a job of its own](/blog/agents-with-a-scope-each/)
4. [Skills, for work that must be done the same way every time](/blog/skills-for-repeatable-work/)
5. [MCP, how an AI agent reaches other systems](/blog/mcp-reaching-your-systems/)
6. [Where the AI agent runs and who starts it](/blog/where-the-agent-runs/)
7. [Set the limits in advance](/blog/set-the-limits-in-advance/)
8. Less steering for every model (this part)
