---
title: Give each AI agent a job of its own
description: "An AI agent with one job and only the tools it needs is easier to review and to trust. The example here is a reviewer that may only read. This part shows how to write its description and what to do first. The third part of the series \"From AI chat to agentic work\"."
image: cover.png                 # a 1200 × 630 PNG in the article's media directory
imageAlt: An AI agent, a green circle, holds a short card with its job inside a dashed green frame around one folder of a project. Beside it lie a magnifying glass, its only tool, and the folder it works in. The project's other folders and files lie quiet around the frame.
date: 2026-10-31
category: ai-journey             # app-development | ai-journey
translationKey: agents-with-a-scope-each
draft: false                     # published — set true to keep it out of the public build (see README)
aiGenerated: true                # AI produced this text
humanReviewed: true              # a person has read it
---

An agent that writes the code, runs the tests and checks its own result is
marking its own work. This part is about handing a job to a second AI agent, one
with a single job and only the tools it needs. In
[The instruction file, the first thing an AI agent reads](/blog/the-instruction-file/),
the second part of this series, the first agent was given a short markdown file
to read at every start.

A second agent can cost more than doing it all with one. The agent you talk to,
the main agent, hands the job to a subagent, which does it and sends back a
summary. That adds model usage: in Claude Code a subagent's own requests
[count toward the same usage limits](https://code.claude.com/docs/en/sub-agents)
as your main conversation. The main agent writes the task and reads what comes
back. Since the subagent
[starts without the conversation so far](https://code.claude.com/docs/en/sub-agents#what-loads-at-startup),
it may have to read files that the main agent has already read. For a quick
lookup or a small edit a direct request is usually enough, as
[VS Code's documentation](https://code.visualstudio.com/docs/agents/run/subagents)
says. Handing over pays off for a job you repeat, such as having a finished
change reviewed.

## A reviewer that may only read

Back to the made-up web app from part 2. The developer asks the AI agent to add
a phone number to the sign-up form. The agent changes the form, adds a new
migration (a file that changes the database) for the column and runs the tests,
which pass.

The developer wants a second opinion before the change goes in. Asking the same
agent to review its own work is the weaker route: it has the whole conversation
in front of it, with every choice it made, so it reads its change through its
own reasoning and assumptions.

The other route is a separate reviewer, a subagent. It works in a context of its
own, the text it keeps in view: its instructions, the task it was given and what
it has read. Because it does not see the conversation, it reads the code as a
colleague who did not take part in writing it would. It does not share the main
agent's assumptions, but it does not know what the change is for, so your
request should name the change and its purpose.

In Claude Code the reviewer starts with
[the same instruction files as the main agent](https://code.claude.com/docs/en/sub-agents#what-loads-at-startup),
so the rules from part 2 reach it. In GitHub Copilot's command-line version they
[do not reach a subagent of your own by default](https://docs.github.com/en/copilot/concepts/customizations/custom-agents),
so put the rules it needs in its file.

The reviewer in the example has one job. It reads the changed files the main
agent names and writes its comments. It may not change a file, run a command or
reach any other system, so whatever it writes, the code stays as it was.

{% figure "agent-handover", "wide" %}

The reviewer can be wrong. On 29 December 2026 we ran this example in Claude
Code (version 2.1.358, model Opus 5.6), in a small sign-up app of ours. After
the prompt "Add an optional phone number to the sign-up form." the main agent
added the field, a migration and tests, ran the tests and called the reviewer by
itself, which found no problems. After "Use the reviewer subagent to review the
change in the sign-up form." the reviewer found several. A hand-written request
with the wrong kind of value in the phone field could crash the server. Some
tests were missing. The most serious problem was in our own code and not in the
change: a request with a number where the name should be stopped the server. We
have fixed that since.
[VS Code's documentation](https://code.visualstudio.com/docs/agents/run/subagents#_delegate-a-task)
tells you to check the file references and assumptions in what a subagent
returns before you go on with the work.

## What goes in the subagent's file

The reviewer is described in a file. Here it is in Claude Code, which serves as
the example. Codex and GitHub Copilot use other file names, shown further down.

```text
---
name: reviewer
description: Reviews a finished change in the web app for bugs and missing tests. Use it after the main agent has changed code and before the work is called done. It only reads and writes comments.
tools: Read, Grep, Glob
---

You review changes in this web app. Read the changed files and the tests
next to them.

Write your comments as a list, most serious first. For each one, give the
file, the line and what is wrong.
```

The part at the top, between the two lines of dashes, is the frontmatter, where
the subagent's settings live: you and the main agent call the subagent by its
`name`, the main agent reads its `description` to decide whether to hand a task
over, and the `tools` line lists the tools it may use. Below it come the
subagent's instructions, which it reads when it has been given a task.

{% figure "agent-file" %}

These four are enough to begin with. The model and the effort level can be set
too; see [Advanced](#advanced).

## Write the description for the main agent

The description should say what the subagent does and when to use it, as
[VS Code's documentation](https://code.visualstudio.com/docs/agents/reference/custom-agent-file-reference)
puts it. A description such as "Reviews code" says only the first. The one in
the example says what it reviews, when to use it and that it only reads. The
"when" is the part the main agent needs most: after code has changed and before
the work is called done.

## Give it only the tools the job needs

The reviewer
[cannot edit a file](https://code.claude.com/docs/en/best-practices) because its
`tools` line lists only `Read`, `Grep` and `Glob`, the tools for reading and
searching. In Claude Code that line is an allowlist: the subagent can use the
tools on it and no others. Leave the line out and the subagent gets all the
tools a subagent can have, including the ones that change files. In
[GitHub's custom agents](https://docs.github.com/en/copilot/reference/custom-agents-configuration)
it is the same: no `tools` line means all tools.

Claude Code's own code reviewer example also gives the subagent `Bash`, the tool
for running commands. But a command can
[do more than read](https://code.claude.com/docs/en/how-claude-code-works), so a
reviewer that must be read-only should not have it. The main agent should name
the changed files when it hands the task over.

The rule of thumb is to start with the fewest tools the job can be done with and
add one when the subagent turns out to need it. VS Code's documentation advises
you to
[match the tools to the task](https://code.visualstudio.com/docs/agent-customization/custom-agents#_write-effective-agent-instructions):
a reviewer that only reads code does not need tools for editing, the terminal or
handing work over. This is the principle of least privilege: give an agent only
the access its job needs.

A line in the instruction file from part 2 asks an agent to behave, while a tool
it does not have cannot be misused: the `tools` line is a limit outside the
model, of the kind part 1 described. Permissions are a separate setting, which
[part 7](#part-7) of the series comes back to.

## Claude Code, Codex and GitHub Copilot

We checked the facts in December 2026, and some of them may have changed since.
We ran only the Claude Code file, not the Codex and Copilot files below.

In **Claude Code** a subagent is a markdown file in `.claude/agents/` in the
project, or in `~/.claude/agents/` for all your projects.

In OpenAI's **Codex** a subagent is a
[TOML file](https://learn.chatgpt.com/docs/agent-configuration/subagents) in
`.codex/agents/`. TOML is a plain text format for settings. This file holds a
name, a description and the subagent's instructions, but no `tools` line. It can
narrow the subagent with settings: the documentation lists some, such as
`features.shell_tool`, that you set to `false` to reduce what a custom agent can
do. The line "Do not edit files" in the example below is a request, not a limit.

```text
name = "reviewer"
description = "Reviews a finished change in the web app for bugs and missing tests. Use it after the main agent has changed code and before the work is called done."
developer_instructions = """
You review changes in this web app. Do not edit files.
Read the changed files and the tests next to them.
Write your comments as a list, most serious first. For each one, give the
file, the line and what is wrong.
"""
```

**GitHub Copilot** reads agent files from `.github/agents/`, with names that end
in `.agent.md` or `.md`. The reviewer's file is
`.github/agents/reviewer.agent.md` and has this line in its frontmatter, which
[enables only the tools on the list](https://docs.github.com/en/copilot/reference/custom-agents-configuration#tools-processing):

```text
tools: ['read', 'search']
```

## When the main agent hands over by itself

In December 2026 Anthropic's
[prompting guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
says that its latest models hand work to subagents on their own. In our run on
29 December Claude Code called the reviewer without being asked, and in a run on
31 December it did not. In VS Code the main agent can decide to hand over
without being asked. Copilot's cloud agent on GitHub.com can pick a custom agent
on its own unless the agent's file switches that off. Codex on your own computer
hands over when you ask or when instructions such as the AGENTS.md say so.

The risk is too many hand-overs: Anthropic's guide warns that a model may start
subagents to explore code when a plain search would be faster and enough, which
adds to the cost described at the start of this part. A line in the instruction
file from part 2 can say when a hand-over is worth it:

```text
- Hand a finished change to the reviewer: it reads the change without your history.
- Do small edits and lookups yourself: a hand-over costs more than it saves.
```

## Start small

We would start with one job that you already do the same way each time and that
does not need the whole conversation. A review of a finished change is a good
first one, since it can be done by reading. These steps use Claude Code in a
terminal, in a practice copy of a project that you can throw away. Read what it
asks to do before you say yes.

1. In a terminal, go to the project's folder and run `mkdir -p .claude/agents`.

2. In any text editor, save the reviewer's file from "What goes in the
   subagent's file" as `.claude/agents/reviewer.md`. If your project is not a
   web app, change "web app" in the file to what it is.

3. Start Claude Code in the same folder with `claude`. At
   [its question whether you trust the folder](https://code.claude.com/docs/en/security),
   "No, exit" is selected, so press the down arrow, then Enter.

4. At the prompt, ask the agent for a small change that fits your project, such
   as "Add an optional phone number to the sign-up form." Let it finish. Then
   ask for the review by name: "Use the reviewer subagent to review the change
   in the sign-up form." Press
   [Ctrl+O](https://code.claude.com/docs/en/interactive-mode) to open the
   transcript. It [has a row](https://code.claude.com/docs/en/sub-agents) with
   the subagent's name and a short title for the task, such as
   `reviewer(Review phone number change)`. Ctrl+O again goes back.

5. To see that the reviewer cannot change a file, ask: "Use the reviewer
   subagent to create a file called reviewed.txt." We asked this three times on
   31 December 2026, in Claude Code (version 2.1.358, model Sonnet 5.5). Twice
   the main agent explained that the reviewer has only `Read`, `Grep` and
   `Glob`. Once it ran the reviewer and asked to write the file itself. We said
   no. If yours asks, say no too. In a second terminal window, in the same
   folder, `ls reviewed.txt` should say that there is no such file.

## Troubleshooting

If the main agent never hands over on its own, ask for the subagent by name, as
in step 4. In Claude Code, typing @ and the subagent's name tells the main agent
to run the subagent for that task.

If naming the subagent works but the main agent never picks it on its own, start
with the description: say when the subagent should be used, as the example does.
In Claude Code a phrase like "use proactively" in the description encourages the
main agent to hand over without being asked. In Copilot, a second cause is the
line `disable-model-invocation: true` in the file, which stops the main agent
from picking the subagent on its own.

If naming the subagent does not work either, look at the file. Claude Code skips
a file that has no description. If it cannot find the subagent,
[restart it and try again](https://code.claude.com/docs/en/sub-agents). In VS
Code, check in the
[Agent Customizations editor](https://code.visualstudio.com/docs/agent-customization/custom-agents#_verify-your-custom-agent)
that the file is listed without errors.

When the main agent hands over too often, make the description narrower and add
the line from the section on hand-overs by itself to your instruction file.

## Advanced

The basics above are enough to start. Two settings for later, the model and the
effort level:

The model is the language model that does the subagent's work. Unless you set
one, a subagent runs on the model of the conversation that starts it, in
[Claude Code](https://code.claude.com/docs/en/sub-agents#choose-a-model) and in
[Codex](https://learn.chatgpt.com/docs/agent-configuration/subagents).

When you set a model, a good rule of thumb is to match it to how hard the job
is. A job that needs judgement, such as reviewing code, a plan or a design, gets
a strong model, while a clear job, such as writing code from a precise
description, can go to a small, fast one. Used the other way round, a strong
model costs more than an easy job needs. A small one may give a shallow answer
to a hard job.

The
[effort level](https://code.claude.com/docs/en/model-config#adjust-effort-level)
is a second setting, which controls how much the model reasons. Lower effort is
[faster and cheaper](https://platform.claude.com/docs/en/build-with-claude/effort#how-effort-works)
for straightforward tasks. Higher effort gives deeper reasoning for complex
ones.
[Codex's guide](https://learn.chatgpt.com/docs/agent-configuration/subagents)
names reviewers among the agents that suit high effort, because they trace
complex logic and check assumptions.

The levels that exist depend on the model, in
[Claude Code](https://code.claude.com/docs/en/sub-agents#choose-an-effort-level),
[Codex](https://learn.chatgpt.com/docs/agent-configuration/subagents) and
[VS Code](https://code.visualstudio.com/docs/agents/reference/custom-agent-file-reference#_model-preferences).
In the lines below, replace `<model>` with a model name that your agent offers.
Claude Code's page and Codex's guide give the names. VS Code suggests them as
you write the file.

In
[Claude Code](https://code.claude.com/docs/en/sub-agents#supported-frontmatter-fields),
add these lines to the frontmatter:

```text
model: <model>
effort: high
```

In [Codex](https://learn.chatgpt.com/docs/agent-configuration/subagents), add
these lines to the file:

```text
model = "<model>"
model_reasoning_effort = "high"
```

In
[Copilot in VS Code](https://code.visualstudio.com/docs/agents/reference/custom-agent-file-reference),
add these lines to the frontmatter:

```text
model: <model>
reasoning-effort: high
```

## What comes next

The working titles may change along the way.

1. [From AI chat to agentic work](/blog/what-makes-a-chat-an-ai-agent/)
2. [The instruction file, the first thing an AI agent reads](/blog/the-instruction-file/)
3. Give each AI agent a job of its own (this part)
4. [Skills, for work that must be done the same way every time](/blog/skills-for-repeatable-work/)
5. [MCP, how an AI agent reaches other systems](/blog/mcp-reaching-your-systems/)
6. [Where the AI agent runs and who starts it](/blog/where-the-agent-runs/)
7. <span id="part-7"></span>[Set the limits in advance](/blog/set-the-limits-in-advance/)
8. What has changed along the way — the latest models need less steering than earlier ones, but still some
