---
title: Where the AI agent runs and who starts it
description: "An agent that runs with nobody beside it cannot ask anyone, so a good first job to run on its own is one that can only read. This part follows the same agent to five places, from the editor to a schedule and the vendor's cloud. It says what goes along to a run in the cloud and ends with a first job that runs by itself every morning. The sixth part of the series \"From AI chat to agentic work\"."
image: cover.png                 # a 1200 × 630 PNG in the article's media directory
imageAlt: An AI agent, a green circle, works on a small workbench where nobody is watching. A clock with one green hand at a morning hour stands to its left and starts it. To its right a finished sheet with the result and a tick, glowing green, waits on a small table. At the far right an empty chair stands in grey.
date: 2026-11-15
category: ai-journey             # app-development | ai-journey
translationKey: where-the-agent-runs
draft: false                     # published — set true to keep it out of the public build (see README)
aiGenerated: true                # AI produced this text
humanReviewed: true              # a person has read it
---

When nobody is there, nobody can answer the agent's questions, so a good first
job to run on its own is one that can only read.

This part follows the same agent when it runs with nobody sitting beside it:
started by a schedule or by something that happens in GitHub, or running on the
vendor's computers instead of yours. Until now you have started the agent
yourself and followed its steps in the chat or the editor. That was true even
after part 5 gave it a way to reach systems outside your files, such as an issue
tracker. Part 1,
[From AI chat to agentic work](/blog/what-makes-a-chat-an-ai-agent/), said that
an agent can run in an editor, in a terminal, on a schedule or in a CI job,
which runs on a server when something happens in your repository.

## A summary nobody has to ask for

A made-up example: the developer of the web app from the earlier parts wants a
short summary of yesterday's commits ready every morning. Today the developer
opens the agent in the editor, asks for the summary and pastes it into the
team's chat.

{% figure "daily-summary" %}

The job changes nothing in the project. It only reads the history and writes a
few lines, which makes it a safe first job to move out of the editor. The
developer will run it as a CI job that starts on a schedule. The summary will
wait on a GitHub page. Sending it on to the team's chat is a later step.

## The same agent in five places

A fifth place belongs with the four from part 1: the vendor's own cloud, where
you start the agent and it runs on the vendor's computers.

| Where it runs | Who starts it | Who is there while it runs | Good for |
| --- | --- | --- | --- |
| In the editor | You | You, beside it | Asking and checking as you go |
| In the terminal | You | You | The same, plus scripts |
| In CI, when something happens | An event, such as a comment on a pull request | Nobody; you read the result later | Checks that run when something happens |
| On a schedule | The schedule | Nobody | The same job every morning |
| In the vendor's cloud | You, from a browser or a phone | You, or nobody: it keeps running if you close your laptop | A long task that goes on while your laptop is closed |

We would start where you can follow what the agent does, in the editor or the
terminal. We would move a job out when you ask for the same thing again and
again and can judge the result by reading it. A job that must run by itself
every morning belongs on a schedule. The vendor's cloud may still be the easiest
first try, since you start it from a browser and write no file.

