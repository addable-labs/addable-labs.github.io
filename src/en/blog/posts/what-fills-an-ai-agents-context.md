---
title: What fills an AI agent's context
description: "Why an AI agent can get worse and dearer in a long session, and what you can do about it. What a coding agent sends the model with every request, what a subagent keeps out of the context and what compaction loses, as three coding tools described it in December 2026, with the factory behind this site as the worked example."
image: cover.png                 # a 1200 × 630 PNG in the article's media directory
imageAlt: "A tall bar, the context window, with a dashed line for its top, fills from the bottom in layers. A thin grey start-up layer of four bands sits at the foot. A green, an orange and a white layer sit on top of it, and a faint green layer is on its way in. Beside it stands a small empty bar, a subagent's own context."
date: 2026-11-21
category: ai-journey             # app-development | ai-journey
translationKey: what-fills-an-ai-agents-context
draft: true                      # a draft — set false to publish it (see README)
aiGenerated: true                # AI produced this text
humanReviewed: false             # nobody has read it yet
---

The longer an AI coding agent works in one session, the more its answers can
cost and the worse they can get. The reason is how the tool talks to the
language model behind it, which does not remember your conversation from one
message to the next. Each time the tool asks the model what to do, it sends
along everything the model should see: the instructions, the files it has read,
the output of the commands it has run and the conversation so far. That bundle
is the context, and in a long session it keeps growing.

