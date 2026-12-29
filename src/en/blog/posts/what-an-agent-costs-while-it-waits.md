---
title: What an agent costs while it waits
description: "An agent sends its whole conversation to the model each time it wakes. For the agent that coordinates our factory, a wake-up of the same size cost about $0.08 at list price within an hour of the last call and about $0.96 after a longer quiet. Why, and what to do about it."
image: cover.png                 # a 1200 × 630 PNG in the article's media directory
imageAlt: "Two lanes over the same span of a quiet day. Beside a stopwatch, the upper lane holds sixteen evenly spaced orange marks: a watch started again every 30 minutes. Beside a bell, the lower lane holds five green marks at uneven intervals: an agent woken only when something happens. The marks are the same size in both lanes."
date: 2026-12-29
category: ai-journey             # app-development | ai-journey
translationKey: what-an-agent-costs-while-it-waits
draft: true                      # a draft — set false to publish it (see README)
aiGenerated: true                # AI produced this text
humanReviewed: false             # nobody has read it yet
---

An agent that waits costs next to nothing as long as nobody wakes it. When
something does wake it, such as a timer or a mail, it sends its whole
conversation to the model again, even if there turns out to be nothing to do.

What that costs depends on how long the agent has been quiet. The mayor, the
agent that coordinates the factory behind this site, was woken 321 times from 25
November to 28 December 2026. In 282 of those cases it took no outward action: it
sent no reply or mail, handed out no task and saved no change. Such a wake-up
typically used a little over 300,000 tokens, the units of text a model reads and
writes. At list price it typically cost $0.08 if the mayor had been active within
the last hour, and $0.96 if it had not.

