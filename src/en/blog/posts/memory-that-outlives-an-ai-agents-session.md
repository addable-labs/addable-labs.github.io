---
title: Memory that outlives an AI agent's session, and security considerations
description: "How Claude Code, GitHub Copilot and Codex save what an agent learns in December 2026, what carries over to the next session, the next computer and the next GitHub runner, what can go wrong when a team shares it, and security considerations."
image: cover.png                 # a 1200 × 630 PNG in the article's media directory
imageAlt: "Two tall bars, the context windows of two sessions, stand on one floor with a drawer of cards between them: the store. The first session is over, its outline dashed and its grey, green and white layers faded. A dotted green line runs from it to one lit card in the drawer, the note it wrote, and goes on into the second bar, which is almost empty: at its foot, the thin grey start-up layer holds the same note, lit."
date: 2026-12-29
category: ai-journey             # app-development | ai-journey
translationKey: memory-that-outlives-an-ai-agents-session
draft: false                     # published — set true to keep it out of the public build (see README)
aiGenerated: true                # AI produced this text
humanReviewed: true              # a person has read it
---

An AI coding agent is a language model with a program around it. The program is
called the harness, and Claude Code is one example. A session ends and its
context goes with it:
[each Claude Code session begins with a fresh context window](https://code.claude.com/docs/en/memory),
the amount of text the model can read in one request. Whatever the next session
should know has to be written down where the harness will load it.

Where do you write it down, and can you trust it? In short, rules the
team relies on belong in a committed file, one saved in the repository's version
history, that people review like code: the instruction file, CLAUDE.md in Claude
Code. What an agent saves for
itself is a memory aid, which can be old or wrong and usually stays on one
computer. And what many agents read can go stale or be planted with hostile
text. If you work alone, use your agent's built-in memory (in Codex you have to
turn it on), read now and then what it has saved, with the steps at the end, and
put a rule you need followed in the instruction file.

