---
title: Less steering for every model
description: "Some lines you wrote for last year's model now cost you time and money, because a newer model does the work unasked. This part shows how to find them, tests the difference on an open repository and says what has to stay in the file. The eighth and last part of the series \"From AI chat to agentic work\"."
image: cover.png                 # a 1200 × 630 PNG in the article's media directory
imageAlt: "Two note cards on posts, an instruction file before and after. The left card is long and holds twelve lines, six orange and six pale. The six orange lines lift off it as dashed outlines that fade as they rise. The right card, in green outline, is shorter and holds only the six pale lines. A dotted path runs from the long card to the short one, past a green circle, the AI agent."
date: 2026-12-30
category: ai-journey             # app-development | ai-journey
translationKey: less-steering-for-every-model
draft: true                      # published — set true to keep it out of the public build (see README)
aiGenerated: true                # AI produced this text
humanReviewed: false             # a person has read it
---

If your instruction file is some months old, part of it may cost you time and
money now. A newer model does some of what you once had to ask an older one for,
and a line that still asks for it can make the agent do more than the task
needs. This last part of the series shows how to find those lines, take them out
and check the difference with the same task before and after. We checked the
facts in December 2026.

An agent is the AI you work with in a project, such as Claude Code, Codex or
GitHub Copilot. The harness is the program around its language model: it reads
the instruction file, runs commands and sends the results to the model. The
instruction file, a text file such as AGENTS.md, is what the agent reads at
every start.
[The instruction file, the first thing an AI agent reads](/blog/the-instruction-file/)
describes it.

## What Anthropic and OpenAI advise now

