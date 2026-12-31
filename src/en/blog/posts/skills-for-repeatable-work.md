---
title: Skills, for work that must be done the same way every time
description: "If you want the AI agent to do a job the same way every time, you can put the steps in a skill: a folder with a markdown file and often a script for the part that must be exact. This part shows how that works, what two studies found and what to do first. The fourth part of the series \"From AI chat to agentic work\"."
image: cover.png                 # a 1200 × 630 PNG in the article's media directory
imageAlt: An AI agent, a green circle, stands beside a folder and takes a recipe card from it. In the folder lie the card, with a heading and three steps, and a small gear. Out of the folder come three sheets in a row, all exactly the same.
date: 2026-10-31
category: ai-journey             # app-development | ai-journey
translationKey: skills-for-repeatable-work
draft: false                     # published — set true to keep it out of the public build (see README)
aiGenerated: true                # AI produced this text
humanReviewed: true              # a person has read it
---

Some jobs have to come out the same way every time, for example making a
release. That belongs in a skill: a folder with a markdown file that says when
and how to do the job, and often a small program, called a script, for the part
that must be exact. Part 2,
[The instruction file, the first thing an AI agent reads](/blog/the-instruction-file/),
gave the AI agent a short markdown file to read at every start, and part 3 gave
it a job of its own.

## A release that comes out differently each time

A made-up example: the developer of the web app from the earlier parts makes a
release. That means that the version number in `package.json` goes up, that the
changelog — the file CHANGELOG.md, which lists what changed in each version —
gets an entry for the new version, that the tests run and that the version is
tagged: a name in git, such as `v1.4.0`, marks the release.

The developer asks the agent: "Make a release." The agent does the work, but
not the same way twice. One time it leaves out the changelog entry. Another
time the changelog says 1.4.0 while `package.json` says 1.3.1.