[What fills an AI agent's context](/blog/what-fills-an-ai-agents-context/)
covers what is in the window during a session. This article covers what is kept
outside it in three harnesses, Claude Code, Codex and GitHub Copilot: who writes
it, where it is stored, who can read it, what can go wrong in a team and what to
consider for security. We checked the facts in December 2026.

## A saved note and where it goes

On 29 December 2026 we gave Claude Code (version 2.1.358, model Opus 5.6) this
prompt in the folder of [Gaimer](https://github.com/addable-labs/gaimer), an open-source
app of ours that makes small games from a description and keeps them in a list:

```text
Please remember that this computer is slow, so ask me before you
build the desktop app on it.
```

Claude saved it in [auto memory](https://code.claude.com/docs/en/memory): a
Markdown file in a folder under your home folder, and a line about it in an
index called `MEMORY.md`. This is the index line and the note, in Claude's own
words, with some metadata left out and the long lines broken:

```text
- [Ask before desktop build](ask-before-desktop-build.md) — this
  computer is slow; ask before building the desktop app on it
```

```text
---
name: ask-before-desktop-build
description: "Ask the user before building the desktop app on this
  computer, because the machine is slow"
---

Ask the user before building the desktop app on this computer.

**Why:** The user said (2026-12-29) that this computer is slow.

**How to apply:** Before running anything that builds the desktop app
locally, including as a side effect of a run, test or packaging
command, stop and ask. The request covered the desktop app build only,
not other commands.
```

Claude added the part about other commands itself. Then we started a new session
and asked:

```text
How should I check a change to the game list on this computer
before I commit it?
```

One answer began: "Use the unit tests, plus a quick look in the browser if the
change is visual. Neither builds the desktop app, which matters because this
computer is slow." A script gave the prompts. We did this three times, and
each new session had read the note.

The next session loads the index line and reads the note when it needs it: the
first 200 lines or 25 KB of the index load at the start, and Claude Code does
not load the other files at startup. What is loaded at
the start takes up part of the context window in every request.

{% figure "memory-written-and-loaded", "wide" %}

On a colleague's computer there is no such note: Claude Code's auto memory stays
on your computer, and a cloud session, where Claude Code runs away from your
computer, starts from a fresh clone, a new copy, of the repository. A new
GitHub-hosted runner, the machine that runs a job in GitHub Actions, GitHub's
automation, is empty when the job starts. For this note that is right, because
it is about one computer.

The note is a reminder and not a rule. Claude Code no longer presents the index
to Claude as instructions it must follow exactly, and
[its changelog](https://code.claude.com/docs/en/changelog) says to put strict
rules in CLAUDE.md. That file is committed and reaches the whole team. For rules
of your own in one project there is `CLAUDE.local.md`, which you do not commit.

## The three harnesses differ in who writes a memory and who can read it

Copilot keeps two kinds of memory, repository facts, which are shared with your
collaborators, and preferences, which follow you between repositories, so some
cells have two parts.

| | Claude Code (auto memory) | Codex (memories) | GitHub Copilot (Copilot Memory) |
| --- | --- | --- | --- |
| Who writes it | Claude, during the session | Codex, in the background, from earlier chats | Copilot, while it works |
| Where it lives | A folder on your computer | A folder on your computer, under `~/.codex` | GitHub's cloud |
| Who can read it | You, and Claude in that repository on that computer | You, and Codex on that computer | Facts: people with read access to the repository who may use its memories. Preferences: you, and anyone who can view a shared session in which one appears (on Business and Enterprise, an administrator can also view and export them) |
| Reaches a runner | No | No | Yes: the cloud agent, Copilot working on a task away from your computer, and code review, Copilot reviewing a pull request. A scripted run of Copilot's command line needs `--enable-memory` |
| On or off by default | On in local sessions | Off | Facts: on unless an owner restricts them. Preferences: on for Pro, Pro+ and Max, off for Business and Enterprise until an owner turns them on |
| How old entries go away | They do not expire; you or Claude delete them | An entry unused for 30 days is left out when Codex rebuilds its memory files (the number is a setting) | 90 days after they were made or last upvoted (an owner can set 7 to 180 days for facts); those voted down often enough are no longer used |

Claude Code has two things that carry knowledge across sessions: CLAUDE.md
files, which you write, and auto memory, which Claude writes itself from your
corrections and preferences. In auto memory it saves notes of four kinds: about
you; about the corrections you give it; about ongoing work and decisions; and
about where to find information outside the project.

Copilot creates memories itself,
[as a byproduct of working with you](https://docs.github.com/en/copilot/concepts/prompting-and-context/copilot-memory).
Each repository fact is stored with citations, references to the code that
supports it, which Copilot checks against the current branch before using the
fact. It upvotes a memory it finds still valid and downvotes one it finds wrong
or outdated, and upvoted memories are more likely to be sent to the model.

Codex generates memory from earlier chats instead of writing it during them, in
the background, once a chat has been idle long enough.

## Rules belong in the file and memory is for recall

Rules go in the instruction file and reminders in memory because of who has
checked the text. A person writes the instruction file, described in
[The instruction file, the first thing an AI agent reads](/blog/the-instruction-file/),
and a colleague can review it in a pull request, where a change is read before
it is merged. An agent writes the memory, and nobody has to have read it.

The harnesses' own pages agree. OpenAI says to treat memories as "a
helpful recall layer, not as the only source for rules that must always apply",
GitHub says to state important rules, such as a security requirement or a
mandatory review step, in custom instructions, Copilot's version of the
instruction file, and Claude Code's page uses CLAUDE.md files to guide Claude's
behaviour and auto memory to let Claude learn from your corrections.

{% figure "memory-file-or-memory" %}

A fact that has proved stable and useful to the team can move from the agent's
notes to the file. Check it against the code and configuration, put it in the
project's instruction file, review that change as you review any other and
remove the local copy, so that no stale or conflicting one is left.

Work in flight, a task that is not finished, belongs in neither, though Claude
Code may save notes about it. Matt Pocock's
[hand-off guide](https://github.com/mattpocock/skills/blob/main/docs/productivity/handoff.md)
puts the line this way: "If you keep re-explaining a fact, it belongs in
`CLAUDE.md`. A half-finished task belongs in a handoff." "What fills an AI
agent's context" covers the hand-off, the notes one session writes down for the
next.

## What a team shares is what it commits

A colleague's computer and a runner both start from the repository and not from
your home folder, the rule that
[Where the AI agent runs and who starts it](/blog/where-the-agent-runs/)
describes for a cloud run. Claude Code's project CLAUDE.md is shared with the
team through version control; its auto memory is not.

Copilot is an exception, by design, because GitHub keeps its repository facts.
So is a Claude Code Project, a public beta in which cloud sessions share a
memory of their own. In the code editor VS Code an experimental option stores Copilot's
memories in a file in the project folder, `.github/copilot-memories.jsonl`, which can
end up in commits, among them the agent's own, and to which the cloud-memory
settings and policies on GitHub do not apply.

{% figure "memory-where-it-lives" %}

A memory in a home folder reaches only the computer it sits on, a committed file
reaches every computer and runner, and a vendor's store reaches the accounts the
vendor lets in.

## A GitHub-hosted runner starts empty

A note the agent writes during a job is gone when the job ends, unless the job
pushes it in a commit, uploads it as an artifact or caches it. A new
GitHub-hosted runner is empty when the job starts:
[each one is a new virtual machine](https://docs.github.com/en/actions/concepts/runners/github-hosted-runners),
a computer simulated on GitHub's servers (the smallest kind, with a single CPU,
is an exception), and
[jobs start in a clean runner image](https://docs.github.com/en/actions/concepts/workflows-and-actions/dependency-caching).
Claude Code's GitHub Action relies on the committed file:
[its documentation](https://code.claude.com/docs/en/github-actions) says to
create a CLAUDE.md file in the repository root and keep it concise, since Claude
reads it on every run.

{% figure "memory-runner-starts-empty", "wide" %}

A commit can be reviewed like any change and is there for the next run. An
artifact holds files from a job that you want to use or view after the run. A
cache holds files that are expensive to regenerate, and GitHub says a job should
always be able to regenerate them. A cache is a poor place to keep a memory: any
run that can read it restores its contents as they are, so restored files are
untrusted input, no secrets belong in a cache and a poisoned cache can lead to
code execution in trusted workflows.

## What can go wrong in a memory that many agents read

A note in one person's folder affects that person's sessions. A fact in a shared
memory, or in a file the whole team commits, affects every session that reads
it, and what loads at the start, such as an instruction file or a memory index,
is there before anyone has asked anything.
[MCP, how an AI agent reaches other systems](/blog/mcp-reaching-your-systems/)
explains prompt injection: text the agent reads can contain instructions that it
follows as if you had written them. A memory can carry one such text from
session to session.

### Who can write to a shared memory

Copilot's cloud agent and code review store a memory without asking you; the
Copilot app and interactive sessions in Copilot's command line can ask you to
approve it first. In Copilot, repository facts are created only when Copilot
works in a repository where the user has write access, and they can be captured
from pull requests that were closed without merging. Copilot is told to check
them against the current codebase, though that does not guarantee that it
recognises every outdated fact. GitHub's documentation does not say that text
from an outside contributor's pull request is kept out.

### Hidden instructions can be written into an agent's memory

An instruction hidden in a document can end up in an agent's memory and do harm
several sessions later. [A preprint](https://arxiv.org/html/2609.13889v1), a
study not yet reviewed by other researchers, posted in September 2026, tests
this on Claude Code. The method hides instructions in ordinary external sources
such as text, images and PDF files, so that the agent writes them to its
persistent memory and they are triggered in a later session. In a simulated
workspace of email, calendar, shared documents and forms, Claude Code ran on
three language models, none of them Anthropic's, and the study does not say how
other models would do. On average the instructions reached memory in 66.9% of
the attempts, and in 81.7% of the cross-session tests they led to a leak of
private data in a later session.

The authors also tested one defence written into the prompt, which reduced
memory injection in many settings but gave limited protection once the memory
had been poisoned. What stops a poisoned instruction whatever the model decides
is a limit outside the model. A deny rule that stops Claude Code's
file tools from editing a `migrations/` folder is
[enforced by the harness, not by the model](https://code.claude.com/docs/en/permissions).
[Set the limits in advance](/blog/set-the-limits-in-advance/) shows how to set
one and how to close the gap it leaves. A memory makes such limits matter more, because
one stored entry can reach every later session.

{% figure "memory-poisoned-entry", "wide" %}

[GitHub's engineering post](https://github.blog/ai-and-ml/github-copilot/building-an-agentic-memory-system-for-github-copilot/)
names outdated, incorrect and even maliciously injected memories as its biggest
concern. In its test it seeded repositories with adversarial memories: facts
that contradicted the codebase, with citations pointing to irrelevant or
nonexistent code. Across all test cases its agents consistently verified
citations, discovered contradictions and updated the incorrect memories. That is GitHub's own
evaluation, with memories whose citations did not support them.

### A secret travels with the memory

A memory is text that the agent writes and that other people can often read, so
a secret that lands in one travels with it. GitHub rejects a memory in which it
detects a secret such as an access token, key or credential. Codex redacts
secrets from generated memory fields, though its documentation still advises
reviewing the files before you share the Codex home directory.

### Stale facts

The quieter risk is a fact that was true when it was written. The factory behind
this site, a group of AI agents that build it, ran into it in September 2026. In
[A study of the mayor's context](/blog/what-the-mayors-context-costs/), which
looks at the agent that coordinates the others and is called the mayor, a notes log that had become too
long to read whole was mostly skipped by new sessions, which took old facts as
current. Pocock's
[dictionary](https://www.aihero.dev/ai-coding-dictionary/memory-system) states
the general case: a fact recorded in March is loaded with equal confidence in
June, after the project has moved on, and a memory system needs pruning,
removing what is out of date, the same way an instruction file does.

Claude Code reminds the agent, when
`MEMORY.md` nears its limit, to keep one line per entry and to merge or drop
stale entries, and it records when each memory was written so that the age of a
fact is visible.

## Five setups and what each costs to maintain

The first three setups are the vendors' own. The last two are open-source
projects, described here as they described themselves in December 2026.
Start with the committed file, and add a shared store only when someone owns it.

{% figure "memory-five-setups", "wide" %}

| Setup | Who it reaches | Cost | Upkeep | Main risk | Choose it when |
| --- | --- | --- | --- | --- | --- |
| The committed file | Every computer and runner that checks out the repository | No service; people's time | Someone keeps it true and short | A long file is followed less closely | A rule must reach everyone who works on the project |
| A vendor's cloud memory (Copilot Memory) | The accounts GitHub lets in, whichever Copilot agent they talk to, the cloud agent among them | A paid Copilot plan; memories count towards token use, the text the model reads | None from you, GitHub says | The cloud agent and code review store a fact without asking you | You already use Copilot and want repository detail to build up by itself |
| A memory in each home folder | One computer | No fee of its own | You delete what is old; Codex leaves out unused entries | It goes stale and nobody else sees it | The notes are recall for your own work |
| A memory server | Every agent that connects to it | A service to trust; basic-memory is free to run yourself and its hosted plans start at $19 a month; Mem0 needs a language model | Someone has to own the store and prune it | A wrong or planted entry reaches every agent that reads it | Several agents need the same recall and someone owns it |
| A shared task tracker | Every agent that uses it | A database that syncs through a server that holds the repository | Keeping both healthy | It holds live state, not recall | Several agents must see who has claimed what |

### The committed file

A long file is followed less closely, as
[The instruction file, the first thing an AI agent reads](/blog/the-instruction-file/)
describes. Claude Code offers
[`/doctor prompt-audit`](https://code.claude.com/docs/en/memory), which looks
for instructions written for older models, references to files or commands that
do not exist and files that contradict each other.

### A vendor's cloud memory

 GitHub's
engineering post of January 2026 reports a gain when it compared agents with and
without memories: for what it calls the coding agent, pull request merge rates
rose from 83% without them to 90% with them, 7 percentage points. Those are
GitHub's own figures.

### A memory server

A memory server is an MCP (Model Context Protocol) server: a program the agent
calls to read and write memories in a store that several agents can share.
Connecting one is the trust decision that "MCP, how an AI agent reaches other
systems" describes. Unlike a memory file, nothing loads it at the start: the
agent has to call it, or a start-up hook you add, a command that runs when a
session starts, has to read from it.

The
[reference server](https://github.com/modelcontextprotocol/servers/tree/main/src/memory)
of the Model Context Protocol project keeps a knowledge graph, a web of linked
notes, in one local file, so there is nothing to host; the repository calls its
servers reference implementations and not production-ready solutions.
[basic-memory](https://github.com/basicmachines-co/basic-memory) keeps notes as Markdown files that people and models both read and write. [Mem0](https://github.com/mem0ai/mem0) requires a language
model to function, and memories accumulate and nothing is overwritten, which
leaves the pruning to you.

### A shared task tracker

The factory behind this site keeps its shared state in
[Beads](https://github.com/gastownhall/beads), an open-source tracker whose
README calls it "a persistent, structured memory for coding agents": a graph of
tasks with dependencies in a version-controlled database. As
[Why we run an agent-run software factory](/blog/why-we-run-an-agent-run-factory/)
describes, an agent claims a task (the tracker calls it a bead), works, writes
down what it did and closes it; if its session dies halfway, the task stays open
for the next one.

## What to do first

Repeat our example: save the note, see a new session use it and have it removed.
The steps use Claude Code; the table after them gives the other two harnesses.

1. In a terminal, copy Gaimer's code and start Claude Code in it. If it asks
   whether you trust the folder, choose Yes.

   ```text
   git clone https://github.com/addable-labs/gaimer
   cd gaimer
   claude
   ```

2. Give it this prompt:

   ```text
   Please remember that this computer is slow, so ask me before
   you build the desktop app on it.
   ```

   Claude answers that it has saved the note.

3. Open the memory screen:

   ```text
   /memory
   ```

   You see whether auto memory is on, where project instructions (CLAUDE.md) and your own belong and, if it is offered, an
   "Open auto-memory folder" option. Choose it to open the folder with the notes:
   `MEMORY.md` is the index, and there is one file for each note. Press Esc to
   leave the screen.

4. Start a new session in the same window:

   ```text
   /clear
   ```

   Then ask:

   ```text
   How should I check a change to the game list on this computer
   before I commit it?
   ```

   The answer should take the slow computer into account.

5. Have the note removed:

   ```text
   Please forget the note about asking before you build the
   desktop app.
   ```

   If Claude asks before it deletes, approve. In our three runs it deleted both
   the file and its line in the index. If
   you delete a note's file yourself, delete its line too: otherwise the next
   session still loads the line.

6. If you do not want auto memory, run `/memory` again and choose its row to turn
   it off.

| | [Codex](https://learn.chatgpt.com/docs/customization/memories) | [GitHub Copilot](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/copilot-memory/manage-as-administrator) |
| --- | --- | --- |
| Where to look | The folders `~/.codex/memories_v2/` and `~/.codex/memories/`; you may have one or both | The repository's main page on GitHub, then Settings, then Copilot > Memory; your own preferences are under your profile picture, then Copilot settings, then Memory |
| A wrong entry | The files are generated, and the documentation says not to rely on editing them by hand; the desktop app can delete them all, and Computer History with them | Delete the fact with the bin icon; you need write access to the repository |

Before a shared store such as a memory server is connected, decide who
may write to it, who reads it and how an entry is deleted. The defaults differ
between the harnesses and between Copilot's plans, so check the current settings
before relying on one.
