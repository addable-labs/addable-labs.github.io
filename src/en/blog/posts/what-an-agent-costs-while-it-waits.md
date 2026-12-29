---
title: What an agent costs while it waits
description: "What the mayor, the agent that coordinates the factory behind this site, spent while it waited from September to December 2026: the same number of tokens cost about $0.08 at list price while its cache was warm and about $0.96 after more than an hour of quiet."
image: cover.png                 # a 1200 × 630 PNG in the article's media directory
imageAlt: "Two lanes over the same span of a quiet day. Beside a stopwatch, the upper lane holds sixteen evenly spaced orange marks: a watch started again every 30 minutes. Beside a bell, the lower lane holds five green marks at uneven intervals: an agent woken only when something happens. The marks are the same size in both lanes."
date: 2026-12-29
category: ai-journey             # app-development | ai-journey
translationKey: what-an-agent-costs-while-it-waits
draft: true                      # a draft — set false to publish it (see README)
aiGenerated: true                # AI produced this text
humanReviewed: false             # nobody has read it yet
---

An agent that waits costs something each time it is woken. A timer runs out or
an event arrives, such as a mail, and the harness, the program around the model,
sends the model the agent's whole conversation again. That conversation is the
agent's [context](/blog/what-fills-an-ai-agents-context/), counted in tokens,
the units of text a model reads and writes. What the model has just read stays
in a [prompt cache](https://code.claude.com/docs/en/prompt-caching) for a
limited time, one hour for Claude Code's main conversation on a Claude
subscription and five minutes with an API key, which is billed per token, and
reading it from the cache costs far less than reading it afresh. A cache that
has not yet expired is warm, and one that has is cold.

The mayor, the agent that coordinates the factory behind this site, stays open
between tasks and is woken again and again, so for it these costs are daily
life. From 25 November to 28 December 2026 it was woken 321 times, and 282 of
those wake-ups ended with no outward action: no reply, mail, dispatched task or
commit. A script sorted them; nobody read them by hand. The 282 used about the
same number of tokens, a median of 319,000 while the cache was warm and 338,000
after more than an hour of quiet. At the vendor's list price the first kind cost
a median of $0.08 and the second $0.96. The factory runs on a subscription, so
the dollars in this article are a yardstick at list price.

That changes what an earlier comparison seemed to show. Until 9 October the
mayor waited in a watch, a command that Claude Code runs in the background, and
had to start it again each time it ran out. Those restarts took 36% of its
tokens on ten complete days. From 9 October the mayor was woken only when
something happened or a scheduled check was due: on 10 October it used about 20%
fewer tokens per hour that its computer was awake than on 8 October, a day of
restarts, but at list price an hour cost about twice as much.

The numbers come from the transcripts of the mayor's own sessions, which log
every call it made to the model, measured on 9 and 11 October, on 21 November
and on 29 December. Dollar figures apply the vendor's [list
prices](https://platform.claude.com/docs/en/about-claude/pricing) of 29 December
2026 for the model the mayor used in December to every period: $4 per million
tokens of input, $8 to write it to the one-hour cache, $0.20 to read it from the
cache and $20 for output.

## A watch ran out every 30 minutes, and each restart kept the cache warm

Between tasks the mayor waited for a message from the founder, a mail from
another agent, a merged pull request or a new commit on a main branch; from 22
September one watch covered all four. A watch has a deadline of at most 30
minutes ([Claude Code's tools
reference](https://code.claude.com/docs/en/tools-reference)), after which it
ends and the agent is told once, so that it can start it again.

The mayor's watch ran to its deadline whenever nothing happened, and the mayor
started it again, from 27 September about every 30 minutes, day and night. Of
the 626 such restarts from 20 September to 8 October, 565 took two calls to the
model: one to start the watch again and one more to say a line before waiting.
Each call sent the whole context again, as [A study of the mayor's
context](/blog/what-the-mayors-context-costs/) explains, so a restart cost twice
the context in tokens, nearly all of them read from the cache. Each call that
reads the cache starts the hour again, so the restarts kept it warm. At list
price a restart cost about $0.07: on 30 September, when 89 of the day's 91 calls
were restarts, the whole day cost about $3.14.

## On busy days the restarts were a small part of the mayor's tokens

{% figure "waiting-per-day" %}

On the ten complete days from 27 September to 7 October, leaving out 6 October,
the watch was restarted 36 to 46 times a day after it had reported nothing.
Those restarts used 8.4 to 22.6 million tokens a day. That was 36% of the
mayor's tokens on those days, more than half on five of them and 98% on 30
September. On the busy days of 22–26 September, when the mayor used 200 to 355
million tokens a day, the same kind of restart took between 0.3% and 4% of them.

## A restart cost twice the context, an event wake-up three times

The larger the context, the more a wake-up cost. The table groups the 626
restarts of 20 September to 8 October, and the 166 event wake-ups with no
outward action of 1 to 21 November, by the size of the context at their first
call.

| Context at the first call (tokens) | Tokens per restart, median | Tokens per event wake-up, median |
| --- | ---: | ---: |
| 50,000–100,000 | 168,000 | 277,000 |
| 100,000–150,000 | 256,000 | 364,000 |
| 150,000–200,000 | 359,000 | 544,000 |
| Over 200,000 | 487,000 | 1,002,000 |

A restart cost about twice its context at every size. An event wake-up took a
median of three calls and cost three times the context at every size, and did so
again from 25 November to 28 December. A scheduled check that found nothing cost
about twice.

## The first day of events used fewer tokens and cost more

On 9 October the way the mayor waited changed: it started a background command
that ended only when something happened, and the end of that command woke it.
Between events it made no calls unless a scheduled check was due.

On 10 October, the first full day after the change, there were no restarts. The
mayor used 10.78 million tokens in 90 calls, against 11.73 million in 112 calls
on 8 October. The computer was awake all of 10 October but only 21 hours of 8
October, so per hour awake that is about 20% fewer tokens. At list price it was
the other way: about $6.90 against about $3.10 for the day, $0.29 an hour
against $0.15. The two are estimates from kept, rounded records, and 10 October
was one day under an unusual load.

The mayor was woken 22 times by events and 5 times by its scheduled checks. Of
the 22 events, 19 needed no action: the founder's commit and 18 of the 19 alarms
and all-clears. The 19 took 66% of the day's tokens, against 68% for the
restarts on 8 October.

| What woke the mayor on 10 October | Wake-ups | Calls | Tokens (millions) | Share of the day |
| --- | ---: | ---: | ---: | ---: |
| An alarm mail about a slow database, or its all-clear | 17 | 51 | 6.43 | 60% |
| An alarm about a cleanup job that timed out under load | 2 | 10 | 1.43 | 13% |
| A scheduled check that found nothing | 4 | 9 | 1.11 | 10% |
| Work: a scheduled check that started a research task, and the task's result | 2 | 13 | 1.07 | 10% |
| Another event: a task it had just created or a commit by the founder in another repository | 2 | 7 | 0.74 | 7% |
| Total | 27 | 90 | 10.78 | 100% |

Six calls came after more than an hour of quiet. Each read only about 25,000
tokens from the cache and wrote the rest of the context to it again, about
475,000 tokens in all, 4% of the day's tokens. At list price those six calls
cost $3.83, more than all of 8 October. Once the mayor had written itself a
small script for the alarm mails, it answered most of the later ones in two
calls, and such a wake-up cost 2.01 times the context, about what a restart had
cost.

## Since 25 November a wake-up with no outward action cost $0.08 with a warm cache and $0.96 with a cold one

The mayor's transcripts from 25 November to 28 December hold 1,254 calls on 31
days: 171.84 million tokens and $154.20 at list price. Wake-ups with no outward
action took 65% of the tokens and $120.30, 78% of the list price. The table
splits them by the quiet before their first call.

| 282 wake-ups with no outward action, 25 Nov–28 Dec | Cache warm | After more than an hour of quiet |
| --- | ---: | ---: |
| Wake-ups | 178 | 104 |
| Tokens per wake-up, median | 319,000 | 338,000 |
| Context at the first call, median | 126,000 | 126,000 |
| List price per wake-up, median | $0.084 | $0.96 |
| List price in all | $20.83 | $99.47 |

The context was the same size in both groups, so its size does not explain the
gap. The cache does. After more than an hour of quiet it had expired, and the
first call of the wake-up wrote the whole context to it again at $8 per million
tokens, where a warm cache read it at $0.20. The calls that came after more than
an hour of quiet, 120 of 1,254, used 9% of the tokens and took $98.82, 64% of
the list price. Scheduled checks came 74 times, and 65 of those 120 calls were
in them, at a median of $0.84 a call.

This changes the comparison with the restarts. A restart every 30 minutes kept
the cache warm and cost about $0.07, so one cold wake-up cost as much as 14
restarts, about seven hours of waiting in a watch. Events removed the restarts,
and a wake-up with a warm cache cost about as much as one. What they did not
remove was the expiry: an agent that is woken less often than once an hour finds
a cold cache each time, and the token count does not show it: 338,000 against
319,000.

## The scheduled checks expired, and for 95 hours nothing woke the mayor

The mayor's scheduled checks cost the same way: a session-scoped scheduled task,
one that Claude Code runs on a timer inside a session, still runs while the
session is idle, and each run sends the whole context ([Claude Code's page on
managing costs](https://code.claude.com/docs/en/costs)). On 8 October they took
18% of the mayor's tokens. At the time such a task expired seven days after it
was created, and since 20 November the limit has been 30 days ([Claude Code's
page on scheduled
tasks](https://code.claude.com/docs/en/scheduled-tasks#recurring-task-expiry)).

The mayor's checks of 31 October last ran on 7 November, and no event arrived
until 11 November. For about 95 hours nothing woke the mayor, so it made no
calls. That was a gap, not a saving: the checks had expired unnoticed.

## What the numbers do not show

- 10 October was one unusual day, with one piece of work, no messages from the
  founder and an unusually heavy load from other projects. The December numbers
  cover 31 days on one computer.
- A script decided what counts as no outward action. In the October and November
  measurements the mayor's answers to the founder's comments on review pages did
  not count as outward actions; in the December one they did. No outward action
  is not the same as needing nothing.
- The records do not say why an event wake-up took three calls and a restart
  two.
- Dollars are a yardstick at list price. Claude Code's page on managing costs
  says that reading the history again still draws on the plan's usage, at the
  rate for cached tokens, but gives no figure for the limits. The 8 October
  estimate lies between $2.99 and $3.27, and the output tokens of 10 October
  were not recorded.
- Only the mayor is counted. [How many agents the factory runs at
  once](/blog/how-many-agents-at-once/) puts its tokens beside the workers' and
  the article agents'.
- The transcripts from before late November no longer exist, so the numbers for
  September, October and November come from the measurements made then. From 1
  to 20 November the mayor mostly ran on a different model than in September and
  October.

## If you run an agent that waits

For an agent that stays open and is woken again and again, the numbers above
support four things:

- Let a script deal with routine events. On 10 October 17 alarm mails and
  all-clears took 51 calls and 60% of the day's tokens, and once the mayor had a
  small script for them it answered most of the later ones in two calls.
- Keep the context small. A restart cost twice its context, so a median restart
  took 168,000 tokens at a context of 50,000 to 100,000 and 487,000 above
  200,000.
- Count the price as well as the tokens. Wake-ups of the same size cost $0.084
  or $0.96 depending on the cache, and 120 calls after an hour of quiet took 64%
  of the list price.
- Renew scheduled checks before they expire. The mayor's expired after seven
  days, the limit then, and for about 95 hours nothing woke it; the limit has
  been 30 days since 20 November.
