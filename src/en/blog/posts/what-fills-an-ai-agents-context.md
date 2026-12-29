---
title: What fills an AI agent's context
description: "Why an AI agent can get worse and dearer in a long session, and what you can do about it. What a coding agent sends the model with every request, what a subagent keeps out of the context and what compaction loses, as the documentation of Claude Code, Codex and GitHub Copilot described it in December 2026, with the factory behind this site as the worked example."
image: cover.png                 # a 1200 × 630 PNG in the article's media directory
imageAlt: "A tall bar, the context window, with a dashed line for its top, fills from the bottom in layers. A thin grey start-up layer of four bands sits at the foot. A green, an orange and a white layer sit on top of it, and a faint green layer is on its way in. Beside it stands a small empty bar, a subagent's own context."
date: 2026-12-29
category: ai-journey             # app-development | ai-journey
translationKey: what-fills-an-ai-agents-context
draft: false                     # published — set true to keep it out of the public build (see README)
aiGenerated: true                # AI produced this text
humanReviewed: true              # a person has read it
---

The longer an AI coding agent works in one session, the more its answers can
cost and the worse they can get. The reason lies in how an agent is built: it is
a language model with a program around it. The program is called the harness,
and Claude Code is one example. The model does not remember your conversation
from one message to the next, so each time the harness asks the model what to
do, it sends along everything the model should see: the instructions, the files
it has read, the output of the commands it has run and the conversation so far.
That bundle is the context, and in a long session it keeps growing.

