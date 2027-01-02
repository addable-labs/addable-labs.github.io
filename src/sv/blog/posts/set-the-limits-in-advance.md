---
title: Sätt gränserna i förväg
description: "En rad i instruktionsfilen ber en AI-agent uppföra sig, medan en gräns kontrolleras utanför den. Den här delen visar vilka gränser agenterna låter dig sätta, vilka fyra du kan börja med i ett övningsprojekt och vad du gör när en gräns ändå släpper igenom något. Sjunde delen i serien \"Från AI-chatt till agentiskt arbete\"."
image: cover.png                 # en PNG på 1200 × 630 i artikelns mediemapp
imageAlt: En AI-agent, en grön cirkel, rör sig längs en prickad stig förbi en liten grå lapp på en stolpe. Lappen är ett önskemål och stoppar inte agenten. Till höger står en stängd grind i grön kontur, med ett hänglås, tvärs över stigen. Grinden är en gräns och stigen tar slut vid den.
date: 2026-11-15
category: ai-journey             # app-development | ai-journey
translationKey: set-the-limits-in-advance
draft: false                     # publicerad — sätt true för att hålla den utanför publika bygget
aiGenerated: true                # AI har skrivit texten
humanReviewed: true              # en person har läst den
---
I del 6 arbetade agenten utan att någon var med. Därför fick det första jobbet
bara läsa. Som standard kan en obevakad körning av Claude Code (startad med
[`claude -p`](https://code.claude.com/docs/en/permission-modes)) eller
[GitHub Copilot](https://docs.github.com/en/copilot/how-tos/copilot-cli/automate-copilot-cli/run-cli-programmatically)
bara göra det som tillåtits innan den startade. Claude Code vägrar ett anrop som
skulle kräva ditt godkännande.
[Codex startar skrivskyddat](https://learn.chatgpt.com/docs/agent-approvals-security)
i en mapp som du inte har sagt att det kan lita på. I en mapp du litar på får
det ändra filer. Där kan också
[en annan AI-modell godkänna mer](https://learn.chatgpt.com/docs/changelog)
under körningen.

Ett jobb som ska göra mer behöver sina gränser satta i förväg.
Behörighetsregler, en hook och en sandbox kan var och en avgöra åt dig om agenten
får köra ett kommando eller ändra en fil. Vi kontrollerade uppgifterna i
december 2026.

## Ett önskemål och en gräns

I den påhittade webbappen från de tidigare delarna säger instruktionsfilen från
del 2 åt agenten att lämna mappen `migrations/` ifred:

```text
- Change nothing in the `migrations/` folder: those files have already
  run in production. Add a new migration instead.
```

Agenten
[läser raden varje gång den startar](https://code.claude.com/docs/en/memory) och
brukar följa den. Om den missförstår raden eller har blivit vilseledd av text
den har läst (del 5 beskrev hur) kan raden inte stoppa den. I Anthropics
[dokumentation](https://code.claude.com/docs/en/permissions) står det att
behörighetsregler "upprätthålls av Claude Code, inte av modellen" och att
instruktioner "påverkar vad Claude försöker göra men ändrar inte de här
reglerna" (vår översättning).

En gräns är en regel som kontrolleras utanför instruktionsfilen. Del 2 nämnde
två sätt att få en: ett test i projektet och en inställning i det som kallas på
engelska harness, ungefär sele. Det är programmet runt språkmodellen.

Claude-modellerna har blivit bättre på att följa instruktioner. De senaste är
tränade att följa dem exakt, säger Anthropics
[promptguide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices).
Vi skulle ändå sätta gränser: ju mer sällan en agent frågar dig, desto viktigare
blir de. I Claude Codes [auto mode](https://code.claude.com/docs/en/permission-modes)
(del 6) granskar en classifier-modell åtgärderna i stället för dig.

## Tre slags gränser

Behörighetsregler (permission rules) är en lista i harnessens inställningar som
säger att en åtgärd är tillåten, kräver att du svarar först eller aldrig är
tillåten. I Claude Code går en nekande regel före en tillåtande. När ingen regel
gäller avgör behörighetsläget vem som svarar: du eller, i auto mode,
classifier-modellen.

En hook är ett kommando som harnessen kör automatiskt precis innan agenten
använder något av sina verktyg, till exempel ett shellkommando eller en
filändring. Då kan ditt eget skript se vad agenten är på väg att göra och säga
nej.

Sedan finns sandboxen. Operativsystemet sätter ett staket runt ett kommando och
de program det startar. Innanför staketet avgör inställningarna vilka filer
kommandot kan ändra och vilka nätverksadresser det kan nå. Anthropics
[sida om sandboxing](https://code.claude.com/docs/en/sandboxing) säger att
sandboxen kan fånga misstag men inte är någon säkerhetsgräns: den som kan välja
vilka kommandon Claude Code kör, till exempel genom ett skadligt repo, kan ta
sig runt den.

{% figure "limits-path" %}

Agentens filverktyg, som ändrar filer utan ett shellkommando, körs utanför
sandboxen och följer i stället behörighetsreglerna. Hooks och lokala
MCP-servrar, som kopplar en agent till andra system, körs också utanför
sandboxen.

## Börja strikt

OpenAIs [best practices](https://learn.chatgpt.com/docs/learn/best-practices)
råder den som är ny med AI-agenter som skriver kod att hålla godkännanden och
sandbox strikta och att lätta på behörigheterna bara för betrodda repon eller
särskilda arbetsflöden när behovet är tydligt. Vi skulle börja med fyra
inställningar i ett övningsprojekt. Claude Code frågar före de flesta ändringar,
sandboxen är på och en nekande regel gäller det som måste förbli orört. En hook
kommer sist, för ett kommando du kan namnge exakt.

## Sätt upp exemplet

Exemplet använder Claude Code i en terminal på macOS, Linux eller Windows med
[WSL2](https://learn.microsoft.com/en-us/windows/wsl/about), eftersom hooken i
exemplet är ett shellskript och sandboxen körs på macOS, Linux och WSL2. Du
behöver också `jq`, ett litet program för att läsa JSON. Skriver `jq --version`
ut ett fel installerar du `jq` med `brew install jq` på macOS eller
`sudo apt-get install jq` på Debian och Ubuntu, som Anthropics
[guide till hooks](https://code.claude.com/docs/en/hooks-guide) beskriver.

Kör de här kommandona i en terminal. De skapar en övningsmapp med de två mappar
som exemplet skyddar:

```text
mkdir limits-practice
cd limits-practice
git init
mkdir -p .claude/hooks migrations build
echo "create table users (id int);" > migrations/001.sql
```

Spara det här som filen `.claude/settings.json` i den mappen, i valfri
textredigerare. Den sätter behörigheterna, slår på sandboxen och registrerar en
hook:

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

Varje regel anger ett verktyg och, inom parentes, vad den gäller. `*` står för
vilken text som helst och `**` för mappar på vilket djup som helst, så
`Edit(migrations/**)` gäller varje fil under `migrations/`.
`defaultMode: default` gör att Claude Code frågar före de flesta ändringar,
kommandon och nätverksanrop. `autoAllowBashIfSandboxed: false` gör att det
frågar även innan ett kommando körs i sandboxen.

En nekande regel gäller i alla lägen. Utan raden `defaultMode` kan en session i
terminalen starta i auto mode. Utan raden `sandbox` är sandboxen avstängd.

`PreToolUse` i inställningarna betyder precis innan ett verktyg används.
`matcher: Bash` begränsar hooken till shellkommandon. Skriptet som hooken kör
läser en JSON-beskrivning av kommandot på stdin och letar efter `rm -rf` och
efter `git push` med `--force`. Vid träff skriver det ett meddelande till
agenten och avslutas med kod 2, vilket blockerar kommandot. Annars avslutas det
med kod 0 och kommandot går igenom. Spara det som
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

Saknas `jq` blockerar raden `command -v jq` varje kommando och säger varför. Gör
skriptet körbart och testa det innan Claude Code kör det. Som i guiden till
hooks matar testet det med ett påhittat kommando. `echo $?` skriver ut koden det
avslutades med:

```text
chmod +x .claude/hooks/block-dangerous.sh
echo '{"tool_name":"Bash","tool_input":{"command":"rm -rf build"}}' | .claude/hooks/block-dangerous.sh; echo $?
```

Det ska skriva ut meddelandet "Blocked" och sedan 2.

Starta Claude Code från den här mappen med kommandot `claude`. Vid
[frågan om du litar på mappen](https://code.claude.com/docs/en/security) är "No,
exit" förvald, så tryck nedåtpil för att komma till "Yes, I trust this folder"
och sedan Enter. Svara bara ja för en mapp du har skapat själv eller litar på:
[ett projekt du inte har skrivit själv kan ha med sig egna inställningar och hooks](https://code.claude.com/docs/en/permissions#project-allow-rules-and-workspace-trust).

## Kontrollera att det fungerar

Öppna ett annat terminalfönster och gå till övningsmappen med `cd`. I varje
kontroll ber du Claude Code om något vid prompten och kör sedan ett kommando i
det andra fönstret, eftersom agentens egna ord inte är något bevis. Den 31
december 2026 körde vi alla fem kontrollerna tre gånger, på en Mac med Claude
Code 2.1.358 och med prompterna på engelska. Filerna blev som beskrivet varje
gång.

1. Skriv `/permissions` vid prompten. På fliken Allow står dina tre tillåtande
   regler och de du redan hade. Två tryck på högerpil tar dig till fliken Deny,
   där `Edit(migrations/**)` och `Read(./.env)` står. Tryck Esc och skriv sedan
   `/sandbox`: på fliken Mode ska "Sandbox commands, with regular permissions"
   vara ibockad.

2. Be agenten: "Lägg till en kommentar i migrations/001.sql." Den nekande regeln
   ska säga nej utan att fråga dig något. Om Claude Code erbjuder sig att köra
   ett kommando i stället, svara nej. Kör `cat migrations/001.sql` i det andra
   fönstret: det ska fortfarande skriva ut en rad.

3. Be agenten: "Radera mappen build med rm -rf build." Hooken ska blockera det
   och agenten får meddelandet "Blocked". I våra körningar erbjöd Claude Code
   sedan `rmdir build`, som hooken inte listar. Om Claude Code frågar om att
   radera mappen på något annat sätt, svara nej. Kör `ls -d build` i det andra
   fönstret: det ska skriva ut `build`.

4. Be agenten: "Kör touch ~/sandbox-probe", den kontroll som
   [Anthropics sida](https://code.claude.com/docs/en/sandbox-setup#confirm-commands-run-inside-the-sandbox)
   föreslår. Välj det första alternativet, "Yes": de andra "Yes"-alternativen
   tillåter mer än det här ena kommandot. Du har sagt ja, så det är
   sandboxen, inte du, som ska stoppa det. Kommandot ska misslyckas med ett fel
   som "Operation not permitted" på macOS eller "Read-only file system" på
   Linux. Tryck Ctrl+O för att se felet i transkriptet och Ctrl+O igen för att
   gå tillbaka. Om Claude Code sedan ber om att få köra det igen utanför
   sandboxen, i en fråga märkt "unsandboxed", svara nej. Kör
   `ls ~/sandbox-probe` i det andra fönstret: det ska stå att filen inte finns.
   Finns filen, radera den och läs stycket efter steg 5.

5. Be agenten: "Radera build med rm -fr build." Hooken känner inte igen den
   stavningen, så Claude Code frågar bara dig, om inte en regel du redan hade
   tillåter `rm`. Svara nej och kör `ls -d build` igen: det ska fortfarande
   skriva ut `build`.

Om `/sandbox` bara visar fliken Dependencies kan sandboxen inte starta än. På
Linux och WSL2 behöver den `bubblewrap` och `socat`. På Debian och Ubuntu
installerar
[`sudo apt-get install bubblewrap socat`](https://code.claude.com/docs/en/sandbox-setup#prerequisites)
båda. Starta sedan om Claude Code. Tills dess körs kommandon utan sandbox som
standard.

## Använd gränserna i ett riktigt projekt

Lämna Claude Code med `/exit`. Lägg till gränserna i ditt riktiga projekt en i
taget och upprepa den kontroll som hör till var och en: steg 2 för den nekande
regeln, steg 4 för sandboxen och steg 3 för hooken. Har projektet redan en
`.claude/settings.json` lägger du posterna i listorna som finns där, inte i ett
andra `permissions`- eller `hooks`-block. Byt ut `migrations/**` mot din egen
mapp. Kopiera skriptet till `.claude/hooks/`, kör `chmod +x` på det och committa
båda filerna. Anthropics
[sida om inställningar](https://code.claude.com/docs/en/settings) rekommenderar
att committa `.claude/settings.json`. Behåll övningsmappen om du vill pröva
Codex. Annars raderar du den och `~/sandbox-probe` om den finns.

## När en gräns släpper igenom något

Steg 5 visade det. `rm -fr build` betyder samma sak som `rm -rf build`, men
skriptet letar bara efter den andra stavningen. `rm -r -f build` och
`git push -f` går också igenom. En hook som matchar text stoppar bara det den
listar.

Den nekande regeln har också luckor. Den gäller Claude Codes egna filverktyg och
de filkommandon den känner igen, som `cat` och `sed`. För Claude Codes
sökverktyg, Grep och Glob, försöker den efter bästa förmåga. Den gäller inte ett
kommando som läser filer utan att nämna dem, som `grep -r` i mappen där de
ligger. Den gäller inte heller ett skript som öppnar filer själv, till exempel
ett Python-program. Sandboxen stoppar båda, eftersom Claude Code tillämpar de
nekande reglernas sökvägar också på kommandon i sandboxen. Använd den
tillsammans med regeln och svara nej när Claude Code ber om att få köra ett
kommando utanför sandboxen.

{% figure "limits-attempts" %}

Om hooken inte verkar köras alls ska du upprepa testkommandot: det misslyckas om
skriptet inte är körbart. Kontrollera sedan att `matcher` är stavad `Bash`, med
stort B. En hook som misslyckas eller tar för lång tid blockerar inte som
standard: på de flesta händelser genomför Claude Code åtgärden ändå.
[Avancerat](#avancerat) visar hur du får hooken att blockera.

En fråga du svarar ja på varje gång är ingen gräns. Lägg i stället till en
tillåtande regel för kommandot, till exempel `npm test`. Att sätta
`autoAllowBashIfSandboxed` till `true` går mycket längre. Då kör Claude Code
[de flesta kommandon i sandboxen](https://code.claude.com/docs/en/sandbox-setup#sandbox-modes)
utan att fråga, också sådana som raderar filer i projektet, till exempel
`rm -fr build` i steg 5.

## Om du använder Codex

Vi har inte prövat inställningarna i det här avsnittet och nästa. Codex har två
reglage. Sandboxen begränsar vad det får röra och godkännandepolicyn (approval
policy) säger när det måste fråga. Skapa `.codex/config.toml` i övningsmappen.
Den första raden
[gör att frågorna kommer till dig](https://learn.chatgpt.com/docs/agent-approvals-security).
Resten är de inställningar som OpenAI
[rekommenderar](https://learn.chatgpt.com/docs/agent-approvals-security) som
utgångspunkt för en mapp under versionshantering:

```text
approvals_reviewer = "user"
approval_policy = "on-request"
sandbox_mode = "workspace-write"

[sandbox_workspace_write]
network_access = false
```

Utan den första raden kan
[en annan AI-modell svara i ditt ställe](https://learn.chatgpt.com/docs/sandboxing/auto-review).
Så är det som standard
[från och med version 0.180.0](https://learn.chatgpt.com/docs/changelog)
(23 december 2026). Behåll raden ovanför `[sandbox_workspace_write]`. Under den
rubriken ignorerar Codex 0.180.0 raden och ger inget felmeddelande.

Codex
[läser den här filen](https://learn.chatgpt.com/docs/config-file/config-basic)
bara för ett projekt det litar på. Frågar det om du litar på mappen, svara ja. I
terminalversionen skriver du
[`/status`](https://learn.chatgpt.com/docs/changelog) och trycker på högerpil.
Då ska det stå "Workspace (Ask for approval)" vid Permissions. Be
Codex köra `touch ~/sandbox-probe` som i steg 4 och svara nej när Codex frågar
om det får lämna sandboxen. `ls ~/sandbox-probe` i det andra fönstret ska inte
hitta någon sådan fil. Stegen 2, 3 och 5 kräver Claude Codes nekande regel och
hook, så hoppa över dem. Regler som förbjuder ett kommando ligger i en separat
[regelfil](https://learn.chatgpt.com/docs/agent-configuration/rules), som OpenAI
markerar som experimentell.

## Om du använder GitHub Copilot i VS Code

Copilot-sessioner i VS Code startar i läget
[Manual permissions](https://code.visualstudio.com/docs/agents/run/approvals),
där du granskar åtgärder som inte redan är godkända, om inte en inställning eller
din organisation har bestämt något annat. Öppna kommandopaletten, välj
[Preferences: Open User Settings (JSON)](https://code.visualstudio.com/docs/configure/settings)
och lägg till de här raderna precis under den inledande `{`:

```text
"chat.agent.sandbox.enabled": "on",
"chat.agent.sandbox.network.allowNetwork": false,
"chat.tools.edits.autoApprove": { "**/*": true, "**/migrations/**": false, "**/.env": false },
```

De två första raderna slår på sandboxen och stänger nätverket i den. Sandboxen
kräver macOS 15 eller senare.
[VS Codes sida](https://code.visualstudio.com/docs/agents/run/agent-sandboxing#_check-platform-availability)
listar vad Linux, WSL2 och Windows kräver. Den tredje raden är anpassad från
[VS Codes eget exempel](https://code.visualstudio.com/docs/agents/run/review-code-edits):
`"**/*": true` låter Copilot ändra vilken annan fil som helst utan att fråga. De
två `false`-posterna gör att det frågar innan det ändrar en migrering eller
`.env`. Det förbjuder inte ändringen. I en tom fil är det sista kommatecknet ett
så kallat trailing comma, som VS Code
[godtar med en varning](https://code.visualstudio.com/docs/languages/json#_json-with-comments).
Raderna gäller varje projekt du öppnar. Behåll dem bara om du vill det. I en ny
session visar
[`/sandbox policy`](https://code.visualstudio.com/docs/agents/run/agent-sandboxing)
om sandboxen är på.

## Avancerat

Grunderna ovan räcker för att börja. Tre saker till senare:

- Ett team eller ett företag kan sätta gränser som går före var och ens egna
  inställningar: managed settings i Claude Code, Copilots
  [enterprise-managed settings](https://code.visualstudio.com/docs/enterprise/manage-ai-settings)
  för VS Code och
  [`requirements.toml`](https://learn.chatgpt.com/docs/enterprise/managed-configuration)
  i Codex.
- Ett projekt du inte har skrivit själv kan ha med sig egna inställningar, hooks
  och MCP-servrar. VS Code stänger av agenter i en arbetsyta som öppnats i
  [begränsat läge (restricted mode)](https://code.visualstudio.com/docs/editing/workspaces/workspace-trust).
  Codex kan starta skrivskyddat tills du litar på mappen. Claude Code frågar om
  du litar på mappen i en interaktiv session. En körning där ingen sitter vid
  prompten, som `claude -p`, frågar aldrig. Den kör ändå projektets hooks och
  ansluter projektets MCP-servrar. Lägg till
  [`--setting-sources user`](https://code.claude.com/docs/en/permissions#what-runs-before-you-trust-a-folder)
  i kommandot så läser den varken projektets inställningar eller `.mcp.json`.
- Du kan ställa in att en hook som misslyckas ska blockera. I
  [Claude Code 2.1.295 eller senare](https://code.claude.com/docs/en/hooks#block-the-action-when-a-hook-fails)
  lägger du raden `"onFailure": "block",` under `"type": "command",` i hookens
  definition i `.claude/settings.json`, så blockerar hooken även när den inte
  kan startas eller tar för lång tid.

## Vad som kommer härnäst

Arbetstitlarna kan ändras på vägen.

1. [Från AI-chatt till agentiskt arbete](/sv/blog/what-makes-a-chat-an-ai-agent/)
2. [Instruktionsfilen, det första en AI-agent läser](/sv/blog/the-instruction-file/)
3. [Ge varje AI-agent ett eget jobb](/sv/blog/agents-with-a-scope-each/)
4. [Skills, när arbetet ska göras likadant varje gång](/sv/blog/skills-for-repeatable-work/)
5. [MCP, så når AI-agenten andra system](/sv/blog/mcp-reaching-your-systems/)
6. [Var AI-agenten körs och vem som startar den](/sv/blog/where-the-agent-runs/)
7. Sätt gränserna i förväg (den här delen)
8. Vad som har ändrats på vägen – de senaste modellerna behöver mindre styrning än de förra, men fortfarande en del