Whichever place you choose, an agent running unattended should get no more than
it needs and should not act on text from people you do not know. By default,
[Claude Code](https://code.claude.com/docs/en/github-actions#who-can-trigger-runs)
and [Codex](https://learn.chatgpt.com/docs/github-action#manage-privileges)
start on GitHub only for people with write access to the repository. But the
text they read there may still come from an outsider, with instructions to the
agent in it. A [2026 study](https://arxiv.org/abs/2606.09935v2) tested agents
from four vendors in real GitHub workflows that an outsider's contribution can
start without anyone's approval. Each vendor's agent was open to at least one
high-severity attack in the set-ups tested, most seriously through an
instruction file in an unmerged pull request.

## What goes along to a run in the cloud

A run in the vendor's cloud starts from a copy of your repository, not from your
computer. A CI job has a copy only if one of its steps checks the repository
out. Anthropic's
[documentation](https://code.claude.com/docs/en/cloud-environments) lists what
comes along. What is only on your own machine does not. Nor do the `allow` rules
in the repository's settings, the ones that let the agent do something without
asking.

In Claude Code's cloud sessions, the repository's instruction file from part 2
and its skills from part 4 go along, because they are part of the copy. So does
the repository's `.mcp.json` from part 5, in a session with one repository. The
versions of these files in your home folder, the MCP servers you added only for
yourself and sign-ins that need a browser stay behind. The documentation's
advice is to commit your own configuration to the repository.

{% figure "what-goes-along" %}

OpenAI's
[documentation](https://learn.chatgpt.com/docs/environments/cloud-environments)
says the same of skills: the ones stored in the repository are available in
cloud tasks, and personal skills from your computer are not synced.

## When nobody is there

In the editor, you are there to answer when the agent stops and asks. In Claude
Code you are now asked less: since version 2.1.283, an interactive session in
the terminal or in VS Code starts by default in
[auto mode](https://code.claude.com/docs/en/permission-modes) on every plan.
There a classifier model reviews the actions instead of you and blocks the ones
it judges risky. Earlier versions started in auto mode only on some plans, and
versions before 2.1.228 never did. Where a session did not start in auto mode,
it started in Manual mode, in which Claude Code asks before most actions that
edit files, run commands or reach the network.

A job that starts on a schedule has nobody to answer. By default, an unattended
run of Claude Code (started with
[`claude -p`](https://code.claude.com/docs/en/permission-modes)),
[Codex](https://learn.chatgpt.com/docs/non-interactive-mode) or
[GitHub Copilot](https://docs.github.com/en/copilot/how-tos/copilot-cli/automate-copilot-cli/run-cli-programmatically)
can do only what was allowed before it started. Claude's GitHub Action, which
runs Claude Code in a CI job, is different. It starts in
[auto mode](https://github.com/anthropics/claude-code-action/blob/v1/docs/usage.md#permission-mode),
where Claude may edit files and a safety review decides about the rest. The file
below turns that off, so the first job only reads. [Part 7](#part-7) goes
through how to set those limits, and what else can answer in your place.

## Claude Code, Codex and GitHub Copilot

We checked the facts in December 2026, and some of them may have changed since.

All three can run in
[GitHub Actions](https://docs.github.com/en/actions/get-started/understand-github-actions),
GitHub's own service for CI jobs. A job there is described by a workflow file, a
YAML file kept in the repository's `.github/workflows` folder. The three jobs
below share one file and differ in one step, so the file comes first, with a
place left for the agent's step:

```text
name: Daily summary
on:
  schedule:
    - cron: "30 9 * * *"
  workflow_dispatch:
jobs:
  summary:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v6
        with:
          fetch-depth: 0
      # the step for your agent goes here
```

`schedule` and
[`cron`](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows)
start the job at 09:30 UTC every day (`30 9 * * *`; 10:30 or 11:30 in Sweden),
and `workflow_dispatch` adds a Run workflow button to GitHub, for starting it by
hand. `permissions` limits the job's `GITHUB_TOKEN`, the token that GitHub gives
each job, to reading the repository, and `timeout-minutes` makes GitHub cancel
the job after ten minutes. `name` is what the repository's Actions tab shows for
the job, and `runs-on` picks the runner, the machine that runs it. The first
step checks the repository out onto the runner, with `fetch-depth: 0` so that
`git log` can see yesterday's commits.

In **Claude Code**, the
[GitHub Action](https://code.claude.com/docs/en/github-actions) runs the agent
in CI, either when someone mentions `@claude` in a comment or, with a prompt, on
any GitHub event, such as a schedule. It needs the Claude GitHub app installed
on the repository, and a second line under `permissions`, `id-token: write`,
which it uses to sign in to GitHub as that app. The step allows one GitHub MCP
tool, `mcp__github__list_commits`, which lets Claude read the commits through
GitHub's API. It is adapted from Anthropic's own example: we left out the issues
and the model setting, wrote the prompt ourselves and added two lines:

- `--permission-mode default` makes Claude Code refuse changes that the file
  does not allow. Without it the job can do more than read.
- `display_report: "true"` puts Claude's answer on the run's summary page,
  because the action hides it in the log. Anyone who can open the run can read
  it there. Anthropic
  [advises the line](https://code.claude.com/docs/en/github-actions#run-on-a-schedule)
  only if you trust everyone who writes the commits that Claude reads.

{% raw %}
```text
      - uses: anthropics/claude-code-action@v1
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
          prompt: "Summarise yesterday's commits in ten lines"
          display_report: "true"
          claude_args: |
            --permission-mode default
            --allowedTools "mcp__github__list_commits"
```
{% endraw %}

In OpenAI's **Codex**, the
[Codex action](https://learn.chatgpt.com/docs/github-action) runs the agent in
CI. The action's page shows only an example that starts on a pull request, so
this step is assembled from the action's list of settings. The `read-only`
setting lets Codex look at the files and change none, and `output-file` saves
its answer in a file that the last line prints.

{% raw %}
```text
      - uses: openai/codex-action@v1
        with:
          openai-api-key: ${{ secrets.OPENAI_API_KEY }}
          prompt: "Summarise yesterday's commits in ten lines"
          sandbox: read-only
          output-file: summary.md
      - run: cat summary.md
```
{% endraw %}

**GitHub Copilot** runs in CI with `copilot -p`, which runs one prompt and
exits. This step is adapted from the example on GitHub's
[page about automating it with Actions](https://docs.github.com/en/copilot/how-tos/copilot-cli/automate-copilot-cli/automate-with-actions):
we shortened the prompt and let the answer go to the log instead of a file. The
`--allow-tool` flag allows git commands, and `--no-ask-user` turns off Copilot's
interactive question prompt. The token is a fine-grained personal access token,
which you create in your GitHub settings, with the "Copilot Requests"
permission. Grant it only that permission. Then neither this token nor the job's
own `GITHUB_TOKEN`, which the `permissions` lines above limit to reading, can
write to your repository. A git command the agent runs therefore cannot change
it. In a repository that an organisation owns, GitHub recommends
[the job's own `GITHUB_TOKEN`](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli-in-actions)
instead, with `copilot-requests: write` under `permissions` and no stored
secret.

{% raw %}
```text
      - uses: actions/setup-node@v7
      - run: npm install -g @github/copilot
      - env:
          COPILOT_GITHUB_TOKEN: ${{ secrets.PERSONAL_ACCESS_TOKEN }}
        run: copilot -p "Summarise yesterday's commits in ten lines" --allow-tool='shell(git:*)' --no-ask-user
```
{% endraw %}

We have checked that each file is valid YAML and that its settings are on the
vendor's page, but we have not run the jobs. Running them takes a key or a token
from the vendor and a repository of our own, so try them first where nothing
depends on them.

In the vendor's cloud,
[`claude --cloud`](https://code.claude.com/docs/en/claude-code-on-the-web)
starts a session on Anthropic's computers, and
[Codex Cloud](https://learn.chatgpt.com/docs/cloud) gives each task a workspace
of its own. GitHub Copilot can run a session in a
[cloud sandbox](https://docs.github.com/en/copilot/concepts/security-governance-and-network-settings/about-cloud-sandboxes),
an isolated Linux environment that GitHub creates for the session, if your plan
and your organisation allow it.

## Check that it works

Try the prompt in the agent, in the repository's folder, first. Then press Run
workflow (step 3 below) and open the run that starts. For Claude Code, the
answer is on the run's summary page. For Codex and Copilot, open the job
`summary` and read the log of the last step in the file. The answer should list
yesterday's commits and no others. Compare it with this command, which you run
in a terminal in the repository's folder:

```text
git log --since="yesterday 00:00" --until="today 00:00" --oneline
```

## What it costs

A daily job costs something every day. A run in CI uses two things: the agent's
usage and GitHub Actions minutes. GitHub counts Copilot's usage as
[AI credits](https://docs.github.com/en/copilot/how-tos/manage-and-track-spending/monitor-ai-usage),
which you generally cannot trace to a single prompt or session. After the first
week, look at the usage of the account that the key belongs to.

## Troubleshooting

If nothing appears under Actions, check where the file is. GitHub reads workflow
files from the `.github/workflows` folder, and a schedule or a Run workflow
button works only when the file is on the default branch, usually `main`.

If the run fails in the agent's step, open that step's log. Check that the
secret exists and that its name is spelled exactly as in the file. For Claude
Code, also check the line `id-token: write` and that the Claude GitHub app is
installed on the repository.

If the run succeeds but the answer is empty or wrong, a tool may have been
refused. Check which tools the prompt needs, and allow exactly those in the
file.

If the run starts at a different time from the one you expected, remember that
the times in a schedule are UTC unless the file sets a `timezone`. GitHub also
says that a schedule can be delayed when many workflows start at once, such as
at the start of every hour, and advises another time of the hour. That is why
the file uses 09:30.

## Start small

For a first job we would choose one that runs unattended, repeats and has a
result you can check, such as the summary. We would give it no way to write. If
a later job must write, we would add that one tool and nothing else.

1. In a private repository with some commits from yesterday, open the Add file
   menu on GitHub and choose Create new file. In the file name field, type this
   path; a `/` starts a new folder:

   ```text
   .github/workflows/daily-summary.yml
   ```

   In the text box, paste the file from above, with the step for your agent in
   place of its last line. For Claude Code, also add `id-token: write` under
   `permissions`. Press Commit changes and commit to the default branch, usually
   `main`.

2. Store the key as a secret, which is how GitHub keeps a sensitive value for
   its jobs. For Claude Code that is a Claude API key, for Codex an OpenAI API
   key and for Copilot the token described above. In the repository's Settings,
   open Secrets and variables, then Actions, then New repository secret. Give it
   the name the file uses and paste the key as its value. The key goes in the
   secret, never in the file. For Claude Code, also install the
   [Claude GitHub app](https://github.com/apps/claude) on the repository.

3. Open the Actions tab, pick Daily summary in the list on the left and press
   Run workflow above the list of runs. Choose the default branch in the box
   that opens and press Run workflow again.

4. Open the run that appears. When it is done, read the answer, as described
   above, and compare it with the history. If it failed, see Troubleshooting.

5. Leave the schedule on when the answer is right. After a few mornings, look in
   the Actions tab for a run from each of them.

## Advanced

The basics above are enough to start. Three things for later:

- A job that changes code should leave a branch or a pull request, so that you
  read the change before it counts. [Part 7](#part-7) covers the permissions
  such a job needs.
- A workflow can sign in without a key stored as a secret, through workload
  identity federation:
  [Claude's action](https://code.claude.com/docs/en/github-actions#set-up-for-an-organization)
  exchanges the workflow's GitHub OpenID Connect token, which GitHub generates
  for each run to identify the workflow, for access to the Claude API.
- [GitHub Agentic Workflows](https://blog.github.com/changelog/2026-10-28-github-agentic-workflows-generally-available/)
  are automation that you write in markdown. They run with read-only permissions
  by default, and GitHub
  [recommends them](https://docs.github.com/en/copilot/how-tos/copilot-cli/automate-copilot-cli/automate-with-actions#recommended-approach-github-agentic-workflows)
  over calling `copilot` in a step of your own.

## What comes next

The working titles may change along the way.

1. [From AI chat to agentic work](/blog/what-makes-a-chat-an-ai-agent/)
2. [The instruction file, the first thing an AI agent reads](/blog/the-instruction-file/)
3. [Give each AI agent a job of its own](/blog/agents-with-a-scope-each/)
4. [Skills, for work that must be done the same way every time](/blog/skills-for-repeatable-work/)
5. [MCP, how an AI agent reaches other systems](/blog/mcp-reaching-your-systems/)
6. Where the AI agent runs and who starts it (this part)
7. <span id="part-7"></span>[Set the limits in advance](/blog/set-the-limits-in-advance/)
8. What has changed along the way — the latest models need less steering than earlier ones, but still some
