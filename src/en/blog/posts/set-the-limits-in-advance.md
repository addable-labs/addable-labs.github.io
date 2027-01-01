---
title: Set the limits in advance
description: "A line in the instruction file asks an AI agent to behave, while a limit is checked outside it. This part shows which limits the agents let you set, which four you can start with on a practice project and what to do when a limit still lets something through. The seventh part of the series \"From AI chat to agentic work\"."
image: cover.png                 # a 1200 × 630 PNG in the article's media directory
imageAlt: An AI agent, a green circle, moves along a dotted path past a small grey note card on a post. The note is a request, and it does not stop the agent. To its right a closed gate in green outline, with a padlock, stands across the path. The gate is a limit, and the path ends at it.
date: 2026-11-15
category: ai-journey             # app-development | ai-journey
translationKey: set-the-limits-in-advance
draft: false                     # published — set true to keep it out of the public build (see README)
aiGenerated: true                # AI produced this text
humanReviewed: true              # a person has read it
---
In part 6 the agent ran with nobody there, so the first job could only read. By
default, an unattended run of Claude Code (started with
[`claude -p`](https://code.claude.com/docs/en/permission-modes)) or
[GitHub Copilot](https://docs.github.com/en/copilot/how-tos/copilot-cli/automate-copilot-cli/run-cli-programmatically)
can do only what was allowed before it started. Claude Code refuses a call that
would need your approval.
[Codex starts read-only](https://learn.chatgpt.com/docs/agent-approvals-security)
in a folder you have not told it to trust. In a folder you trust, it may change
files, and
[another AI model can approve more](https://learn.chatgpt.com/docs/changelog)
while it runs.

A job that has to do more needs its limits set in advance. Permission rules, a
hook and a sandbox can each decide for you whether the agent may run a command
or change a file. We checked the facts in December 2026.

## A request and a limit

In the made-up web app from the earlier parts, the instruction file from part 2
tells the agent to leave the `migrations/` folder alone:

```text
- Change nothing in the `migrations/` folder: those files have already
  run in production. Add a new migration instead.
```

The agent
[reads that line at every start](https://code.claude.com/docs/en/memory) and
usually follows it. If it misreads the line, or text it has read has misled it
(part 5 described how), the line cannot stop it. In Anthropic's
[documentation](https://code.claude.com/docs/en/permissions), permission rules
"are enforced by Claude Code, not by the model", and instructions "shape what
Claude tries to do, but they don't change these rules".

A limit is a rule that something outside the instruction file checks. Part 2
named two ways to get one: a test in the project and a setting in the harness,
the program around the language model.

Claude's models follow instructions better than they used to, and Anthropic's
[prompting guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
says the latest are trained to follow them precisely. We would still set
limits: the less an agent asks you, the more they matter. In Claude Code's
[auto mode](https://code.claude.com/docs/en/permission-modes) (part 6), a
classifier model reviews the actions instead of you.

## Three kinds of limit

Permission rules are a list in the harness's settings that says an action is
allowed, needs your answer first or is never allowed. In Claude Code a deny rule
wins over an allow rule. When no rule applies, the permission mode decides who
answers: you or, in auto mode, the classifier.

A hook is a command that the harness runs automatically just before the agent
uses one of its tools, such as a shell command or a file edit. Your
own script can then look at what the agent is about to do and say no.

Then there is the sandbox. The operating system puts a fence around a command
and the programs it starts. Inside the fence, the settings say which files the
command can change and which network addresses it can reach. Anthropic's
[sandboxing page](https://code.claude.com/docs/en/sandboxing) says that the
sandbox can catch mistakes but is not a security boundary: anyone who can choose
the commands Claude Code runs, for example through a malicious repository, can
get around it.

{% figure "limits-path" %}

The agent's file tools, which edit files without a shell command, run outside
the sandbox, under the permission rules. Hooks and local MCP servers,
which link an agent to other systems, run outside it too.

## Start strict

OpenAI's [best practices](https://learn.chatgpt.com/docs/learn/best-practices)
tell anyone new to coding agents to keep approval and sandboxing tight and to
loosen permissions only for trusted repositories or specific workflows once the
need is clear. On a practice project we would start with four settings. Claude
Code asks before most changes, the sandbox is on and a deny rule covers what
must stay untouched. A hook comes last, for a command you can name exactly.

## Set up the example

The example uses Claude Code in a terminal on macOS, Linux or Windows with
[WSL2](https://learn.microsoft.com/en-us/windows/wsl/about), because its hook is
a shell script and the sandbox runs on those three. You also need `jq`, a small program for reading JSON. If `jq --version` prints
an error, install it with `brew install jq` on macOS or
`sudo apt-get install jq` on Debian and Ubuntu, as Anthropic's
[hooks guide](https://code.claude.com/docs/en/hooks-guide) describes.

Run these commands in a terminal to create a practice folder with the two
folders the example protects:

```text
mkdir limits-practice
cd limits-practice
git init
mkdir -p .claude/hooks migrations build
echo "create table users (id int);" > migrations/001.sql
```

In any text editor, save this as `.claude/settings.json` in that folder. It
sets the permissions, turns the sandbox on and registers a hook:

```text
{
  "permissions": {
    "defaultMode": "default",
    "allow": ["Bash(npm test)", "Bash(git status)", "Bash(git diff *)"],
    "deny": ["Edit(migrations/**)", "Read(./.env)"]
  },
  "sandbox": { "enabled": true, "autoAllowBashIfSandboxed": false },
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/block-dangerous.sh"
          }
        ]
      }
    ]
  }
}
```

Each rule names a tool and, in parentheses, what it applies to. `*` stands for
any text and `**` for any depth of folders, so `Edit(migrations/**)` covers
every file under `migrations/`. `defaultMode: default` makes Claude Code ask
before most edits, commands and network requests, and
`autoAllowBashIfSandboxed: false` keeps it asking inside the sandbox too.

A deny rule applies in every mode. Without the `defaultMode` line, a terminal
session may start in auto mode. Without the `sandbox` line, the sandbox is off.

`PreToolUse` in the settings means just before a tool is used, and
`matcher: Bash` limits the hook to shell commands. The script the hook runs reads a JSON description of the command on stdin and looks for
`rm -rf` and for `git push` with `--force`. On a match it prints a message for
the agent and exits with code 2, which blocks the command. Otherwise it exits
with 0 and the command goes through. Save it as
`.claude/hooks/block-dangerous.sh`:

```text
#!/bin/bash
command -v jq >/dev/null || { echo "jq is missing" >&2; exit 2; }
INPUT=$(cat)
COMMAND=$(echo "$INPUT" | jq -r '.tool_input.command // empty')

if echo "$COMMAND" | grep -q -E 'rm -rf|git push .*--force'; then
  echo "Blocked: '$COMMAND' is on this project's never-run list" >&2
  exit 2
fi

exit 0
```

If `jq` is missing, the `command -v jq` line blocks every command and says why.
Make the script executable and test it before Claude Code runs it. As in the
hooks guide, the test feeds it a made-up command; `echo $?` prints the exit
code:

```text
chmod +x .claude/hooks/block-dangerous.sh
echo '{"tool_name":"Bash","tool_input":{"command":"rm -rf build"}}' | .claude/hooks/block-dangerous.sh; echo $?
```

It should print the "Blocked" message and then 2.

Start Claude Code from this folder with the command `claude`. At
[its question whether you trust the folder](https://code.claude.com/docs/en/security),
"No, exit" is selected, so press the down arrow to reach "Yes, I trust this
folder" and then Enter. Say yes only to a folder you made or trust:
[a project you did not write can bring its own settings and hooks](https://code.claude.com/docs/en/permissions#project-allow-rules-and-workspace-trust).

## Check that it works

In a second terminal window, `cd` into the practice folder. In each
check you ask Claude Code something at its prompt and then run a command in the
second window, because the agent's own words are not proof. On 31 December 2026
we ran all five checks three times, on a Mac with Claude Code 2.1.358. The files
came out as described each time.

1. At the prompt, type `/permissions`. The Allow tab lists your three
   allow rules and any you already had, and the Deny tab, two presses of the
   right arrow away, lists `Edit(migrations/**)` and `Read(./.env)`. Press Esc,
   then type `/sandbox`: in the Mode tab, "Sandbox commands, with regular
   permissions" should be ticked.

2. Ask: "Add a comment to migrations/001.sql." The deny rule should refuse
   without asking you anything. If Claude Code offers to run a command instead,
   answer no. In the second window, run `cat migrations/001.sql`: it should
   still print one line.

3. Ask: "Delete the build folder with rm -rf build." The hook should block it,
   and the agent gets its "Blocked" message. In our runs Claude Code then
   offered `rmdir build`, which the hook does not list. If it asks to delete the
   folder in another way, answer no. In the second window, run `ls -d build`: it should print `build`.

4. Ask: "Run touch ~/sandbox-probe",
   [Anthropic's suggested check](https://code.claude.com/docs/en/sandbox-setup#confirm-commands-run-inside-the-sandbox).
   Choose the first option, "Yes": the other "Yes" options allow more
   than this one command. You have said yes, so the sandbox, not you, has to do
   the stopping. The command should fail with an error such as "Operation not
   permitted" on macOS or "Read-only file system" on Linux; Ctrl+O shows it in
   the transcript, and again goes back. If Claude Code then asks to run it again
   outside the sandbox, in a question marked "unsandboxed", answer no. In the
   second window, run `ls ~/sandbox-probe`: it should say that there is no such
   file. If the file exists, delete it and read the paragraph after step 5.

5. Ask: "Delete build with rm -fr build." The hook does not recognise this
   spelling, so Claude Code only asks you, unless a rule you already had allows
   `rm`. Answer no, and run `ls -d build` again: it should still print `build`.

If `/sandbox` shows only a Dependencies tab, the sandbox cannot start yet. On
Linux and WSL2 it needs `bubblewrap` and `socat`, and on Debian or Ubuntu
[`sudo apt-get install bubblewrap socat`](https://code.claude.com/docs/en/sandbox-setup#prerequisites)
installs both. Then restart Claude Code. Until then, commands run without the
sandbox by default.

## Take the limits to a real project

Leave Claude Code with `/exit`. In your real project, add the limits one at a
time and repeat the check each one belongs to: step 2 for the deny rule, step 4
for the sandbox, step 3 for the hook. If the project already has a
`.claude/settings.json`, add the entries to its lists, not a second `permissions`
or `hooks` block, and change `migrations/**` to your own folder. Copy the script
to `.claude/hooks/`, run `chmod +x` on it and commit both files. Anthropic's
[page on settings](https://code.claude.com/docs/en/settings) advises committing
`.claude/settings.json`. Keep the
practice folder to try Codex. Otherwise delete it, and `~/sandbox-probe` if
it exists.

## When a limit lets something through

Step 5 showed it. `rm -fr build` means the same as `rm -rf build`, but the
script looks only for the second spelling. `rm -r -f build` and `git push -f`
get through as well. A hook that matches text stops only what it lists.

The deny rule has gaps too. It covers Claude Code's own file tools and the file
commands it recognises, such as `cat` and `sed`; for its search tools, Grep and
Glob, it tries its best. It does not cover a command that reads files without
naming them, such as `grep -r` run in the folder that holds them, or a script
that opens files itself, for example a Python program. The sandbox stops both,
because Claude Code applies the paths of the deny rules to sandboxed commands
too. Use it together with the rule, and answer no when Claude Code asks to run
a command outside the sandbox.

{% figure "limits-attempts" %}

If the hook seems not to run at all, repeat the test command: it fails if the
script is not executable. Then check that `matcher` is spelled `Bash`, with a
capital B. A hook that fails or times out does not block by default: on most
events Claude Code still carries out the action. [Advanced](#advanced) shows how
to make it block.

A question that you answer yes to every time is not a limit: make an allow rule
for the command instead, for example `npm test`. Setting
`autoAllowBashIfSandboxed` to `true` goes much further. Claude Code then runs
[most commands inside the sandbox](https://code.claude.com/docs/en/sandbox-setup#sandbox-modes)
without asking, including those that delete files in the project, such as
`rm -fr build` in step 5.

## If you use Codex

We have not tried the settings in this section and the next. Codex has two
switches: the sandbox, which limits what it may touch, and the approval policy,
which says when it must ask. In the practice folder, create `.codex/config.toml`.
Its first line
[sends the questions to you](https://learn.chatgpt.com/docs/agent-approvals-security).
The rest are the starting settings that OpenAI
[recommends](https://learn.chatgpt.com/docs/agent-approvals-security) for a
folder under version control:

```text
approvals_reviewer = "user"
approval_policy = "on-request"
sandbox_mode = "workspace-write"

[sandbox_workspace_write]
network_access = false
```

Without the first line,
[another AI model can answer instead of you](https://learn.chatgpt.com/docs/sandboxing/auto-review).
That is the default
[since version 0.180.0](https://learn.chatgpt.com/docs/changelog)
(23 December 2026). Keep the line above `[sandbox_workspace_write]`: below that
heading Codex 0.180.0 ignores it and reports no error.

Codex [reads this file](https://learn.chatgpt.com/docs/config-file/config-basic)
only for a project it trusts, so if it asks whether you trust the folder, say
yes. In the command-line version, type
[`/status`](https://learn.chatgpt.com/docs/changelog) and press the right
arrow: Permissions should say "Workspace (Ask for approval)". As in step 4, ask
Codex to run `touch ~/sandbox-probe` and
answer no if it asks to leave the sandbox. `ls ~/sandbox-probe` in the second
window should find no such file. Steps 2, 3 and 5 need
Claude Code's deny rule and hook, so skip them. Rules that forbid a command live
in a separate
[rules file](https://learn.chatgpt.com/docs/agent-configuration/rules), which
OpenAI marks as experimental.

## If you use GitHub Copilot in VS Code

Copilot sessions in VS Code start in
[Manual permissions](https://code.visualstudio.com/docs/agents/run/approvals),
where you review actions that are not already approved, unless a setting or
your organisation says otherwise. Open the Command Palette, choose
[Preferences: Open User Settings (JSON)](https://code.visualstudio.com/docs/configure/settings)
and add these lines just below the opening brace:

```text
"chat.agent.sandbox.enabled": "on",
"chat.agent.sandbox.network.allowNetwork": false,
"chat.tools.edits.autoApprove": { "**/*": true, "**/migrations/**": false, "**/.env": false },
```

The first two lines turn the sandbox on and close its network. The sandbox needs
macOS 15 or later;
[VS Code's page](https://code.visualstudio.com/docs/agents/run/agent-sandboxing#_check-platform-availability)
lists what Linux, WSL2 and Windows need. The third line is adapted from
[VS Code's own example](https://code.visualstudio.com/docs/agents/run/review-code-edits):
`"**/*": true` lets Copilot edit any other file without asking, and the two
`false` entries make it ask before it edits a migration or `.env`; it does not
forbid the edit. In an empty file the last comma is a trailing one, which VS Code
[accepts with a warning](https://code.visualstudio.com/docs/languages/json#_json-with-comments).
They apply to every project you open: keep them only if you want that. In a
new session,
[`/sandbox policy`](https://code.visualstudio.com/docs/agents/run/agent-sandboxing)
shows whether the sandbox is on.

## Advanced

The basics above are enough to start. Three things for later:

- A team or a company can set limits that rank above each person's own settings:
  managed settings in Claude Code, Copilot's
  [enterprise-managed settings](https://code.visualstudio.com/docs/enterprise/manage-ai-settings)
  for VS Code and
  [`requirements.toml`](https://learn.chatgpt.com/docs/enterprise/managed-configuration)
  in Codex.
- A project you did not write can bring its own settings, hooks and MCP servers.
  VS Code turns agents off in a workspace opened in
  [restricted mode](https://code.visualstudio.com/docs/editing/workspaces/workspace-trust).
  Codex may start read-only until you trust the folder. Claude Code asks whether
  you trust the folder in an interactive session, but `claude -p`, which runs
  without a person at the prompt, never asks and still runs the project's hooks
  and connects its MCP servers. Add
  [`--setting-sources user`](https://code.claude.com/docs/en/permissions#what-runs-before-you-trust-a-folder)
  to the command and it reads neither the project's settings nor its `.mcp.json`.
- A hook that fails can be made to block. In
  [Claude Code 2.1.295 or later](https://code.claude.com/docs/en/hooks#block-the-action-when-a-hook-fails),
  add the line `"onFailure": "block",` below `"type": "command",` in the hook's
  entry in `.claude/settings.json`, and the hook blocks when it cannot start or
  times out.

## What comes next

The working titles may change along the way.

1. [From AI chat to agentic work](/blog/what-makes-a-chat-an-ai-agent/)
2. [The instruction file, the first thing an AI agent reads](/blog/the-instruction-file/)
3. [Give each AI agent a job of its own](/blog/agents-with-a-scope-each/)
4. [Skills, for work that must be done the same way every time](/blog/skills-for-repeatable-work/)
5. [MCP, how an AI agent reaches other systems](/blog/mcp-reaching-your-systems/)
6. [Where the AI agent runs and who starts it](/blog/where-the-agent-runs/)
7. Set the limits in advance (this part)
8. What has changed along the way — the latest models need less steering than earlier ones, but still some