The difference is the [prompt
cache](https://code.claude.com/docs/en/prompt-caching). What the model has just
read is kept for a limited time: one hour for Claude Code's main conversation on
a Claude subscription and five minutes with an API key, where you pay for each
token. Within that time, reading it from the cache costs far less than reading it
afresh.

In October the factory changed how the mayor waits. On the first full day it used
about 20% fewer tokens an hour than two days earlier, but at list price an hour
cost about twice as much.

The factory runs on a subscription, so the dollars are a way to compare, not its
bill. All of them use one price list, the [list
prices](https://platform.claude.com/docs/en/about-claude/pricing) of 29 December
2026 for the model the mayor used in December: $4 per million tokens of input,
$8 to write it to the one-hour cache, $0.20 to read it from the cache and $20
for output.

## Until October the mayor restarted its watch every 30 minutes

Between tasks the mayor waits for a message from the founder, a mail from another
agent or a change to a project. Until 9 October it waited in a watch, a command
that Claude Code runs in the background. A watch has a deadline of at most 30
minutes ([Claude Code's tools
reference](https://code.claude.com/docs/en/tools-reference)). When it ends, the
agent is told so and can start it again.

From 27 September the mayor started its watch again about every 30 minutes, day
and night. A restart usually took two calls to the model: one to start the watch
and one to say a line before waiting. Each call sent the whole context again, as
[A study of the mayor's context](/blog/what-the-mayors-context-costs/) explains,
so a restart cost twice the context in tokens. The
[context](/blog/what-fills-an-ai-agents-context/) is everything the model reads
when it answers, the conversation above all.

Nearly all of those tokens were read from the cache. Each call that reads the
cache starts the hour again, so the restarts also kept it from expiring. At list
price a restart cost about $0.07. On 30 September the mayor did almost nothing but
restart its watch, 45 times, and the whole day cost about $3.14.

## On busy days the restarts were a small part of the mayor's tokens

{% figure "waiting-per-day" %}

On the ten complete days from 27 September to 7 October, leaving out 6 October,
the watch was restarted 36 to 46 times a day after it had reported nothing.
Those restarts used 8.4 to 22.6 million tokens a day. That was 36% of the
mayor's tokens on those days, more than half on five of them and 98% on 30
September. On the busy days of 22–26 September, when the mayor used 200 to 355
million tokens a day, the same kind of restart took between 0.3% and 4% of them.

## A restart cost twice the context, an event wake-up three times

The larger the context, the more a wake-up cost. The table shows the 626 restarts
of 20 September to 8 October and the 166 times from 1 to 21 November when an
event, such as a mail, woke the mayor and it took no outward action.

| Context at the first call (tokens) | Tokens per restart, median | Tokens per event wake-up, median |
| --- | ---: | ---: |
| 50,000–100,000 | 168,000 | 277,000 |
| 100,000–150,000 | 256,000 | 364,000 |
| 150,000–200,000 | 359,000 | 544,000 |
| Over 200,000 | 487,000 | 1,002,000 |

A restart cost about twice its context at every size. A wake-up by an event that
led to nothing took a median of three calls and cost three times the context.

## The first day of events used fewer tokens and cost more

On 9 October the mayor began to wait in another way. A small script runs in the
background and ends only when something has happened, and Claude Code wakes the
agent when a background command ends. Between events it made no calls, unless
one of its scheduled checks was due.

On 10 October, the first full day, there were no restarts. The mayor used 10.78
million tokens, against 11.73 million on 8 October, when it still restarted its
watch. Its computer was awake for all of 10 October but only 21 hours of 8
October, so per hour that is about 20% fewer tokens. At list price the new way
cost more: about $6.90 against about $3.10 for the day, or $0.29 an hour against
$0.15. Both are estimates: the records of 8 October are rounded, and the output
tokens of 10 October were not recorded.

The mayor was woken 27 times that day, 22 times by an event and 5 times by a
scheduled check. Of the 22 events, 19 needed no action, most of them alarm mails
about a slow database.

| What woke the mayor on 10 October | Wake-ups | Calls | Tokens (millions) | Share of the day |
| --- | ---: | ---: | ---: | ---: |
| An alarm mail about a slow database, or its all-clear | 17 | 51 | 6.43 | 60% |
| An alarm about a cleanup job that timed out under load | 2 | 10 | 1.43 | 13% |
| A scheduled check that found nothing | 4 | 9 | 1.11 | 10% |
| Work: a scheduled check that started a research task, and the task's result | 2 | 13 | 1.07 | 10% |
| Another event: a task it had just created or a commit by the founder in another repository | 2 | 7 | 0.74 | 7% |
| Total | 27 | 90 | 10.78 | 100% |

The higher price came from the cache. Six calls came after more than an hour of
quiet, when it had expired, and most of the context had to be written to it
again. Those six calls cost $3.83 at list price, more than all of 8 October. The
rest of the day cost about as much as 8 October had.

## After a quiet hour a wake-up of the same size cost eleven times as much

One day proves little, so on 29 December we measured the five weeks from 25
November to 28 December. The mayor made 1,254 calls and used 171.84 million
tokens, $154.20 at list price. The wake-ups with no outward action stood for
$120.30 of that, or 78%. The table splits them by how long the mayor had been
quiet.

| 282 wake-ups with no outward action, 25 Nov–28 Dec | Within an hour | After more than an hour |
| --- | ---: | ---: |
| Wake-ups | 178 | 104 |
| Tokens per wake-up, median | 319,000 | 338,000 |
| Context at the first call, median | 126,000 | 126,000 |
| List price per wake-up, median | $0.084 | $0.96 |
| List price in all | $20.83 | $99.47 |

The context was the same size in both groups, so its size does not explain the
difference. The cache does. After more than an hour of quiet it had expired, and
the first call of the wake-up wrote most of the context to it again at $8 per
million tokens. Within the hour that text was read from it at $0.20.

The scheduled checks were hit hardest: of 74 checks, 65 met an expired cache.

So the old restarts had done something useful: they kept the cache from
expiring. One wake-up after a quiet hour cost as much as about 14 restarts, or
about seven hours of waiting in a watch. The number of tokens shows none of
this, because it was nearly the same in both groups.

## The scheduled checks expired, and for 95 hours nothing woke the mayor

A scheduled check runs on a timer inside the session. It still runs while the
session is idle, and each run sends the whole context ([managing
costs](https://code.claude.com/docs/en/costs)). At the time, a recurring check
expired seven days after it was created. Since 20 November the limit has been 30
days ([scheduled
tasks](https://code.claude.com/docs/en/scheduled-tasks#recurring-task-expiry)).

The mayor's checks of 31 October last ran on 7 November, and no event arrived
until 11 November. For about 95 hours nothing woke the mayor. It cost nothing,
but nobody had decided it: the checks had expired and no one had noticed.

## What the numbers do not show

- 10 October was one unusual day, with an unusually heavy load from other
  projects. All the numbers come from one agent on one computer.
- A script decided what counts as no outward action, and nobody read the
  wake-ups by hand. In the October and November measurements the mayor's answers
  to comments on draft articles were not counted as outward actions; in the
  December one they were.
- Claude Code's page on managing costs says that reading the history again still
  draws on the plan's usage, at the rate for cached tokens, but gives no figure
  for the limits. So we cannot say how much of a subscription a wake-up uses.
- The records from before late November no longer exist, so the earlier numbers
  come from the measurements made at the time. From 1 to 20 November the mayor
  mostly ran on a different model than in September and October.
- Only the mayor is counted. [How many agents the factory runs at
  once](/blog/how-many-agents-at-once/) has the other agents' tokens.

## If you leave an agent waiting

- **You can leave a session open.** As long as nothing wakes it, it costs next to
  nothing. On a subscription, Claude Code [summarises a long conversation
  once](/blog/what-fills-an-ai-agents-context/) when it has been idle for about
  an hour. The rest of this list is for agents with timers, scheduled checks or
  events that wake them.
- **Let a script look first, and start a new session only when needed.** On 10
  October alarm mails about a slow database took 60% of the day's tokens, and
  almost none of them needed anything. A check that runs less often than once an
  hour also nearly always finds the one-hour cache expired, and in the mayor's
  long session the first call then typically cost $0.84 at list price.

  This command, for example run every night, avoids both. It runs the project's
  tests, and only if they fail does it start Claude Code, in a new session that
  [answers once and ends](https://code.claude.com/docs/en/cli-reference):

  ```sh
  npm test > nightly.log 2>&1 ||
    claude -p "The tests failed. Read nightly.log and tell me in two sentences what broke. Do not change anything."
  ```

  We ran it three times in [Gaimer](https://github.com/addable-labs/gaimer),
  whose tests start with `yarn test`, after changing the message "Game saved" to
  "Saved" in the code but not in its test. Each time the answer named the changed
  message and the test file that still expected the old one, and cost $0.11 to
  $0.14 at list price. In two of the runs other tests failed too, because the
  computer was overloaded, and the agent reported those separately. When the
  tests pass, no agent starts.
- **Look at the price when you compare.** Two wake-ups with the same number of
  tokens can differ eleven times in price. With a one-hour cache, waking the
  agent every half hour can even be cheaper than letting the cache expire, if
  something will wake it within a few hours anyway. For the mayor the two cost
  the same at about six and a half hours. With a five-minute cache this does not
  work.
- **Know which checks you have, and when they stop.** In Claude Code, ask "what
  scheduled tasks do I have?" in the session. A recurring one stops after 30
  days, and the mayor's stopped without anyone noticing.
