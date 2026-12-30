---
title: Why your agent costs more after a break
description: "Leave a coding agent for an hour and the next question can cost 17 times as much, although the conversation is the same. We tested it. Here is why it happens, how long the break can be in Claude Code, Codex and GitHub Copilot, and what to do before lunch, the next morning and overnight."
image: cover.png                 # a 1200 × 630 PNG in the article's media directory
imageAlt: "Two tall bars of the same height, one conversation drawn twice, with a clock between them. In the left bar nearly every layer is grey and only the top one is orange. In the right bar all of them are orange: after the break the whole conversation is read from scratch."
date: 2026-12-30
category: ai-journey             # app-development | ai-journey
translationKey: why-your-agent-costs-more-after-a-break
draft: false                     # published — set true to keep it out of the public build (see README)
aiGenerated: true                # AI produced this text
humanReviewed: true              # a person has read it
---

You have worked with a coding agent all morning. You ask it one more thing, go to
lunch, come back and ask another. The second question can cost 17 times as much
as the first, although the conversation is the same and the answer is just as
short.

If you pay for each use, you see it on the bill. If you have a subscription, it
[uses up more of your plan](https://code.claude.com/docs/en/costs). You can avoid
most of it once you know why it happens. We checked the facts in December 2026.

## The same question, before and after a break

On 29 December 2026 we tested it in Claude Code (version 2.1.358, model Opus 5.6)
with two conversations. In the short one, the agent fixed a bug in [our example
repository](https://github.com/addable-labs/agent-examples), a small sign-up app:

```text
The date field accepts 31 February. Fix it and add a test.
```

In the long one, it had to read 28 files in [Gaimer](https://github.com/addable-labs/gaimer),
a larger app of ours:

```text
Explain how a game goes from the user's description to a saved game
in the list. Read every file that takes part, whole, and name each one
with what it does.
```

When the agent was done, we asked a small question at once, for example "Which
file saves the game? Answer in one sentence." Then we left the conversation alone
for 70 minutes and asked the same question again. We did all of it three times.

| One small question | Conversation | At once | After 70 minutes | Times as much |
| --- | ---: | ---: | ---: | ---: |
| The short conversation | 29,000 tokens | $0.009 | $0.131 | 14 |
| The long conversation | 94,000 tokens | $0.037 | $0.645 | 17 |

A token is the unit of text a model reads and writes, often a part of a word. The
dollars are the [list price](https://platform.claude.com/docs/en/about-claude/pricing),
which you pay if you pay for each use. On a subscription, read them as a measure of
how much of your plan a question uses. The table shows the middle one of the three
results.

{% figure "break-cost" %}

## The agent reads the whole conversation every time

A language model remembers nothing between two questions. The program around it, such
as Claude Code, is called the harness. Each time you write something, the harness
[sends the whole conversation again](https://code.claude.com/docs/en/prompt-caching):
your questions, the answers and every file the agent has read. [What fills an AI
agent's context](/blog/what-fills-an-ai-agents-context/) shows how fast that
grows.

To make this cheaper, the company that runs the model keeps what it has just read
for a while. This is called the prompt cache. Reading a million tokens from the
cache costs $0.20 with the model we used.

When nothing has been sent for a while, the cache is emptied. The next question must
then read everything from scratch and put it in the cache again. In our test that
cost $8 for a million tokens. That is the price of the break. A question asked at
once pays that price too, but only for what is new since the last one. In the long
conversation that was about 2,000 tokens, against 80,000 after the break. The
question after that is cheap again.

## How long the break can be

| Harness | How long the cache lasts when nothing is sent |
| --- | --- |
| Claude Code | One hour on a subscription. Five minutes if you pay for each use, also when you have used up your plan and pay for more. [You can choose one hour there too](https://code.claude.com/docs/en/prompt-caching). |
| GitHub Copilot | It depends on the model and on where you use Copilot. [For some models it can be just a few minutes](https://docs.github.com/en/copilot/tutorials/optimize-ai-usage). |
| Codex | Its documentation gives no time. OpenAI's guide for developers says [at least 30 minutes](https://developers.openai.com/api/docs/guides/prompt-caching) for its newer models. |

The time starts again with every question, and with every step the agent takes on its
own. The drawing shows the same morning twice. The first time you just go to lunch.
The second time you type `/compact` before you leave, which replaces the conversation
with a short summary.

{% figure "cache-hour" %}

Our test used the cache that lasts an hour. With the one that lasts five minutes,
putting text in the cache costs $5 for a million tokens instead of $8. By our
calculation the long conversation would then have cost 13 times as much after the
break, but a break of six minutes would have been enough.

Claude Code also helps by itself, but only in long conversations. If you leave one of
200,000 tokens or more open for about an hour on a subscription, and the computer
stays awake, it [replaces the conversation with a
summary](https://code.claude.com/docs/en/settings-reference#idlecompaction) just
before the cache is emptied. Both of ours were too short for that.

## What to do

The two commands below, `/clear` and `/compact`, are the same in the terminal versions
of Claude Code, [Codex](https://learn.chatgpt.com/docs/developer-commands) and [GitHub
Copilot](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-command-reference).

### You are going to lunch

- **You are back before the cache is emptied:** do nothing.
- **The task is done:** type `/clear` when you come back. It starts a new, empty
  conversation. You can still open the old one with `/resume`.
- **You are in the middle of a long conversation:** type `/compact` **before** you
  leave. The agent replaces the conversation with a summary and goes on from that.

In our long conversation the summary cost $0.07. The same question after the break
then cost another $0.07, instead of $0.64. In the short conversation the summary
saved almost nothing: $0.11 for both, against $0.13 without it. A summary also
leaves details out. In Claude Code and Copilot, `/context` shows how long your
conversation is.

Do not wait with `/compact` until you are back. The agent then has to read the whole
conversation from scratch to write the summary.

### You come back the next day

Start a new conversation. The cache is empty anyway, and a new one has less to read.
Before you stop for the day, ask the agent to write down what it will need:

```text
Write what we decided, what is done and what is left in NOTES.md, in
at most 20 lines.
```

The next morning, start the agent in the same folder and write:

```text
Read NOTES.md and continue.
```

We tried it three times in the example repository. The agent wrote a test that showed
the date bug, stopped there and wrote its notes, which cost $0.02. A new conversation
read them, fixed the bug and ran the tests, for $0.21 to $0.22. We started it right
away. After a night, expect about $0.12 more, because the harness's own instructions
must then be read from scratch too.

Ask for what is left, not for when to do it. In three earlier tries we had told the
agent "We fix it tomorrow". That ended up in the notes, and the new conversation, on
the same evening, did not fix the bug. [Memory that outlives an AI agent's
session](/blog/memory-that-outlives-an-ai-agents-session/) goes through what else an
agent can and cannot know the next day.

### You want something checked every night

Do not leave a conversation open and let a timer ask it. Every check then comes
after a long break and pays for the whole conversation. Let an ordinary command do
the check, and start an agent only if something is wrong. Here the check is the
project's own tests:

```sh
npm test > nightly.log 2>&1 ||
  claude -p "The tests failed. Read nightly.log and tell me in two
  sentences what broke. Do not change anything." > answer.txt
```

The first line runs the tests and saves what they print in `nightly.log`. `||` means
"only if the command before it failed", so when the tests pass, no agent starts and
you pay nothing. When they fail, the agent's answer is in `answer.txt` in the morning.

To run it at night you need a scheduler, a program that starts others at a set time:
cron on a Mac or Linux, Task Scheduler on Windows. The computer must be awake. If you
have not used one, ask your agent to set it up. [The example
repository](https://github.com/addable-labs/agent-examples/blob/main/articles/8-tests-first.md)
has a script to try by hand first.

When we broke a test in Gaimer on purpose, three times, the answer named the right
test each time and cost $0.11 to $0.14. At night, with nothing left in the cache,
expect about $0.09 more.

We found this because we got curious, which is how most of our articles begin. We
keep looking for new things to understand and better ways to work. This time we
wondered what the agent that coordinates the work behind this site costs while it
waits. It sits in one long conversation and is woken by timers and messages. From 25
November to 28 December 2026 it was woken 321 times. By a script's count, nothing
came of 282 of them, and those 282 were 78% of what the agent cost. A wake-up after
more than an hour of quiet typically cost $0.96, against $0.08 for the others.

So we changed how it is woken. A small script now reads the routine alarms first and
puts the harmless ones aside. Some still slip through, so we are not done.

## See it in your own conversation

In Claude Code, type `/usage`. The line that begins "Prompt cache" says whether the
cache is still warm, which means that it has not been emptied. If it is, ask your
question now. If it is not, decide first whether you need the old conversation at all.
