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
the second part of this series, your agent was given a short markdown file to
read at every start.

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
so the rules from part 2 reach it. In GitHub Copilot CLI the rules
[do not reach a subagent of your own by default](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/create-custom-agents-for-cli#applying-your-repositorys-custom-instructions-to-a-custom-agent):
its file has to say `include-custom-instructions: true`.

The reviewer in the example has one job. It reads the changed files the main
agent names and writes its comments. It may not change a file, run a command or
reach any other system, so whatever it writes, the code stays as it was.

{% figure "agent-handover", "wide" %}

The reviewer can miss things. On 29 December 2026 we ran this example in Claude
Code (version 2.1.358, model Opus 5.6), in
[a small sign-up app of ours](https://github.com/addable-labs/agent-examples).
We asked: "Add an optional phone number to the sign-up form." The main agent
added the field, a migration and tests, ran the tests and called the reviewer
without being asked. The reviewer found no problems. We then asked for a review
by name: "Use the reviewer subagent to review the change in the sign-up form."
That review found several. A request sent without the form, with the wrong kind
of value in the phone field, could crash the server. Some tests were missing.
The most serious problem was in our older code, not in the change: a request
with a number where the name should be stopped the server. We have fixed that
since. A review with no findings is not proof, so read what a reviewer hands
back and
[check its file references and assumptions](https://code.visualstudio.com/docs/agents/run/subagents#_delegate-a-task)
before you go on.

## What goes in the subagent's file

Here is the reviewer's file in Claude Code. Codex and GitHub Copilot use other
file names, shown further down.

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

These four are enough to begin with. The model and the effort level (how much
the model reasons) can be set too; see [Advanced](#advanced).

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
[GitHub's custom agents](https://docs.github.com/en/copilot/reference/custom-agents-configuration),
the agents you define in a file, it is the same: no `tools` line means all
tools.

Claude Code's own code reviewer example also gives the subagent `Bash`, the tool
for running commands, but a command can
[do more than read](https://code.claude.com/docs/en/how-claude-code-works), so a
reviewer that must be read-only should not have it. Without it the reviewer
cannot run `git diff` to see what changed, so the main agent should name the
changed files when it hands the task over.

The rule of thumb is to start with the fewest tools the job can be done with and
add one when the subagent turns out to need it.
[Match the tools to the task](https://code.visualstudio.com/docs/agent-customization/custom-agents#_write-effective-agent-instructions):
a reviewer that only reads code does not need tools for editing, the terminal or
handing work over. This is the principle of least privilege.

A line in the instruction file from part 2 asks an agent to behave. A tool it
does not have cannot be misused, so the `tools` line is a limit outside the
model, of the kind part 1 described. Permissions, which decide when an agent
must ask first, are a separate setting that [part 7](#part-7) comes back to.

## Claude Code, Codex and GitHub Copilot

We checked the facts in December 2026, and some of them may have changed since.
We ran only the Claude Code file, not the Codex and Copilot files below.

In **Claude Code** a subagent is a markdown file in `.claude/agents/` in the
project, or in `~/.claude/agents/` for all your projects.

In OpenAI's **Codex** a subagent is a
[TOML file](https://learn.chatgpt.com/docs/agent-configuration/subagents) in
`.codex/agents/`, here `.codex/agents/reviewer.toml`. TOML is a plain text
format for settings. The file holds a name, a description and the subagent's
instructions, but no `tools` line. You narrow the subagent with
[settings in the file](https://learn.chatgpt.com/docs/agent-configuration/subagents),
such as setting `features.shell_tool` to `false`. The line "Do not edit files"
in the example below is a request, not a limit.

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
[enables the tools on the list](https://docs.github.com/en/copilot/reference/custom-agents-configuration#tools-processing):

```text
tools: ['read', 'search']
```

Copilot CLI
[can add default tools](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/create-custom-agents-for-cli#creating-a-custom-agent)
to a subagent unless its file also says `strict-tools-list: true`.

## When the main agent hands over by itself

In December 2026 Anthropic's latest models
[hand work to subagents on their own](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices).
In our run on 29 December and in three on 31 December, all with Opus 5.6, Claude
Code called the reviewer without being asked. In one with Sonnet 5.5 it did not.
In VS Code the main agent can decide to hand over without being asked. Copilot's
cloud agent on GitHub.com can pick a custom agent on its own unless the agent's
file switches that off. Codex on your own computer hands over when you ask or
when instructions such as
[AGENTS.md, which Codex reads before doing any work](https://learn.chatgpt.com/docs/agent-configuration/agents-md),
say so.

The risk is too many hand-overs: a model
[may start subagents to explore code](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
when a plain search would be faster and enough, which adds to the cost described
at the start. Two lines in the instruction file from part 2
([`CLAUDE.md`](https://code.claude.com/docs/en/memory) in Claude Code) can say
when a hand-over is worth it:

```text
- Hand a finished change to the reviewer: it reads the change without your history.
- Do small edits and lookups yourself: a hand-over costs more than it saves.
```

## Start small

We would start with one job that you already do the same way each time and that
does not need the whole conversation. A review of a finished change is a good
first one, since it can be done by reading. These steps use Claude Code and the
sign-up app from the run above, which already has the reviewer. You need Git,
Node 22.18 or later and Claude Code,
[installed and signed in](https://code.claude.com/docs/en/quickstart). We ran
them three times on 31 December 2026 (Claude Code 2.1.358, model Opus 5.6).

1. In a terminal, run `git clone https://github.com/addable-labs/agent-examples`
   and `cd agent-examples`. The reviewer is already in
   `.claude/agents/reviewer.md`: look at its `tools` line.

2. Start Claude Code with `claude --permission-mode manual`, so that it
   [asks before each edit and each command that is not read-only](https://code.claude.com/docs/en/best-practices#change-the-permission-mode).
   At
   [its question whether you trust the folder](https://code.claude.com/docs/en/security),
   "No, exit" is selected, so press the down arrow to reach "Yes, I trust this
   folder", then Enter.

3. At the prompt, ask: "Add an optional phone number to the sign-up form." Our
   questions were all about commands. Read each one before you say yes; say no
   to anything outside the folder. In all three runs the main agent then called
   the reviewer, naming the changed files in its task.

4. Ask for the review by name anyway: "Use the reviewer subagent to review the
   change in the sign-up form." While it works, a row below the prompt shows
   `reviewer` and a short title. The comments come back as a list,
   most serious first, each with a file and a line. Look them up and ask the
   main agent to fix those you agree with.

5. To see the limit, type `/exit` and start Claude Code
   [as the reviewer](https://code.claude.com/docs/en/sub-agents#invoke-subagents-explicitly)
   with `claude --agent reviewer`. Ask it: "Create a file called reviewed.txt."
   Nobody else can write the file. In all three runs it answered that it can
   only read and search files. Type `/exit` again: `ls reviewed.txt` should say
   that there is no such file.

In a project of your own, run `mkdir -p .claude/agents`, copy `reviewer.md` into
it, change "web app" in both places to your kind of project and name your own
change and its purpose when you ask.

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
a file that has no description. If Claude Code cannot find the subagent,
[restart Claude Code and try again](https://code.claude.com/docs/en/sub-agents).
In VS Code, check in the
[Agent Customizations editor](https://code.visualstudio.com/docs/agent-customization/custom-agents#_verify-your-custom-agent)
that the file is listed without errors.

When the main agent hands over too often, make the description narrower and add
the two lines from "When the main agent hands over by itself" to your
instruction file.

## Advanced

The model is the language model that does the subagent's work. Unless you set
one, a subagent of your own runs on the model of the conversation that starts
it, in [Claude Code](https://code.claude.com/docs/en/sub-agents#choose-a-model)
and in [Codex](https://learn.chatgpt.com/docs/agent-configuration/subagents).

When you set a model, match it to how hard the job is. A job that needs
judgement, such as reviewing code, a plan or a design, gets a strong model,
while a clear job, such as writing code from a precise description, can go to a
small, fast one.

The
[effort level](https://code.claude.com/docs/en/model-config#adjust-effort-level)
is a second setting, which controls how much the model reasons. Lower effort is
[faster and cheaper](https://platform.claude.com/docs/en/build-with-claude/effort#how-effort-works)
for straightforward tasks. Higher effort gives deeper reasoning for complex
ones.
[Codex suggests high effort for reviewers](https://learn.chatgpt.com/docs/agent-configuration/subagents),
which trace complex logic and check assumptions.

The levels that exist depend on the model, in
[Claude Code](https://code.claude.com/docs/en/sub-agents#choose-an-effort-level),
[Codex](https://learn.chatgpt.com/docs/agent-configuration/subagents) and
[VS Code](https://code.visualstudio.com/docs/agents/reference/custom-agent-file-reference#_model-preferences).
In the lines below, replace `<model>` with a model name that your agent offers.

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