A [session](https://code.claude.com/docs/en/sessions) is one conversation with
the tool, and one that has collected several unrelated tasks sends all of them
with every request. If you pay for the tool, a fresh session for each task is
the habit that keeps the bundle small.

This article follows one session from its first prompt to the point where the
tool has to summarise it, and shows how to watch that in your own session. The
documentation is that of three coding tools, Claude Code, Codex and GitHub
Copilot in VS Code, as it stood in December 2026. The worked example is the
factory behind this site, described in
[Why we run an agent-run software factory](/blog/why-we-run-an-agent-run-factory/).
What an agent keeps from one session to the next is memory, a separate subject
for a later article.

## The context holds more than your conversation

Everything the agent knows about your session counts against one limit, the
[context window](https://code.claude.com/docs/en/context-window). In Claude Code
it holds your instructions, the files the agent reads, its own responses and
content that never appears in your terminal, such as the tool's own
instructions.
[VS Code's documentation](https://code.visualstudio.com/docs/agents/concepts/context)
defines the window as the maximum amount of information a language model can
process in one request. It is measured in
[tokens](https://platform.claude.com/docs/en/about-claude/glossary), the units
of text a model works in, often a word or part of a word.

## Part of the context is there before you type

Before the first prompt, Claude Code loads CLAUDE.md (the instruction file you
write), [auto memory](https://code.claude.com/docs/en/memory) (notes the tool
writes itself), MCP tool names and skill descriptions. The instruction file,
skills and MCP servers each have an article on this site:
[The instruction file, the first thing an AI agent reads](/blog/the-instruction-file/),
[Skills, for work that must be done the same way every time](/blog/skills-for-repeatable-work/)
and
[MCP, how an AI agent reaches other systems](/blog/mcp-reaching-your-systems/).
The tool's own instructions come before all of them, as described in
[From AI chat to agentic work](/blog/what-makes-a-chat-an-ai-agent/).

{% figure "context-before-you-type" %}

Every later request carries this layer too. The part that comes from your own
setup is the part you control, and a longer instruction file or more connected
servers make the layer thicker for the rest of the session.

## Every step adds to the context, and every request sends all of it

Files, the output of commands and the model's own answers pile up in layers as
the agent works, and the layers of an old task stay when a new one begins.
Claude Code's context-window page says that each file read adds to the context.
Its example session uses illustrative token counts that vary with the size of
your CLAUDE.md, your MCP servers and your files, so the figures here show
relative sizes only.

{% figure "context-as-it-fills", "wide" %}

What stays is sent again.
[Claude Code's best-practices page](https://code.claude.com/docs/en/best-practices)
puts it this way: "Every request sends the whole conversation, so a session
that's collected three unrelated tasks re-reads all three on every turn of the
fourth." An old task therefore costs tokens in every later request, whether or
not it matters to the new one.
[Prompt caching](https://code.claude.com/docs/en/prompt-caching), which lets the
tool reuse what the model has already processed, discounts that repeat while the
cache is warm. The full price returns once the cache expires, and the old task
still takes room in the window.

The second cost is the model's attention.
[Anthropic's guide to context engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)
calls the effect context rot: "as the number of tokens in the context window
increases, the model's ability to accurately recall information from that
context decreases." [Chroma](https://www.trychroma.com/research/context-rot)
tested 18 models in a technical report of July 2025 and found that performance
became less reliable as the input got longer. The models are from 2025, so the
size of the effect today is a question for newer tests, but the direction is the
one the tools' documentation describes. Anthropic's guide concludes that the aim
is the smallest set of tokens that most raise the likelihood of the outcome you
want.

## A subagent works in a context of its own

A subagent is a second agent that the main agent hands a task to, and it starts
with a context of its own. It suits a side task that would flood the main
conversation with search results, logs or file contents you will not refer to
again: the subagent does that work in its own context and
[returns only the summary](https://code.claude.com/docs/en/sub-agents).

{% figure "context-subagent", "wide" %}

[Codex's documentation](https://learn.chatgpt.com/docs/agent-configuration/subagents)
names two effects of a flooded main chat: the context rot described above and
context pollution, where useful information gets buried under noisy intermediate
output.

A subagent saves room in the main context, not tokens. The reading still
happens, only in another context, and every subagent sends requests of its own
that count against the same usage as the main conversation. The total can be
higher than doing the work in one session, because a fresh subagent first has to
gather context the main conversation already had. That can cost time too.
[Anthropic measured the same trade-off in its own multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system)
in June 2025: in its data, agents used about four times as many tokens as chat
interactions, and multi-agent systems about fifteen times as many. Those are
figures for that system, not a rule for coding agents.

Two practitioners have their own words for a subagent's separate context.
[Simon Willison](https://simonwillison.net/2025/Oct/11/sub-agents/) describes a
subagent as a separate agent loop with a fresh token context, and
[Drew Breunig](https://www.dbreunig.com/2025/06/26/how-to-fix-your-context.html)
calls isolating contexts in their own threads "context quarantine".

VS Code's documentation draws the limit in one sentence: "Context isolation is
not code isolation." A separate context does not by itself limit what the
subagent can change, so what it may touch depends on the permissions it runs
under, the subject of
[Set the limits in advance](/blog/set-the-limits-in-advance/).

## When the context nears its limit, the tool summarises it

A full context does not end the session. Claude Code compacts automatically as
you approach its
[auto-compact window](https://code.claude.com/docs/en/model-config#compaction-near-400k-on-a-1m-model),
by default near 400,000 tokens on current models with a 1,000,000-token window.
VS Code automatically compacts older parts of the conversation into a summary
and Codex also compacts chats automatically, as
[its best-practices guide](https://learn.chatgpt.com/guides/best-practices)
says. The price is what the summary leaves out: VS Code says that compaction
makes room for new information, but that details from earlier messages might be
"summarized or omitted", and Anthropic's guide warns that overly aggressive
compaction can lose "subtle but critical context whose importance only becomes
apparent later".

{% figure "context-compaction", "wide" %}

After compaction, most start-up content reloads automatically, and the agent
gets the paths of up to five of the files it has read or edited, the ones
modified most recently, so that it can read them again. Skills used in the
session come back too, within a size limit. The rest of the conversation is in
the summary, or gone. Rules that apply only to certain files, and CLAUDE.md
files in subfolders, load only when the agent touches a matching file, so
compaction can summarise them away until it does so again. A rule that must
persist belongs in the project's top-level CLAUDE.md.

## You can watch the context grow in your own session

Try it on a real task, in whichever of the three tools you use.

1. Give the agent a task, for example finding out how sign-in works in your
   project, and let it finish.
2. Check how full the context is.
3. Give it an unrelated task in the same session, for example changing the label
   of a button, and check again. The number starts where the first task left it,
   and every request of the second task carries the first one's files and
   output.
4. Start fresh and check once more: the number falls back to the start-up layer.

The three tools have their own commands for checking, for starting fresh and for
summarising the session yourself when you want to keep going on the same task:

| Step | [Claude Code](https://code.claude.com/docs/en/commands) | [Codex (terminal)](https://learn.chatgpt.com/docs/developer-commands?surface=cli) | [GitHub Copilot in VS Code](https://code.visualstudio.com/docs/agents/run/sessions/manage-sessions) |
| --- | --- | --- | --- |
| Check how full the context is | `/context` | `/status` | the context window control in the chat input |
| Summarise it yourself and keep working | `/compact` | `/compact` | `/compact` |
| Start fresh | `/clear` | `/new` | `/clear` in the Chat view, or a new session |

Besides a change of task, Claude Code's best-practices page gives one more
signal for starting fresh: after two failed corrections, run `/clear` and write
a better prompt instead of a third. In Claude Code `/clear` is not final:
`/resume` brings the old conversation back.

## In December 2026 the three tools advise clearing between tasks

Most current models have a 1,000,000-token window and compaction happens on its
own, so a full window is rare. Claude Code's best-practices page lists managing
the window aggressively as old advice, but clearing between tasks is still worth
doing, because a focused context gets you better answers and costs less. Four
habits follow:

- A new session or a cleared conversation for each task. VS Code advises a new
  session for an unrelated task or a different project, and Codex one chat per
  coherent unit of work.
- Compaction with a focus: `/compact` with instructions before a long new task,
  so that the summary keeps what you choose instead of what the tool would pick
  on its own.
- Large reads in a subagent, as the subagent section describes, at the price of
  tokens.
- Short start-up files, since the instruction file is carried by every request,
  as Claude Code's and Codex's guides both say. The article on the instruction
  file shows how.

## Gas City plans the hand-off instead of waiting for compaction

The factory behind this site has met the same problem. Its coordinating agent,
the mayor, works in sessions that each end at a hand-off: the session writes
down the state of its work, and a new session continues from there. In the
factory an agent cannot plan its own hand-off, because its session cannot see
its own context usage: the footer that shows it is rendered for humans only.
[Gas City](https://github.com/gastownhall/gascity/blob/main/cmd/gc/context_inject.go),
the open-source tool that runs the factory's agents, therefore has a
[hook](https://code.claude.com/docs/en/hooks-guide) (a command the coding tool
runs at set points) that checks how full the session is. In the code's own words
the hook is "threshold-gated by design" and not "an always-on countdown". It
reads the token count from the session's transcript and stays silent below an
advisory level. Above that it tells the agent to "plan toward a clean handoff
point", and above an urgent level to "trigger the canonical handoff now".

{% figure "context-handoff", "wide" %}

The point is who decides what survives. In compaction the tool writes the
summary. In a planned hand-off the agent writes down what the next session needs
while it still can. Without such a signal, the code says, agents run into
compaction by default and lose "the deliberate wrap-up" that a hand-off exists
to provide. The hook's two levels are shares of the window that Gas City assumes
for the model, so that number has to be right. On 22 and 23 September 2026 Gas
City assumed a window of 200,000 tokens and called a hand-off at 160,000. From
24 September the factory set the window to 1,000,000 tokens and the hand-off to
30% of it.
[A study of the mayor's context](/blog/what-the-mayors-context-costs/) found
that hand-offs fell from 1.46 to 0.18 per task, at the price of a longer context
on every request. The study counts tokens, requests and hand-offs. It has no
measure of whether the work got worse at the later hand-off.

## Practitioners choose what survives at the end of each phase

Matt Pocock, who publishes a set of agent skills, has a similar idea for people:
decide at the end of each phase what carries over. A phase is a chunk of work
inside a session, such as the implementation or the QA, and a phase boundary is
the gap between two phases.
[Pocock's rules for phase boundaries](https://github.com/mattpocock/skills/blob/main/skills/engineering/ask-matt/PHASE-BOUNDARIES.md)
say not to compact mid-phase, because that makes the agent lose the thread:
continue, or split the work that is left into subagents.
[Pocock's notes on hand-offs](https://github.com/mattpocock/skills/blob/main/docs/productivity/handoff.md)
compare options at a phase boundary, among them `/compact`, which "preserves
your intent", `/clear`, which "preserves nothing", and `/handoff`, which
"preserves the work's ability to move". `/handoff` is one of Pocock's skills,
not a command built into the tool. These rules point the same way as Gas City's
hook.

In July 2025
[Armin Ronacher](https://lucumr.pocoo.org/2025/7/30/things-that-didnt-work/)
wrote that although subagents should preserve context better, starting new
sessions and writing thoughts to Markdown files often gave better results.
Anthropic's guide calls the technique structured note-taking: the agent
regularly saves notes outside the context window.

## Where to start

The habit to start with is the one all three tools' documentation gives: one
task, one session. The other three habits can follow once that one is in place.
If the work spans many sessions, write down the state at the end of each phase
and start the next session from that note, as Gas City's hook and Pocock's notes
do.