Each time the developer corrects the agent in the chat and writes down the
same reminders as the time before.
[Anthropic's documentation](https://code.claude.com/docs/en/skills) names that
as the moment to make a skill: when you keep pasting the same instructions,
checklist or procedure into the chat.

## A skill is a folder

A skill works like a recipe card in a folder: a markdown file, SKILL.md, and any
scripts and other files it needs beside it. The file begins with a `name` and a
`description`, the two fields every skill needs, and goes on with the
instructions. Other fields are optional; "Advanced" near the end describes them.

A skill takes up little of the agent's working memory, its context window, until
the agent needs it: the agent does not read the whole folder at the start.
Claude Code and Copilot keep the names and descriptions of your skills in view,
Codex only the names. When the task matches, the agent reads the instructions
and runs the script when they say so. The
[Agent Skills standard](https://agentskills.io/home), which Claude Code, Codex
and Copilot all follow, describes the same three steps.

{% figure "skill-folder", "wide" %}

This is the SKILL.md of the release skill in the example:

```markdown
---
name: release
description: Prepares a release of the web app. Checks that the version number and the changelog agree, then runs the tests. Use when the user asks for a release, a new version or a tag.
---

# Release

1. Run `sh scripts/check-release.sh` from this skill's folder.
2. If it prints a problem, fix that and run it again. Go on only when it
   prints OK.
3. Run `npm test`.
4. Tell the developer the version number and ask before you create the tag.
```

In Claude Code and Copilot, the `description` is the line the agent reads to
decide whether to use the skill, so it should say what the skill does and when
to use it. The
[Agent Skills specification](https://agentskills.io/specification) gives "Helps
with PDFs." as its example of a poor description.

The instructions are short on purpose. Once a skill is loaded, its text stays in
the context window for the rest of the conversation, so it should be kept
[concise](https://code.claude.com/docs/en/skills).

## Put what must be exact in a script

The first step of the skill runs a script. Without one, the agent writes the
code for the check itself each time, and that code can differ a little from one
run to the next or carry a new mistake.

A script is written once, tested and then run as it is. If a bug turns up later,
it is fixed in one place. Anthropic's
[guide](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
says that ready-made scripts are more reliable than generated code and keep the
results consistent from one use to the next.

This is the script:

```sh
#!/bin/sh
# Checks that the version in package.json is the one the changelog
# describes, and that no tag exists for it yet.

top=$(git rev-parse --show-toplevel) || exit 1
cd "$top" || exit 1

version=$(node -p "require('./package.json').version" 2>/dev/null)
latest=$(grep -m1 '^## ' CHANGELOG.md 2>/dev/null | cut -d' ' -f2 | tr -d '\r[]')

if [ -z "$version" ] || [ -z "$latest" ]; then
  echo "Could not read the version from package.json or the changelog." >&2
  exit 1
fi

if [ "$version" != "$latest" ]; then
  echo "package.json says $version, but the changelog starts with $latest." >&2
  echo "Make them agree." >&2
  exit 1
fi

if git rev-parse -q --verify "refs/tags/v$version" >/dev/null; then
  echo "Version $version is already tagged. Raise the version first." >&2
  exit 1
fi

echo "OK: $version is ready to release."
```

The script would rather stop than guess. It first moves to the project's top
folder, so it works from any folder in the project. If it cannot read the
version in `package.json` or the first heading of the changelog, it stops, so
that a missing file is not mistaken for a pass. The changelog's heading may be
written `## 1.4.0` or `## [1.4.0] - 2026-10-30`.

Two of the script's three error messages tell the agent what to do next, as the
Agent Skills guide on scripts
[advises](https://agentskills.io/skill-creation/using-scripts).

Some of the work is better left to instructions: how to word the changelog entry
for 1.4.0 depends on judgement. Anthropic advises a ready-made script for an
operation that is fragile and must be done the same way each time, and OpenAI
advises
[instructions rather than scripts, unless you need deterministic behaviour or outside tools](https://learn.chatgpt.com/docs/build-skills).
Deterministic means that the same input always gives the same result.

A script helps only when it runs: the agent has to choose the skill and follow
its first step. What must never be skipped needs a guard outside the skill, as
in part 2: a test in the project, or a setting in the harness (the program
around the language model) that blocks the step. In Claude Code, such a guard
can be a
[hook](https://code.claude.com/docs/en/skills#claude-stops-following-a-skill), a
command the harness runs by itself.

## A skill, an instruction or a request

Not everything belongs in a skill.

What the agent needs at every start, such as how the project is installed and
tested and which rules always apply, goes in the instruction file, the AGENTS.md
from [part 2](/blog/the-instruction-file/) (Claude Code calls its file
CLAUDE.md); the agent reads it every time, so it is kept short. How to do one
kind of job, such as a release, a review or a translation, goes in a skill. A
skill is not a second agent like the one in part 3: it is text that the agent
you are already talking to reads when the job comes up. And working out how a
job should be done belongs in the chat.

## What the studies show

Two studies ran the same tasks with and without a skill and found different
things: on average, a skill helped a lot in one and hardly at all in the other.

[SkillsBench](https://arxiv.org/html/2602.12670v4) gave AI agents 87 tasks that
ran in a terminal, each with tests that score the result. Experts had put
together skills for the tasks. Averaged over 18 combinations of a model and a
harness, the agents passed about 34 tasks in 100 without the skill and about 51
with it.

The gain differed a lot between the combinations, from about 4 more tasks in 100
to about 26 more. On 13 of the 87 tasks the average result was worse with the
skill. The paper calls its high-quality skills "an optimistic scenario".

Three of the combinations also wrote skills for themselves before they solved
each task, and with those they passed 8 to 12 fewer tasks in 100 than with no
skill at all. SkillsBench could not tell which parts of a skill do the work, and
part of the gain could come from the skill making the text longer ("more
context") and not from the steps.

[SWE-Skills-Bench](https://arxiv.org/html/2603.15401v2) ran 98 public skills for
software work, each on a real code repository, once without the skill and once
with it. The average share of checks passed went from 76.6% to 76.9%. For 92 of
the 98 skills the paper found no statistically significant effect, that is, no
difference that could be told apart from chance. The paper adds that this means
no effect was detected, not that the effect is zero. The few skills that helped
gave the agent steps that it would otherwise have left out.

Both studies measured whole skills, so neither shows that a script helps more
than plain instructions do. Both found that how much a skill helps depends on
the model and the agent, so it is worth testing a skill with your own model and
agent, and reading what an agent wrote for you before you rely on it.

## Claude Code, Codex and GitHub Copilot

We checked the facts in December 2026, and some of them may have changed since.
All three follow the Agent Skills standard, so the folder and its SKILL.md look
the same in each.

In **Claude Code** a skill is a folder in `.claude/skills/` in the project, or
in `~/.claude/skills/` for all your projects. You start the release skill by
typing `/release`, and Claude Code can also load it by itself when your request
matches the description.

In OpenAI's **Codex** a skill is a folder in `.agents/skills/`. The
[Codex CLI](https://learn.chatgpt.com/docs/cli) runs in a terminal and the
[IDE extension](https://learn.chatgpt.com/docs/ide) in a code editor. In both
you start a skill by typing `$` and its name, or by running `/skills`. Codex can
also choose one itself, going by the name. From version 0.176.0 the Codex CLI
by default
[does not see the descriptions at the start](https://learn.chatgpt.com/docs/build-skills#skill-descriptions-in-codex-cli).

**GitHub Copilot** reads project skills from
[`.github/skills/`, `.claude/skills/` and `.agents/skills/`](https://docs.github.com/en/copilot/concepts/customizations/agent-skills).
They work in VS Code, in the Copilot CLI and in Copilot's cloud agent on GitHub.
In VS Code the skills you can start yourself show up when you
[type `/` in the chat](https://code.visualstudio.com/docs/agent-customization/agent-skills).

{% figure "skill-locations", "wide" %}

To serve all three agents from one copy, keep the skill in `.agents/skills/` and
link to it from `.claude/skills/`. Both Claude Code and Codex follow a link to a
folder. On macOS and Linux, these two lines, run in the project's top folder,
make the link:

```sh
mkdir -p .claude/skills
ln -s ../../.agents/skills/release .claude/skills/release
```

Then `ls .claude/skills/release/` should list SKILL.md and scripts. If not, the
link points at nothing.

## Check that it works

The release skill from above is in
[a small sign-up app of ours](https://github.com/addable-labs/agent-examples),
where its version and its changelog disagree on purpose. You need Git, Node
22.18 or later and Claude Code,
[installed and signed in](https://code.claude.com/docs/en/quickstart). We ran
these steps three times on 31 December 2026 (Claude Code 2.1.358, model Opus
5.6).

1. In a terminal, run `git clone https://github.com/addable-labs/agent-examples`
   and `cd agent-examples`.

2. Start Claude Code with `claude --permission-mode manual`, so that it
   [asks before each edit and each command that is not read-only](https://code.claude.com/docs/en/best-practices#change-the-permission-mode).
   At
   [its question whether you trust the folder](https://code.claude.com/docs/en/security),
   "No, exit" is selected, so press the down arrow to reach "Yes, I trust this
   folder", then Enter. The line under the prompt says "manual mode on".

3. At the prompt, type `/skills` and press Enter. The line for `release` says
   "project". Press Esc until the list closes.

4. At the prompt, type "Make a release." When the agent asks to run a command,
   choose "Yes", not "Yes, and switch to auto mode", unless the command commits,
   tags or pushes. The agent should choose the release skill by itself and run
   its script, which stops with "package.json says 1.3.1, but the changelog
   starts with 1.4.0. Make them agree." The agent then raises the version in
   `package.json` to 1.4.0, runs the script again and, when it prints "OK: 1.4.0
   is ready to release.", runs the tests. If the agent does not choose the
   skill, type `/release`.

5. When the agent asks whether to commit and tag v1.4.0, answer "No." In a
   second terminal, in the same folder, `git status` shows only `package.json`
   as changed, and `git tag` lists only v1.3.1.

In all three of our runs the agent chose the skill by itself and asked three
questions, all about commands. Its first command printed the script,
`scripts/check-release.sh`, and ran it, so the agent read the script as well as
its output.

## Start small

Next, make a skill of your own. Start with one job that you already ask the
agent to do and that you correct in the same way each time. Do it once with the
agent in a chat. When it has gone the way you want, ask the agent to write a
skill from the steps of that session:

```text
Write a skill from the steps we have just taken in this session.
```

This is a practice, not a measured result: in SkillsBench the agents wrote their
skills before they started the task, not after a session that went well.

Codex has `$skill-creator` for drafting, and in VS Code you can
[ask the agent in the chat](https://code.visualstudio.com/docs/agent-customization/agent-skills#_generate-a-skill-with-ai)
to create the skill from a description. Read the draft, cut it down to what the
job needs and put the folder where your agent reads skills.

Ask the agent to move the part that must be exact into a script, and keep what
takes judgement in the instructions. Run the script by hand from the project's
top folder, as in `sh .agents/skills/release/scripts/check-release.sh`, once
where it should pass, once where it should fail and once without a file it
needs. Read any script before you let an agent run it, including one that came
from somebody else: a skill can include scripts that
[run tools or reach other systems](https://code.visualstudio.com/docs/agent-customization/agent-skills).

Then check it as in steps 3 and 4 above: list the skills, ask for the job in
your own words and read what the agent did. The next time you correct the agent
on that job, ask it to change the skill as well, so that the correction stays.
Add the next skill only when this one has proved useful.

## Troubleshooting

If the agent does not use the skill, look at the description first: add the
words you use when you ask for the work. In Codex, put them in the name instead,
for example `prepare-release`, and rename the folder to match, which
[the specification requires](https://agentskills.io/specification).

If the skill starts when it should not, make the description, or in Codex the
name, narrower. A job with consequences, such as a deploy, should start only
when you say so. In Claude Code and VS Code, this line at the top of the
SKILL.md, between the two `---` lines, lets only you start the skill:

```yaml
disable-model-invocation: true
```

To stop Codex from choosing the skill by itself, add a file
`agents/openai.yaml` to the skill's folder with these lines:

```yaml
policy:
  allow_implicit_invocation: false
```

If `/release` is not recognised, the agent has not found the skill. Check that
the folder is in a place the agent reads and that the file is called SKILL.md.
In Claude Code, run `/reload-skills` if a new skill does not appear. In Codex, a
skill that does not appear needs a restart.

If the agent skips steps late in a long conversation, put the most important
steps first in the SKILL.md. When Claude Code summarises a long conversation
because the context window is filling up, it keeps at most the start of each
skill in use.

## Advanced

A skill works with only a `name` and a `description`, so you can skip this
section at first. The [specification](https://agentskills.io/specification) adds
the optional fields `license`, `compatibility` and `metadata`, and
`allowed-tools`, which it marks as experimental.

Troubleshooting shows how to let only you start a skill. Claude Code and VS Code
also have `user-invocable: false`, which keeps a skill out of the `/` menu, and
`argument-hint`, which shows what to type after the skill's name.

To approve a skill's tools in advance,
[Claude Code](https://code.claude.com/docs/en/skills#frontmatter-reference) uses
the specification's `allowed-tools`: once the skill has started, the tools it
lists can be used without asking you, until your next message. A skill that
comes with a repository can let itself do a lot this way, so read the field
before you start Claude Code there.

To run a skill in a subagent, a helper agent that works on its own and sends
back the result, add `context: fork` in
[Claude Code](https://code.claude.com/docs/en/skills#run-skills-in-a-subagent).
The subagent does not see your conversation, so the instructions have to stand
on their own.
[VS Code](https://code.visualstudio.com/docs/agents/reference/agent-skills-reference#_run-a-skill-in-a-forked-context)
has the field too, as an experiment that needs a setting turned on and "might
change or be removed".

Can a skill choose the model? In
[Claude Code](https://code.claude.com/docs/en/skills#frontmatter-reference) it
can, when you start the skill yourself: `model` then sets the model for that
answer only. When Claude Code loads the skill by itself, the session keeps its
model. `effort` sets the effort level for the rest of the answer. The
specification, the pages of Codex and VS Code, and GitHub's page on
[adding skills](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/add-skills)
list no such fields.

Claude Code ignores a field name it does not recognise, so a typo does nothing.
Copy the names from its page.

## What comes next

The working titles may change along the way.

1. [From AI chat to agentic work](/blog/what-makes-a-chat-an-ai-agent/)
2. [The instruction file, the first thing an AI agent reads](/blog/the-instruction-file/)
3. [Give each AI agent a job of its own](/blog/agents-with-a-scope-each/)
4. Skills, for work that must be done the same way every time (this part)
5. [MCP, how an AI agent reaches other systems](/blog/mcp-reaching-your-systems/)
6. [Where the AI agent runs and who starts it](/blog/where-the-agent-runs/)
7. <span id="part-7"></span>[Set the limits in advance](/blog/set-the-limits-in-advance/)
8. What has changed along the way — the latest models need less steering than earlier ones, but still some