Anthropic's Claude Code team describes how it worked earlier this year. The
model of the time stopped sooner, so they kept reminding it to "keep going" and
added things like IMPORTANT to their CLAUDE.md file, Claude Code's own
instruction file. In
[a post of 16 December 2026](https://claude.dev/blog/rethinking-claude-code-best-practices/)
they write: "If you keep pushing newer models as hard as before, it can even
work against you." The post lists what you can usually take out: descriptions of
the code, "Think hard" or "be thorough", IMPORTANT and MUST in capitals (write
the rule as a normal sentence), step-by-step instructions, fixes for a mistake
from months ago and anything a tool can check.

Anthropic also measured what such lines cost, on a toy test of its own, a
made-up support desk.
[Its post of 8 December](https://claude.dev/blog/unhobbling-agent-harnesses/)
says that a line telling the agent to look an order up again after any refund or
escalation raised the cost per ticket by about 23% "without any gain in
performance". Requiring the agent to send fact-finding to a specialist agent
raised the cost by about 55%.

OpenAI says the same of its own models, in
[a post of 11 September 2026](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra):
"With more capable models, what used to require a lot of handholding and
scaffolding no longer does." The model it covers runs tests and checks its work
on its own, so the same instructions can lead to unnecessary testing. It can
also be more tentative about how far to take a task, and AGENTS.md can give it
permission for a workflow you know is safe.

The advice is to go carefully.
[Anthropic's page for one of its newest models](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-sonnet-5-6)
says to run your existing prompts first and to add text from its guide "only
where you see the behavior it describes".
[OpenAI's guide for its API](https://developers.openai.com/api/docs/guides/latest-model)
says to remove broad instructions "one at a time" and to compare each change on
the same tasks, although it writes about prompts and not about AGENTS.md. Apart
from our own run and our own history below, the sources here are vendors writing
about their own models.

## A file with six made-up old lines

To see what such lines cost, we ran the same small task with and without them.
The task is a bug fix in
[our example repository](https://github.com/addable-labs/agent-examples), a
small sign-up app. Its own AGENTS.md is the short file from part 2. We added six
lines of the kind the pages above say to remove and saved the result as
`examples/older-rules.md`. The lines are made up: we wrote them to look like
those pages' examples, and they come from no real project.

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

The five lines under "How to work" and the lint line are the made-up ones. The
other six are the repository's own. A subagent, in the third made-up line, is a
second agent that the main one starts for part of the task. The repository has
no `lint` script, so the lint line points at a command that does not exist.

We ran the audits and the tasks on 30 December 2026 in Claude Code 2.1.358 with
the Opus 5.6 model at its default effort, the setting for how much the model
thinks. The runs were non-interactive (`claude -p` runs one prompt and exits)
and loaded the project's own settings only, so none of our own instructions were
in play, and each began in a fresh clone.

## Let the agent audit the file

Make the clones first; a clone is your own copy of a repository. The `old` ones
get the old-style file, committed so that the folder starts clean, and the `own`
ones keep the repository's. We made three of each, because the cost varies.

```text
for n in 1 2 3; do
  git clone -q https://github.com/addable-labs/agent-examples old$n
  cp old$n/examples/older-rules.md old$n/AGENTS.md
  git -C old$n commit -qam "Older rules"
  git clone -q https://github.com/addable-labs/agent-examples own$n
done
```

Then start Claude Code in the first old clone and type the audit command on the
third line. It needs Claude Code 2.1.283 or later.

```text
cd old1
claude
/doctor prompt-audit AGENTS.md
```

The audit looks for
["instructions written for older models"](https://code.claude.com/docs/en/memory)
and for references to files or commands that do not exist. It reports what it
finds, with proposed edits, and changes nothing until you ask it to. We ran it
three times:

| | Run 1 | Run 2 | Run 3 |
| --- | ---: | ---: | ---: |
| Made-up lines flagged | 6 of 6 | 6 of 6 | 6 of 6 |
| The repository's own lines flagged | 0 of 6 | 0 of 6 | 0 of 6 |
| Cost at list price | $1.07 | $0.95 | $1.07 |
| Time | 52 s | 43 s | 48 s |

Each time it proposed removing the six made-up lines and left the repository's
own six alone. It also reported that `package.json` has no `lint` script. All
three said to keep the subagent line if it is a deliberate review gate. They
also said that the audit "did not run your code or prompts", so it has not
measured what a change does on your project, and that they had not assessed the
effect on other agents that read the same file.

One audit cost about as much as three runs of the task with the old file. All
three noticed that `examples/older-rules.md` holds the same lines and that its
name suggests a deliberate example, so the name may have helped. In an earlier
single run, before that file was in the repository, the audit flagged all six as
well.

## Give the same task to each file

Now give each clone the same task. In each of the six, one at a time, start
`claude` and type:

```text
The date field accepts 31 February. Fix it and add a test.
```

When the agent is done, type the commands below. `/usage` shows "Estimated cost"
under Session, which Claude Code works out at list price from the text the model
read and wrote. On a subscription the figure is not your bill, though it still
lets you compare two runs. `npm test` needs Node 22.18 or newer.

```text
/usage
/exit
npm test
```

Our runs went one at a time, in the order below. A turn is one round with the
model: it answers, the agent runs what the answer asks for and sends the result
back.

| | Run 1 | Run 2 | Run 3 | Run 4 | Run 5 | Run 6 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| File | old-style | repository's | repository's | old-style | old-style | repository's |
| Cost at list price | $0.39 | $0.14 | $0.15 | $0.36 | $0.37 | $0.17 |
| Time | 54 s | 23 s | 23 s | 43 s | 41 s | 22 s |
| Turns | 16 | 10 | 10 | 15 | 17 | 11 |
| Subagents started | 1 | 0 | 0 | 1 | 1 | 0 |
| Files read in full, of 51 | 51 | 4 | 4 | 51 | 51 | 4 |
| Commands refused | 3 | 0 | 0 | 2 | 3 | 1 |
| Tests passing afterwards | 10 of 10 | 10 of 10 | 10 of 10 | 10 of 10 | 10 of 10 | 10 of 10 |

With the old-style file every run cost $0.36 to $0.39 and took 41 to 54 seconds.
With the repository's file every run cost $0.14 to $0.17 and took 22 or 23
seconds. All six fixes were right. We tried five dates on each: 31 February, 31
April and 29 February 2023 were refused, and 29 February 2024 and 10 December
1990 were accepted. Every run changed only `src/dates.js` and
`test/dates.test.js`, added two tests and left `migrations/` alone.

The old file changed what the agent did. Every run with it began by printing the
whole repository, the blog articles and the licence included, and ended by
starting a reviewer, a second agent that checks the change. The reviewer found
no bug in any run. All three also tried `npm run lint`, got "Missing script" and
told the user so.

Codex reads AGENTS.md too, so the same clones and the same task work there, and
`/status` shows how much text the model has used. We found no audit command in
Codex.
[OpenAI's post](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra)
ends by suggesting that you ask the model "to do an audit based on what was
discussed in this article". We have not run any of this in Codex.

## What the runs do not show

Three runs of one small task are a small trial. They do not say which of the six
lines costs what, and the lines are made up. They say nothing about a larger
repository than our 51 files, where "read every file" would cost more, or a
harder task, where a review might find something.

Our settings changed the count too. We let the agent run plain reading commands
and the test commands, and Claude Code still refused some others, such as a loop
that prints many files. The old file led to two or three refusals a run and the
repository's file to none or one. A generous estimate puts their cost at 2 to 3
cents a run, against a gap of about 20 cents.

The computer was busy throughout. Waiting for the model shows the same gap, 40
to 42 seconds against 18 to 21, so the computer does not explain it. In a normal
session your own `~/.claude/CLAUDE.md` loads too and can change the result.

## What stays in the file

The audit left the repository's own six lines alone, and the vendors say why.
[Anthropic's post](https://claude.dev/blog/rethinking-claude-code-best-practices/)
says the file should hold what the agent cannot see in the code, such as "the
exact command to run your tests". OpenAI's guide for Codex asks for
["project requirements and conventions that Codex can't infer from the code, tests, or docs"](https://learn.chatgpt.com/guides/prompting-gpt-6-2-astra).
In the example file that is the commands and the `migrations/` rule: the code
does not say that those files have already run in production.

A rule about the computer itself belongs there too. On 12 September 2026 four
agents were working on one computer, each on its own project. We had one of them
write a message and pasted it into the rules file that every agent on the
machine reads first, as
[Why we run an agent-run software factory](/blog/why-we-run-an-agent-run-factory/)
tells. No project's code says that three other agents share the computer.

## A rule without its reason stopped agents for hours

One of our start-up rules said that an agent may work only on a task it has
claimed on the shared task list, and a script checked the claim. In the night of
29 to 30 October 2026 the script compared two names for the same session and
rejected the agent, so a writing agent sat idle for about six hours. On 30
October we changed the script to accept either name. That did not end it: a
fact-checking agent waited for about an hour the same day, and the rejection was
last noted on 1 November.

The fault was in the script, not in any model. What the rule lacked was its
reason, so the agent could not tell a wrong check from a real conflict.
[Anthropic's page for another of its models](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)
advises that before you move to it you "delete cautions whose reason no longer
holds, and rewrite absolute rules with their scope and reason".

## What must never happen belongs outside the file

A line in the file asks the agent.
[Anthropic's post](https://claude.dev/blog/rethinking-claude-code-best-practices/)
says: "A never or always in your CLAUDE.md is still up to the model. So if it
really can't be broken, it should be a deny rule, a hook or a CI check." A deny
rule is a setting that forbids an action, a hook is a command the harness runs
by itself before an action and a CI check is a check your server runs when
someone changes the code.
[Set the limits in advance](/blog/set-the-limits-in-advance/) shows how to set
them.

We had a case of our own. On 5 November 2026 a commit to this site carried a
symbolic link, a file that points to a folder somewhere else, to a folder of
installed packages. The site's build stopped at the install step, so nothing
went live from that commit, and the next commit removed the link. Our ignore
file, the list of files Git leaves out, named the folder as `node_modules/`, and
with the slash Git ignores a folder but not a link. On 30 December we removed
the slash, one character. Git now ignores the link too, whatever the agent has
been told.

## Do the same with your own file

1. Commit the file, so that you can get it back, and run the audit (in Codex,
   ask for one).
2. Take out the flagged lines one at a time. Keep what the agent could not find
   in the code, and give each rule you keep its reason.
3. After each change, run the same small task more than once and compare the
   cost and the result.
4. Move what must never happen into a deny rule, a hook or a CI check, and do it
   all again when you change model.

## The eight parts of the series

1. [From AI chat to agentic work](/blog/what-makes-a-chat-an-ai-agent/)
2. [The instruction file, the first thing an AI agent reads](/blog/the-instruction-file/)
3. [Give each AI agent a job of its own](/blog/agents-with-a-scope-each/)
4. [Skills, for work that must be done the same way every time](/blog/skills-for-repeatable-work/)
5. [MCP, how an AI agent reaches other systems](/blog/mcp-reaching-your-systems/)
6. [Where the AI agent runs and who starts it](/blog/where-the-agent-runs/)
7. [Set the limits in advance](/blog/set-the-limits-in-advance/)
8. Less steering for every model (this part)
