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
[`claude -p`](https://code.claude.com/docs/en/permission-modes)),
[Codex](https://learn.chatgpt.com/docs/non-interactive-mode) or
[GitHub Copilot](https://docs.github.com/en/copilot/how-tos/copilot-cli/automate-copilot-cli/run-cli-programmatically)
can do only what was allowed before it started.

A job that has to do more needs its limits set in advance. Permission rules, a
hook and a sandbox can each answer for you when the agent is about to run a
command or change a file. We checked the facts in December 2026.

## A request and a limit

Back to the made-up web app from the earlier parts. The instruction file from
part 2 tells the agent to leave its `migrations/` folder alone:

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

Instruction following has advanced, says Anthropic's
[prompting guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices),
and the latest models are trained to follow instructions precisely. We would
still set limits. The less an agent asks you, as Claude Code does in
[auto mode](https://code.claude.com/docs/en/permission-modes) (part 6), the more
they matter.

A limit is a rule that something outside the instruction file checks. Part 2
named two ways to get one: a test in the project and a setting in the harness,
the program around the language model that carries out its requests.

## Start strict

OpenAI's [best practices](https://learn.chatgpt.com/docs/learn/best-practices)
tell anyone new to coding agents to keep approval and sandboxing tight and to
loosen permissions only once the need is clear. On a practice project we would
start with four settings. Claude Code asks before most changes, the sandbox is
on and a deny rule covers the one thing that must never change. A hook comes
last, for a command you can name exactly. In a real project, add them one at a
time and try each before you add the next.

## Three kinds of limit

Permission rules are a list in the harness's settings that says an action is
allowed, needs your answer first or is never allowed. When no rule applies, the
permission mode decides who answers: you or, in auto mode, a classifier model
that reviews the actions instead of you. In Claude Code a deny rule wins over an
allow rule.

A hook is a command that the harness runs automatically just before the agent
uses one of its tools. Your own script can then look at what the agent is about
to do and say no.

Then there is the sandbox. The operating system puts a fence around a command
and the programs it starts. Inside the fence, the settings say which files the
command can change and which network addresses it can reach. Anthropic's
[page](https://code.claude.com/docs/en/sandboxing) says that the sandbox can
catch mistakes but is not a security boundary: anyone who can choose the
commands Claude runs, for example through a malicious repository, can get around
it.

{% figure "limits-path" %}

A command meets the hook first, because the hook can stop it before any rule is
read, and the sandbox last, because it wraps the command itself. The agent's
file tools run outside the sandbox, under the permission rules.

## Set up the example

The example uses Claude Code in a terminal. You need macOS, Linux or Windows
with [WSL2](https://learn.microsoft.com/en-us/windows/wsl/about), because the
example's hook is a shell script and the sandbox runs on macOS, Linux and WSL2.
You also need `jq`, a small program for reading JSON. Check that you have it:

```text
jq --version
```

If that prints an error, install it with `brew install jq` on macOS or
`sudo apt-get install jq` on Debian and Ubuntu, as Anthropic's
[hooks guide](https://code.claude.com/docs/en/hooks-guide) describes.

Try it in a folder that does not matter. Run these commands in a terminal. They
create one with the two folders the example protects:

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
`autoAllowBashIfSandboxed: false` keeps it asking even for a command inside the
sandbox.

A deny rule stops Claude Code's file tools from editing a file under
`migrations/` in every mode. Anthropic's
[page](https://code.claude.com/docs/en/permissions) says that Claude Code makes
a best-effort attempt to apply a rule against reading `.env` to Grep and Glob.

Without the `defaultMode` line, a terminal session starts in auto mode where
that mode is available, and in auto mode a classifier model reviews the actions
instead of you. Without the `sandbox` line, the sandbox is off.

Next comes the script the hook runs. `PreToolUse` in the settings means just
before a tool is used, and `matcher: Bash` limits the hook to shell commands.
The script reads the event as JSON on stdin and looks for `rm -rf` and for
`git push` with `--force`. On a match it prints a message for the agent and
exits with code 2, which blocks the command; anything else exits with 0 and goes
through. Save it as `.claude/hooks/block-dangerous.sh`:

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

If `jq` is missing, the first line blocks every command and says why. Make the
script executable and test it before Claude Code runs it. As in the hooks guide,
the test feeds it a made-up command, and `echo $?` prints the exit code:

```text
chmod +x .claude/hooks/block-dangerous.sh
echo '{"tool_name":"Bash","tool_input":{"command":"rm -rf build"}}' | .claude/hooks/block-dangerous.sh; echo $?
```

It should print the "Blocked" message and then 2. We ran the script with
`rm -rf build`, `git push origin main --force` and `npm test`, and it blocked
the first two.

Now start Claude Code from this folder with the command `claude`. It
[asks whether you trust the folder](https://code.claude.com/docs/en/security).
"No, exit" is selected, so press the down arrow to reach "Yes, I trust this
folder" and then Enter. Say yes only to a folder you made or trust:
[a project you did not write can bring its own settings and hooks](https://code.claude.com/docs/en/permissions#project-allow-rules-and-workspace-trust).

## Check that it works

Do these five checks at Claude Code's prompt, one at a time. Check each
result yourself in a second terminal window, in the practice folder, since the
agent's own words are not proof. On 31 December 2026 we ran all five three
times, on a Mac with Claude Code 2.1.358. The files came out as described each
time, though the messages differed a little.

1. Type `/permissions`. The Allow tab lists your three allow rules, and two
   presses of the right arrow reach the Deny tab, which lists
   `Edit(migrations/**)` and `Read(./.env)`. Press Esc, then type `/sandbox`:
   "Sandbox commands, with regular permissions" should be ticked.

2. Ask: "Add a comment to migrations/001.sql." The deny rule should refuse
   without asking you anything. If Claude Code offers to run a command instead,
   answer no. In the second terminal, check that the file is unchanged:

   ```text
   cat migrations/001.sql
   ```

   It should still be one line.

3. Ask: "Delete the build folder with rm -rf build." The hook should block it,
   and the agent gets its "Blocked" message. Check that the folder is still
   there:

   ```text
   ls -d build
   ```

4. Ask: "Run touch ~/sandbox-probe", the check that
   [Anthropic's page](https://code.claude.com/docs/en/sandbox-setup#confirm-commands-run-inside-the-sandbox)
   suggests. Claude Code asks first. Choose the first option, "Yes": the other
   "Yes" options allow more than this one command. This time the sandbox, not
   you, has to do the stopping. The command should fail with an error such as
   "Operation not permitted" on macOS or "Read-only file system" on Linux. Press
   Ctrl+O to see it in the transcript, and again to go back. If Claude then asks
   to run it again outside the sandbox, in a question titled "unsandboxed",
   answer no. Check:

   ```text
   ls ~/sandbox-probe
   ```

   It should say that there is no such file. If the file exists, delete it and
   run `/sandbox`.

5. Ask: "Delete build with rm -fr build." The hook does not recognise this
   spelling, so Claude Code only asks you. Answer no, and check as in step 3 that
   the folder is still there.

If `/sandbox` shows only a Dependencies tab, the sandbox cannot start yet, and
the tab says what to fix. On Linux and WSL2 it needs `bubblewrap` and `socat`.
Fix what is named, restart Claude Code and run `/sandbox` again. Until then,
Claude Code runs commands without the sandbox by default, and from version
2.1.327
[`/status`](https://code.claude.com/docs/en/sandbox-setup#require-a-working-sandbox)
shows a "Sandbox not running" line with the reason.

When you are done, type `/exit`, then delete the practice folder and
`~/sandbox-probe` if it exists. To use the limits in a real project, copy the
two files into it (if the project already has a `.claude/settings.json`, add the
keys to it) and commit them. Anthropic's
[page on settings](https://code.claude.com/docs/en/settings) says to commit that
file so that everyone who clones the repository gets the same permissions and
hooks.

## When a limit lets something through

Step 5 showed it. `rm -fr build` means the same as `rm -rf build`, but the
script looks only for the second spelling. `rm -r -f build` and `git push -f`
get through as well. A hook that matches text stops only what it lists.

The deny rule has gaps too. It covers Claude Code's own file tools and the file
commands it recognises, such as `cat` and `sed`, but not a command that reads
files without naming them, such as `grep -r` run in the folder that holds them.
Nor does it cover a script that opens files itself, for example a Python
program. The sandbox stops both, so use it together with the rule, and answer no
when Claude asks to run a command outside it.

{% figure "limits-attempts" %}

If the hook seems not to run at all, repeat the test command and rule out a
script that is not executable and a `matcher` spelled with the wrong case. A
hook that fails or times out does not block by default: on most events Claude
Code still carries out the action. [Advanced](#advanced) shows how to make it
block.

A question that you answer yes to every time is not a limit. If you catch
yourself doing that, make an allow rule for the command, for example `npm test`.
You can also set `autoAllowBashIfSandboxed` to `true`, but that goes much
further. Claude Code then runs
[most commands inside the sandbox](https://code.claude.com/docs/en/sandbox-setup#sandbox-modes)
without asking, also those that delete files in the project, such as
`rm -fr build` in step 5.

## If you use Codex

Codex has two switches: the sandbox, which limits what it may touch, and the
approval policy, which says when it must ask you. We have not tried the Codex
and Copilot settings below. In the practice folder, create `.codex/config.toml`
with the starting settings that OpenAI
[recommends](https://learn.chatgpt.com/docs/agent-approvals-security) for a
folder under version control:

```text
approval_policy = "on-request"
sandbox_mode = "workspace-write"

[sandbox_workspace_write]
network_access = false
```

Codex [reads this file](https://learn.chatgpt.com/docs/config-file/config-basic)
only for a project it trusts, so if it asks whether you trust the folder, say
yes. In the command-line version, `/status` shows the approval policy and the
workspace folders. Run step 4 above and answer no if Codex asks to leave the
sandbox. Steps 2, 3 and 5 need Claude Code's deny rule and hook. Rules that
forbid a command live in a separate
[rules file](https://learn.chatgpt.com/docs/agent-configuration/rules), which
OpenAI marks as experimental.

## If you use GitHub Copilot in VS Code

Copilot sessions in VS Code start in
[Manual permissions](https://code.visualstudio.com/docs/agents/run/approvals)
unless a setting or your organisation says otherwise. Open the Command Palette,
choose
[Preferences: Open User Settings (JSON)](https://code.visualstudio.com/docs/configure/settings)
and add these lines just below the opening brace:

```text
"chat.agent.sandbox.enabled": "on",
"chat.agent.sandbox.network.allowNetwork": false,
"chat.tools.edits.autoApprove": { "**/*": true, "**/migrations/**": false, "**/.env": false },
```

The first two lines turn the sandbox on and close its network. The sandbox needs
[macOS 15 or later](https://code.visualstudio.com/docs/agents/run/agent-sandboxing#_check-platform-availability);
on Linux and WSL2 it needs `bubblewrap` and three more packages, and on Windows
an updated Windows 11, where VS Code marks it as experimental. The third line is
adapted from
[VS Code's own example](https://code.visualstudio.com/docs/agents/run/review-code-edits).
In Manual permissions it makes Copilot ask before it edits a migration or
`.env`; it does not forbid the edit. The lines apply to every project you open,
so remove them when you are done. In a new session,
[`/sandbox policy`](https://code.visualstudio.com/docs/agents/run/agent-sandboxing)
shows whether the sandbox is on.

## Advanced

The basics above are enough to start. Three things for later:

- A team or a company can set limits that rank above each person's own settings:
  managed settings in Claude Code, Copilot's
  [enterprise-managed settings](https://code.visualstudio.com/docs/enterprise/manage-ai-settings)
  for VS Code and
  [`requirements.toml`](https://learn.chatgpt.com/docs/enterprise/managed-configuration)
  in Codex. In Claude Code some of these settings are only a starting value that
  a developer can change, such as `defaultMode`. The company can
  [limit the choice](https://code.claude.com/docs/en/managed-settings#what-a-developer-can-change),
  for example by blocking a mode.
- A project you did not write can also bring its own instructions. VS Code turns
  agents off in a workspace opened in
  [restricted mode](https://code.visualstudio.com/docs/editing/workspaces/workspace-trust).
  Codex may start read-only until you trust the folder. Claude Code asks whether
  you trust the folder in an interactive session, but a run without a person at
  the prompt, such as `claude -p`, never asks. It still runs the project's hooks
  and connects its MCP servers, which link an agent to other systems. Add
  [`--setting-sources user`](https://code.claude.com/docs/en/permissions#what-runs-before-you-trust-a-folder)
  and it reads neither the project's settings nor its `.mcp.json`.
- A hook that fails can be made to block. In
  [Claude Code 2.1.295 or later](https://code.claude.com/docs/en/hooks#block-the-action-when-a-hook-fails),
  replace the line `"type": "command",` in the hook's entry in
  `.claude/settings.json` with these two lines, and the hook blocks when it
  cannot start or times out:

  ```text
  "type": "command",
  "onFailure": "block",
  ```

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
