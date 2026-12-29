---
title: How many agents the factory runs at once
description: Two coding agents at once finished a change to this site in 26 minutes against 44 for one. Three spent 41% of their time waiting for a shared lock. What we measured, and what to do if you run one or two agents.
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
project](https://learn.chatgpt.com/docs/environments/git-worktrees). If you
already work with one agent, that raises a question: do more agents get more
done, and what stops them?

The factory behind this site, described in [Why we run an agent-run software
factory](/blog/why-we-run-an-agent-run-factory/), has measured part of the
answer on its own work. Its workers are sessions, each one conversation with a
coding agent. A worker takes one task at a time from a list and delivers it as a
change to a project.

In September 2026 one worker finished a change to this site every 44 minutes, and
two workers one every 26 minutes. In November one worker needed 29 minutes per
change, and on the day three workers ran at once it took 74. (We count only the
time when at least one worker was running.)

So two were faster than one in September, and three were slower than one in
November. The tasks differed too much to say how much of that was due to the
number of workers, but we can say where the time went. The three workers spent
41% of theirs waiting. They run on the same computer, where only one job at a
time may start a browser, and their full checks need one.

## The factory allows five workers per project and has run three

In December 2026 the factory has three projects on one computer with 24 GB of
working memory: this site, [Gaimer](https://github.com/addable-labs/gaimer) and
its own private repository. The mayor, the agent that coordinates the factory,
starts a worker only when it has a task for one.

At first the mayor could run one worker per project. On 26 September the limit
rose to two for this site and Gaimer, and on 6 October to five in each project.
By 29 December the records showed no more than three workers at once in any
project.

## Two workers finished a change every 26 minutes instead of every 44

On 26 September the founder asked for a second worker in each project, to see how
it affected the pace, and for the checks to take turns. A check of this site
opens its pages in a browser, and too many browsers at once can overload the
computer. From then on every job that starts a browser had to take a lock first.
A lock is a file that says "busy": the job that has it runs, and the others wait
until it is free. Every wait and every run was logged.

The founder also asked for real sessions to be measured, with no staged tests.

| This site's workers | One worker, 25–26 Sep | Two workers, 26 Sep |
| --- | ---: | ---: |
| Finished sessions | 17 | 8 |
| Changes finished | 13 | 11 |
| Tokens per change, median (millions) | 26.3 | 19.2 |
| Session minutes per change | 44 | 39 |
| Minutes with a worker running, per change | 44 | 26 |

A change is finished when its worker closes the task. "Session minutes" adds up
the length of all sessions. The last row counts two sessions that overlap only
once, so with one worker the two rows are the same. The last row fell by 18
minutes: 5 because the sessions were shorter (44 to 39), and 13 because two of
them ran at the same time (39 to 26).

A token is the unit of text a model reads and writes. The tokens per change did
not rise with two workers, but the tasks differed, and that can move the numbers
as much as a second worker. In the week of 14–20 November, leaving out the day
with three workers, the sessions ran one at a time and needed 29 minutes per
change, almost as few as the two workers in September.

## The two workers did not collide, but they queued for the lock

Each worker had a git worktree of its own, a separate working copy of the
project. On 26 September neither touched the other's files or processes, no git
command failed on a conflict and no push was refused. They met once, in a note
that the workers share: one rewrote it while the other was still working, and
the other's edit stopped because the text had changed.

What held them back was the lock. The figure shows 10:00 to 16:00 UTC that day.
Of the 97 jobs that took the lock in those hours, 17 waited, 43 minutes in all.
All 17 were the workers' jobs, and the waiting took about 10% of their session
time. The longest waits came while the two workers' full test and check runs
took turns.

{% figure "lock", "wide" %}

The computer did not run out of memory. Between 33% and 68% of it was free,
although swap, the disk space used when memory fills, rose from 2.7 to 8.1 GB.

## On 15 November three workers waited for 41% of their time

On 15 November three workers ran side by side on this site for 130 minutes. At
least one of them was running for about 220 minutes, and they finished three
changes. Two added illustrations to articles and the third renamed a product across the site.
Three had also run together for almost an hour on 11 October.

Of the three workers' 14 browser jobs, 10 waited. The workers waited 59, 70 and
77 minutes, 206 minutes together. They also shared the lock with the agent that
writes the articles: one of its check runs held the lock for 48 minutes, and all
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

Waiting does not explain the whole difference. Without it, a change still took
about 97 session minutes, against 29 in the other November sessions, and the
three workers used a median of 16.1 million tokens per change, against 7.9. The
tasks were different, and three changes are too few to say more.

## A change that reached the main branch cost about 112 million tokens in November

A change has landed when it reaches the project's main branch. One landed change
can hold several finished ones. The table shows the tokens per landed change over longer periods.

| Tokens per landed change (millions) | Workers | Mayor | Article agents | Changes landed |
| --- | ---: | ---: | ---: | ---: |
| Gaimer, 24–26 Sep | 12.9 | 4.1 | not yet | 83 |
| This site, 24–26 Sep | 22.3 | not counted | not yet | 42 |
| This site, 1–20 Nov | 17.5 | 32.4 | 62.0 | 12 |

From 1 to 20 November a landed change took 111.9 million tokens in all. The
workers used 16% of them. The rest went to the mayor and to the agents that
write, check and edit the articles.

The mayor's share is an upper bound, because its tokens also cover work that
landed no change. Part of it is waiting, the subject of [What an agent costs
while it waits](/blog/what-an-agent-costs-while-it-waits/). The factory runs on
a subscription, so the counts show how much the agents read and wrote, not a
bill.

## What the numbers do not show

- Two workers were measured on one day and three on one afternoon, on one
  computer.
- How often a change had a fault or was done again was not measured, and neither
  was how much of a person's time it took. The founder does not review every
  change, so a team in which a person reviews each one may meet another limit
  first.
- Nobody checked whether the three workers of 15 November got in each other's
  way in git, and the computer's memory was not logged that day.
- The records of the sessions from before late November no longer exist, so the
  numbers come from the measurements made at the time. From 1 to 20 November the
  mayor and the workers mostly ran on a different model than in September.

## If you run one or two agents

- **Try two before you try three.** In September two workers finished a change in
  26 minutes against 44 for one, though one worker needed only 29 in November.
  With three, 41% of their time went to waiting for the lock.
- **Give each agent a git worktree of its own.** Run this in the project's top
  folder. It makes a new folder beside it, on a branch of its own:

  ```sh
  git worktree add ../my-feature -b my-feature
  ```

  Open the new folder in a second terminal, install the project's dependencies
  there and start the second agent. When its work is merged, `git worktree remove
  ../my-feature` takes the folder away.
- **Let the heavy jobs take turns.** If only one of them can use something at a
  time, such as a test database or a port, tell each agent to start its full test
  run through a lock. macOS has a command for it, and the second run waits until
  the first has ended (`npm test` stands for your own test command):

  ```sh
  lockf -k /tmp/full-tests.lock npm test
  ```

  On Linux, `flock /tmp/full-tests.lock npm test` does the same. Ask the agent to
  run the command in the background, because the wait can be longer than the time
  it allows a command.

  If the runs only compete for the computer's power, try both ways. We did, with
  two copies of [Gaimer](https://github.com/addable-labs/gaimer) and three rounds
  of each. Some tests ran past their time limit both with the lock and without
  it, while other work also loaded the computer, so our trial does not show which
  is better.
- **Look at your longest job.** One check run of 48 minutes held up three
  workers. A shorter one, or one that runs when nobody else is working, helps
  them all.
- **Count all the agents.** In November the workers used 16% of the tokens that
  a landed change took.