Here a [session](https://code.claude.com/docs/en/sessions) means one
conversation with the agent, and one that has collected several unrelated tasks
sends all of them with every request. If you pay for the agent, a fresh session
for each task keeps the bundle small, so each request has less to send.

This article follows one session from its first prompt to the point where the
harness has to summarise it, and shows how to watch that in your own session. It
draws on the documentation of three harnesses, Claude Code, Codex and GitHub
Copilot in VS Code. We checked the facts in December 2026. The worked example is the
factory behind this site, described in [Why we run an agent-run software
factory](/blog/why-we-run-an-agent-run-factory/). What an agent keeps from one
session to the next is memory, covered in [Memory that outlives an AI agent's
session](/blog/memory-that-outlives-an-ai-agents-session/).

## The context holds more than your conversation

Everything the agent knows about your session counts against one limit, the
[context window](https://code.claude.com/docs/en/context-window). In Claude Code
it holds your instructions, the files the agent reads, the agent's own responses
and content that never appears in your terminal, such as the harness's own
instructions. [VS Code's
documentation](https://code.visualstudio.com/docs/agents/concepts/context)
defines the window as the maximum amount of information a language model can
process in one request. The window is measured in
[tokens](https://platform.claude.com/docs/en/about-claude/glossary#tokens), the
units of text a model works in, often a word or part of a word.

## Part of the context is there before you type

Before the first prompt, Claude Code loads CLAUDE.md (the instruction file you
write), [auto memory](https://code.claude.com/docs/en/memory) (notes the agent
writes itself), the names of the actions the agent can take through MCP (which
connects it to other systems, such as an issue tracker) and skill descriptions
(a skill is a folder of instructions for one kind of job, and its description
says when to use it). The instruction file, skills and MCP each have an article
on this site: [The instruction file, the first thing an AI agent
reads](/blog/the-instruction-file/), [Skills, for work that must be done the
same way every time](/blog/skills-for-repeatable-work/) and [MCP, how an AI
agent reaches other systems](/blog/mcp-reaching-your-systems/). The harness's
own instructions come before all of them, as described in [From AI chat to
agentic work](/blog/what-makes-a-chat-an-ai-agent/).

{% figure "context-before-you-type" %}

Every later request carries this layer too. The part that comes from your own
setup is the part you control, and a longer instruction file or more systems
connected through MCP make the layer thicker for the rest of the session.

## Every step adds to the context, and every request sends all of it

Files, the output of commands and the model's own answers pile up in layers as
the agent works, and the layers of an old task stay when a new one begins.
Claude Code's context-window page says that each file read adds to the context.
Its example session uses illustrative token counts, so the figures here show
relative sizes only.

{% figure "context-as-it-fills", "wide" %}

What stays is sent again. [Claude Code's best-practices
page](https://code.claude.com/docs/en/best-practices) puts it this way: "Every
request sends the whole conversation, so a session that's collected three
unrelated tasks re-reads all three on every turn of the fourth." An old task
therefore costs tokens in every later request, whether or not it matters to the
new one. [Prompt caching](https://code.claude.com/docs/en/prompt-caching), which
reuses what the model has already processed, makes that repeat cheaper while the
cache lasts, in Claude Code about an hour after the last request in the main
conversation on a subscription, and five minutes in a subagent or on an API key.
The first request after the cache expires pays the full price again, and the old
task still takes room in the window.

The second cost is the model's attention. [Anthropic's guide to context
engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)
calls the effect context rot: "as the number of tokens in the context window
increases, the model's ability to accurately recall information from that
context decreases." [Chroma](https://www.trychroma.com/research/context-rot)
tested 18 models in a technical report of July 2025 and found that performance
became less reliable as the input got longer. Newer models still show the
effect. In [a study of May 2026](https://arxiv.org/html/2605.12366v1), Opus 4.6,
GPT 5.4 and Gemini 3.1 read logs of a coding agent's work and looked for a
dangerous action. With 800,000 tokens of harmless work logged before that
action, they missed it 2 to 30 times more often than without it. [Codex's
documentation](https://learn.chatgpt.com/docs/agent-configuration/subagents)
describes the same effect in a long chat.

## A subagent works in a context of its own

A subagent is a second agent that the main agent hands a task to, and it
normally starts with a context of its own. It suits a side task that would flood
the main conversation with search results, logs or file contents you will not
refer to again: the subagent does that work in its own context and
[returns only the summary](https://code.claude.com/docs/en/sub-agents).

{% figure "context-subagent", "wide" %}

Codex's documentation names two effects of a flooded main chat: the context rot
described above and context pollution, where useful information gets buried
under noisy intermediate output.

A subagent saves room in the main context, not tokens. The reading still
happens, only in another context, and every subagent in Claude Code sends
requests of its own that count against the same usage as the main conversation.
The total can be higher than doing the work in one session, because a fresh
subagent first has to gather context the main conversation already had. That can
cost time too. [Anthropic measured the same trade-off in its own multi-agent
research system](https://www.anthropic.com/research/multi-agent-research-system)
in June 2025: in its data, agents used about four times as many tokens as chat
interactions, and multi-agent systems about fifteen times as many. Those are
figures for that system, not a rule for coding agents. [A study of October
2026](https://arxiv.org/html/2610.10263v1) measured coding agents and compared
each with itself. On 354 programming tasks, Codex, Claude Code and Kimi Code
used on average 1.4 to 3.3 times as many tokens when they could start parallel
subagents as when they could not. The share of tasks they solved moved between
11.9 percentage points down and 2.3 up, and the gains came on the long tasks.

VS Code's documentation adds a caution in one sentence: "Context isolation is
not code isolation." A separate context does not by itself limit what the
subagent can change, so what it may touch depends on the permissions it runs
under, the subject of
[Set the limits in advance](/blog/set-the-limits-in-advance/).

## The harness summarises the context before it is full

A full context does not end the session. Before that point the harness replaces
the older conversation with a summary, which is called compaction. Claude Code
does it automatically as you approach a set size, the [auto-compact
window](https://code.claude.com/docs/en/model-config#compaction-near-400k-on-a-1m-model),
by default near 400,000 tokens on current models with a 1,000,000-token window.
VS Code automatically compacts older parts of the conversation into a summary
and Codex also compacts chats automatically, as [its best-practices
guide](https://learn.chatgpt.com/guides/best-practices) says. The summary can
leave things out: VS Code says that compaction makes room for new information,
but that details from earlier messages might be "summarized or omitted".
Anthropic's guide warns that overly aggressive compaction can lose "subtle but
critical context whose importance only becomes apparent later".

{% figure "context-compaction", "wide" %}

After compaction in Claude Code, most start-up content reloads automatically,
and the agent gets the paths of up to five of the files it has read or edited,
the ones modified most recently, so that it can read them again. Skills used in
the session come back too, within a size limit. The rest of the conversation is
in the summary, or gone. Rules that apply only to certain files, and CLAUDE.md
files in subfolders, load only when the agent touches a matching file, so
compaction can summarise them away until the agent touches such a file again. A
rule that must persist belongs in the project's top-level CLAUDE.md.

Claude Code can also [compact a conversation you have stepped away
from](https://code.claude.com/docs/en/settings-reference#idlecompaction). On a
subscription it does so by default when the conversation holds 200,000 tokens or
more and about an hour has passed since the last request, provided the session
is still open and the computer is awake. It happens just before the cache
expires, so your next message sends the summary instead of the whole
conversation. A shorter conversation is left as it is, and the first message
after the hour sends all of it again at the full price. [A task scheduled in the
session](https://code.claude.com/docs/en/costs) also sends the full context each
time it runs, even while you are away.

## Two real tasks show how the context grows

On 29 December 2026 we gave Claude Code (version 2.1.358, model Opus 5.6) two
small tasks in the code of [Gaimer](https://github.com/addable-labs/gaimer), an
open-source app of ours that makes small games from a description. To repeat it
you need Git and Claude Code; the [quickstart](https://code.claude.com/docs/en/quickstart) shows how to
install Claude Code and sign in. Then run this in a terminal:

```text
git clone https://github.com/addable-labs/gaimer
cd gaimer
claude
```

Choose Yes if it asks whether you trust the folder. The command `/context` shows
how many tokens are in use and what they went to. Run it before the first task
and again after each one.

The first task:

```text
When there are no games yet, the game list is empty and says nothing.
Show the text "No games yet. Describe one below." there, and add a
test for it.
```

The second task has nothing to do with the first:

```text
In the box where you describe a game, change "Describe your game..."
to "What do you want to play?", and update the tests that check the
old text.
```

If the agent asks before changing a file, select Yes to approve. We ran the
second task in two ways: straight after the first in the same session, and in a
new session. Then we repeated it all twice. A script gave the prompts, with no
personal settings loaded, and let the agent change files but not run the tests.
If it runs them, their output adds to the context. This is how
many tokens the context held:

| When | Run 1 | Run 2 | Run 3 |
| --- | --- | --- | --- |
| New session, before the first prompt | 17,900 | 17,900 | 17,900 |
| After the first task | 41,300 | 46,400 | 35,700 |
| After the second task, in the same session | 45,000 | 52,400 | 40,800 |
| After the second task, in a new session instead | 24,800 | 24,300 | 23,700 |

One small task doubled the context or more, because the agent read files to find
out what to change. The numbers differ between the runs because the agent chose
for itself what to read.

Whatever the first task had read was sent again with every request of the
second. In the second run those requests added up to 251,000 tokens in the old
session and 133,000 in the new one. The old session sent more in the first run
too. In the third it sent slightly less, 117,000 against 130,000, because it
needed fewer requests.

The old session was still cheaper each time, for example $0.09 against $0.16 in
the first run at Anthropic's list prices, because nearly all of what it sent
again was read from the cache. After an hour's break the cache is gone, and the
next request processes the whole conversation at the full price.

To start fresh in the same window, run `/clear`. The count falls back to about
where it began, and your file changes stay. CLAUDE.md and the other start-up
content load again.

The other two harnesses have the same steps under other names:

| Step | [Claude Code](https://code.claude.com/docs/en/commands) | [Codex (terminal)](https://learn.chatgpt.com/docs/developer-commands?surface=cli) | [GitHub Copilot in VS Code](https://code.visualstudio.com/docs/agents/run/sessions/manage-sessions) |
| --- | --- | --- | --- |
| Check how full the context is | `/context` | `/status`, which shows the remaining context capacity | the context window control in the chat input, with token counts when you hover over it |
| Start fresh | `/clear` | `/new` | `/clear` in the Chat view, or a new session |
| Have it summarised and keep working | `/compact` | `/compact` | `/compact` |

None of the pages linked here says at what fill level you should clear or
compact yourself. Besides a change of task, Claude Code's best-practices page
gives another signal for starting fresh: after two failed corrections, run
`/clear` and write a better prompt instead of a third. In Claude Code `/resume`
brings a cleared conversation back.

## What has changed since 2025

In 2025 the window was something to ration. The advice was to keep it from
filling up, and to send reading to subagents so that it lasted longer. [Claude
Code's best-practices page](https://code.claude.com/docs/en/best-practices) now
lists both as old advice. In Claude Code most current models have a
1,000,000-token window and compaction happens on its own, so a full window is
rare there. [Claude Code's changelog](https://code.claude.com/docs/en/changelog)
shows the steps on the way:

| When | What changed in Claude Code |
| --- | --- |
| By April 2025 | Compaction happens automatically |
| July and August 2025 | You can create your own subagents, and `/context` shows what fills the window |
| January 2026 | Long descriptions of MCP actions load only when the agent looks for them |
| March 2026 | Opus 4.6 gets a 1,000,000-token window by default on the Max, Team and Enterprise plans |
| October 2026 | A long conversation that is left idle is compacted before its cache expires |
| December 2026 | Compaction starts near 400,000 tokens on most current models with a 1,000,000-token window |

VS Code moved the same way in early 2026. [One
release](https://code.visualstudio.com/updates/v1_109) added an indicator of how
full the context is and subagents that run in parallel, and [the
next](https://code.visualstudio.com/updates/v1_110) let you start compaction
yourself.

So the large window is not there to be filled. Claude Code compacts long before
the limit because later requests are then smaller and long sessions use fewer
tokens. Clearing between tasks is still worth doing, because a focused context
gets you better answers and costs less. Four habits follow:

- A new session or a cleared conversation for each task. VS Code advises a new
  session for an unrelated task or a different project, and Codex one chat per
  coherent unit of work.
- Compaction with a focus: in Claude Code and VS Code, `/compact` takes
  instructions, for example `/compact focus on the auth bug fix`, so that before
  a long new task the summary keeps what you choose instead of what the harness
  would pick on its own.
- Large reads in a subagent, at the cost of extra tokens. Claude Code may start
  one by itself, or you can ask for it in your prompt, for example: use a
  subagent to read the logs and report what failed. The window rarely runs out
  any more, but subagents still help keep noisy output out of the main
  conversation.
- Short start-up files, as Claude Code's and Codex's guides both advise, since
  every request carries the instruction file. The article on the instruction
  file shows how.

## The factory plans its hand-offs instead of waiting for compaction

The factory behind this site has met the same problem. Its coordinating agent,
the mayor, works in sessions that each end at a hand-off: the session writes
down the state of its work, and a new session continues from there. In the
factory an agent cannot plan its own hand-off, because its session cannot see
its own context usage: the harness shows it in a footer rendered for humans
only. [Gas
City](https://github.com/gastownhall/gascity/blob/main/cmd/gc/context_inject.go),
the open-source program that runs the factory's agents, therefore has a
[hook](https://code.claude.com/docs/en/hooks-guide) (a command the harness runs
at set points) that checks how full the session is. It reads the token count
from the session's transcript, the saved record of the conversation, and stays
silent below an advisory level. Above that it tells the agent to plan for a
hand-off at a clean point, and above an urgent level to hand off now.

{% figure "context-handoff", "wide" %}

In automatic compaction the harness decides what survives, because it writes the
summary. In a planned hand-off the agent decides: it writes down what the next
session needs while it still can. Without the hook's warning, the code says,
agents run into compaction by default and lose "the deliberate wrap-up" that a
hand-off exists to provide. The hook's two levels are shares of the window that
Gas City assumes for the model, so that number has to be right. On 22 and 23
September 2026 Gas City assumed a window of 200,000 tokens and called a hand-off
at 160,000. From 24 September the factory set the window to 1,000,000 tokens and
the hand-off to 30% of it, 300,000 tokens. [A study of the mayor's
context](/blog/what-the-mayors-context-costs/) found that hand-offs fell from
1.46 to 0.18 per delivered task, at the price of longer requests on average. The
study counts tokens, requests and hand-offs. It has no measure of whether the
work got worse once hand-offs came later.

## How two practitioners choose what to carry over

Matt Pocock, who publishes a set of agent skills, has a similar idea for people:
decide at the end of each phase what carries over. In Pocock's words, a phase is
"a chunk of work inside a session", such as the implementation, and a phase
boundary is "the gap between two phases". [Pocock's rules for phase
boundaries](https://github.com/mattpocock/skills/blob/main/skills/engineering/ask-matt/PHASE-BOUNDARIES.md)
say not to compact mid-phase, because that makes the agent lose the thread, and
to carry on or split the work that is left into subagents. The same rules give a
number: one reason to continue in the same session is that the context stays
below about 150,000 tokens with the next phase included. [Pocock's notes on
hand-offs](https://github.com/mattpocock/skills/blob/main/docs/productivity/handoff.md)
compare options at a phase boundary, among them `/compact`, which "preserves
your intent", `/clear`, which "preserves nothing", and `/handoff`, which
"preserves the work's ability to move". The figure shows the order in which the
rules ask.

{% figure "context-choices", "wide" %}

In July 2025
[Armin Ronacher](https://lucumr.pocoo.org/2025/7/30/things-that-didnt-work/)
wrote that although subagents should preserve context better, starting new
sessions and writing thoughts to Markdown files often gave better results.
Anthropic's guide calls saving notes outside the context window structured
note-taking: the agent does it regularly.

## Where to start

The habit to start with is the one the documentation of all three gives: one
task, one session. The other three habits can follow once that one is in place.
If the work spans many sessions, write down the state before you end one and
start the next from that note, as the factory's mayor does at each hand-off.

When one task is long enough to fill a session by itself, let the main agent
delegate. Ask it to hand the wide searches, the test runs and the log reading to
subagents and to keep only their reports. Its own context then stays free for
the plan and the decisions. It costs more tokens in total, so save it for long
work.