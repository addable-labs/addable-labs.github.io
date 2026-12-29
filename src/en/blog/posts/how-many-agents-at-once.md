---
title: How many agents the factory runs at once
description: How a second coding agent per project changed the pace of the factory behind this site on 26 September 2026, why three at once waited for one shared lock on 15 November, and what a change that reached the main branch cost in tokens in November.
image: cover.png                 # a 1200 × 630 PNG in the article's media directory
imageAlt: "Five lanes for workers, two of them busy in green and three empty, and to the right one lock that lets a single browser job through at a time: the first lane's job holds it while the second lane's job waits, in orange."
date: 2026-12-29
category: ai-journey             # app-development | ai-journey
translationKey: how-many-agents-at-once
draft: true                      # a draft — set false to publish it (see README)
aiGenerated: true                # AI produced this text
humanReviewed: false             # nobody has read it yet
---

Claude Code can [run several agents in
parallel](https://code.claude.com/docs/en/agents) and Codex can [run several
chats in one
project](https://learn.chatgpt.com/docs/environments/git-worktrees). For someone
who already works with one agent, that raises a plain question: if more agents
work at the same time, does more get done, and what stops it?

The factory behind this site, described in [Why we run an agent-run software
factory](/blog/why-we-run-an-agent-run-factory/), has measured part of the
answer. Its workers are agent sessions, each one conversation with a coding
agent, that take one task at a time from the factory's list of tasks and deliver
it as a change to a project. The mayor, the agent that coordinates the factory,
starts a worker only when it has a task for one.

On 26 September 2026 the factory went from one worker per project to two. On
this site a change was then finished every 26 minutes instead of every 44,
counting the minutes in which a worker was running, and the tokens per change
did not rise: a median of 19.2 million against 26.3. A token is the unit of text
a model reads and writes. The factory runs on a subscription, so the counts show
how much work the agents did, not a bill.

Three workers on 15 November did not repeat that. Counted the same way, a change
took 74 minutes against 29 in the other sessions of 14–20 November, and the
three workers waited for 206 of their 498 session minutes, 41%, where two
workers had waited for about 10% on 26 September. What they waited for was a
lock: a rule that lets one job at a time start a browser. The records cover one
day of two workers and one afternoon of three, on tasks that differed: they show
where the time went and say nothing about how many workers is best.

## The ceiling rose from one worker to five in ten days

In December 2026 the factory still has three projects on one computer with 24 GB
of working memory: this site, [Gaimer](https://github.com/addable-labs/gaimer)
and its own private repository. From 1 to 20 November all the work went to this
site, where five more agents write, check and edit the articles. The number of
workers per project is the most the mayor may start at once, and it starts one
only when it has a task for it.

The ceiling began at one worker per project. On 26 September it rose to two for
this site and Gaimer, and the factory's own repository became the third project
on 29 September. On 6 October the founder asked for five agents and the ceiling
became five in each project. Five at once has been allowed since then, but by 29
December the records showed no more than three at once.

## On 26 September two workers finished a change every 26 minutes, not every 44

On 26 September the founder asked for another agent in each project, to see how
it affected performance, and for the verification jobs to be queued so that not
too many Chrome instances ran at once. A check or a test run of this site starts
a browser, Chrome or WebKit. The mayor raised the ceiling to two within minutes,
and from then on every job that starts a browser went through one lock: one such
job at a time across the factory, with every wait and run logged. A script also
logged, every minute, how busy the computer was, how much memory and swap (disk
space used when memory fills) it used and how many browser processes ran.

That evening the founder set the rule for judging the step: measure finished
sessions (their tokens, time, waits and failures) and whether the workers got in
each other's way, with no staged tests and no replays of old sessions.

| This site's workers | One worker, 25–26 Sep | Two workers, 26 Sep |
| --- | ---: | ---: |
| Finished sessions | 17 | 8 |
| Changes finished | 13 | 11 |
| Tokens per change, median (millions) | 26.3 | 19.2 |
| Session minutes per change | 44 | 39 |
| Minutes with a worker running, per change | 44 | 26 |

A change is finished when its worker closes the task. The last row counts the
minutes in which at least one worker was running, so overlapping sessions count
once. With one worker the two minute rows are the same. With two, 39 session
minutes per change fitted into 26 minutes on the clock: of the 18 minutes the
last row fell, about 13 come from the two working at the same time and 5 from
shorter sessions. A session's tokens and minutes are split evenly over the
changes it worked on, and since the tasks differed, tokens per change compare
the tasks as much as the setups. The sessions of 14–20 November, which ran one
at a time, needed 29 minutes per change, against 26 for two workers in
September, so the mix of tasks can move the number as much as the second worker
does.

## The two workers did not collide, but they queued for the lock

The two workers did not get in each other's way directly. Each worked in a git
worktree of its own, a separate working copy of the project, rather than in the
project's main working copy. On 26 September no command of one touched the
other's worktree or processes, no git command failed on a lock file or a
conflict and no push was refused. They met once, in a note the workers share:
one rewrote it while the other was still working, and the other's edit stopped
at its own check because the text had changed.

What held them back was the lock. The figure shows 10:00 to 16:00 UTC that day.
Of the 97 jobs that took the lock in those hours, 17 waited, 43 minutes in all,
and all 17 were the workers' jobs: about 10% of their session time went on
waiting. The longest waits came while the two workers' full test and check runs
took turns.

{% figure "lock", "wide" %}

The computer did not run short of memory: free memory stayed between 33% and
68%, although swap rose from 2.7 to 8.1 GB.

## On 15 November three workers waited for 41% of their time

On 15 November three workers ran side by side on this site for 130 minutes: two
added illustrations to articles of the series on AI agents and the third did a
round of renaming a product across the site. Three had also run together for
almost an hour on 11 October, and no record shows more. Again they queued for
the lock: 10 of their 14 browser jobs waited, and the three workers waited 59,
70 and 77 minutes in all, 206 minutes together. The longest single wait was 44
minutes. The lock was no longer theirs alone: a check run of another article by
the writer, the agent that writes the articles, held it for 48 minutes, and all
three workers queued for the last 30 of them.

| The lock | 26 Sep, two workers | 15 Nov, three workers |
| --- | ---: | ---: |
| Jobs that took the lock, whole day | 102 | 62 |
| Jobs that waited, whole day | 17 | 18 |
| Minutes waited, whole day | 43 | 245 |
| Of those, minutes the workers waited | 43 | 206 |
| Longest single wait (minutes) | 8.5 | 44 |
| Who waited | Workers only | Workers and other agents |
| Workers' waiting, share of their session time | 10% | 41% |

Waiting does not explain all of the gap. Without it, a change still took about
97 session minutes against 29 in the other November sessions, and the three
workers used a median of 16.1 million tokens per change against 7.9. The tasks
differed too, and three changes are too few to say more.

## A change that reached the main branch cost about 112 million tokens in November

A change is landed when its commit reaches the project's main branch, and one
landed change can hold several finished ones: on 15 November four finished
changes landed together. The table shows what a landed change cost over longer
periods. The workers' tokens are those of all worker sessions in the period, and
the mayor's and the article agents' tokens come on top.

| Tokens per landed change (millions) | Workers | Mayor | Article agents | Changes landed |
| --- | ---: | ---: | ---: | ---: |
| Gaimer, 24–26 Sep | 12.9 | 4.1 | not yet | 83 |
| This site, 24–26 Sep | 22.3 | not counted | not yet | 42 |
| This site, 1–20 Nov | 17.5 | 32.4 | 62.0 | 12 |

From 1 to 20 November this site landed 12 changes and the other two projects
none, so all of the mayor's tokens count against the site. Per landed change the
workers used 17.5 million tokens, the mayor 32.4 million and the agents that
write, check and edit the articles 62.0 million: 111.9 million in all, and the
workers' share was 16%. The mayor's 32.4 million is an upper bound, because its
tokens also cover work that landed no change. How the mayor's tokens went on
waiting between tasks is the subject of [What an agent costs while it
waits](/blog/what-an-agent-costs-while-it-waits/).

## What the numbers do not show

- One day of two workers and one afternoon of three, on one computer and on
  tasks that differed.
- How often a change had a fault or was done again was not measured, and neither
  was how much of a person's time a change took. The founder does not review
  every change, so the numbers say nothing about a setup in which a person
  reviews each one.
- Whether the three workers of 15 November got in each other's way in git or in
  files was not checked. The script that logged the computer's load had stopped
  at the end of October, so memory and swap on that day are not known: the
  records show that the three queued for the lock, not whether the computer ran
  short.
- The transcripts of the agents' sessions from before late November no longer
  exist, so the numbers for September, October and November come from the
  measurements made then. From 1 to 20 November the mayor and the workers mostly
  ran on a different model than in September and October.

## If you run one or two agents

From one factory and a few days, the numbers support five things for someone
with one or two agents on one computer:

- Add a second agent before a third. Two workers finished a change in 26 minutes
  of running time against 44 for one, and at three the lock took 41% of their
  time.
- Give each agent a git worktree of its own. On 26 September two workers did,
  and no git command failed on a conflict.
- Make the jobs that start a browser take turns, and log every wait. The lock
  cost the two workers about 10% of their time, and the log is how the 41% at
  three could be measured.
- Look at your longest job first. On 15 November one 48-minute check run held
  the lock while all three workers queued for the last 30 minutes of it.
- Count more than the workers. In November their tokens were 16% of what a
  landed change cost, and the numbers say nothing about faults.
