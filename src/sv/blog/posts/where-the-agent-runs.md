---
title: Var AI-agenten körs och vem som startar den
description: "En agent som körs utan att någon sitter bredvid kan inte fråga någon, så ett jobb som bara får läsa är ett bra första jobb att låta köra på egen hand. Den här delen följer samma agent på fem ställen, från editorn till ett schema och leverantörens moln. Den säger vad som följer med till en körning i molnet och slutar med ett första jobb som körs av sig självt varje morgon. Sjätte delen i serien \"Från AI-chatt till agentiskt arbete\"."
image: cover.png                 # en PNG på 1200 × 630 i artikelns mediemapp
imageAlt: En AI-agent, en grön cirkel, arbetar på en liten arbetsbänk där ingen tittar på. Till vänster står en klocka med en grön visare som pekar på en morgontimme och startar den. Till höger väntar ett färdigt blad med resultatet och en bock, lysande grönt, på ett litet bord. Längst till höger står en tom stol i grått.
date: 2026-11-15
category: ai-journey             # app-development | ai-journey
translationKey: where-the-agent-runs
draft: false                     # publicerad — sätt true för att hålla den utanför publika bygget
aiGenerated: true                # AI har skrivit texten
humanReviewed: true              # en person har läst den
---

När ingen är med kan ingen heller svara på agentens frågor. Därför är ett jobb
som bara får läsa ett bra första jobb att låta köra på egen hand.

Den här delen handlar om samma agent när den körs utan att någon sitter bredvid:
startad av ett schema eller av något som händer i GitHub, eller körd på
leverantörens datorer i stället för dina. Hittills har du startat agenten själv
och följt dess steg i chatten eller i editorn. Det gällde också efter att del 5
gav den ett sätt att nå system utanför dina filer, till exempel ett
ärendesystem. Del 1,
[Från AI-chatt till agentiskt arbete](/sv/blog/what-makes-a-chat-an-ai-agent/),
beskrev att en agent kan köras i en editor, i en terminal, på schema eller i ett
CI-jobb, som körs på en server när något händer i ditt repo.

## En sammanfattning som ingen behöver be om

Ett påhittat exempel: utvecklaren av webbappen från de tidigare delarna vill ha
en kort sammanfattning av gårdagens commits färdig varje morgon. I dag öppnar
utvecklaren agenten i editorn, ber om sammanfattningen och klistrar in den i
teamets chatt.

{% figure "daily-summary" %}

Jobbet ändrar ingenting i projektet. Det läser bara historiken och skriver några
rader, vilket gör det till ett tryggt första jobb att flytta ut ur editorn.
Utvecklaren kör det som ett CI-jobb som startar på schema. Sammanfattningen får
vänta på en sida i GitHub. Att skicka den vidare till teamets chatt är ett
senare steg.

## Samma agent på fem ställen

Till de fyra ställena från del 1 kommer ett femte: leverantörens eget moln, där
du startar agenten och den körs på leverantörens datorer.

| Var den körs | Vem som startar den | Vem som är med medan den körs | Passar för |
| --- | --- | --- | --- |
| I editorn | Du | Du, bredvid | Att fråga och kontrollera medan du jobbar |
| I terminalen | Du | Du | Samma sak plus skript |
| I CI, när något händer | En händelse, till exempel en kommentar på en pull request | Ingen – du läser resultatet efteråt | Kontroller som körs när något händer |
| På schema | Schemat | Ingen | Samma jobb varje morgon |
| I leverantörens moln | Du, från en webbläsare eller en telefon | Du, eller ingen: den fortsätter köra om du stänger datorn | En lång uppgift som pågår medan datorn är stängd |

Vår tumregel: börja där du kan följa vad agenten gör, i editorn eller
terminalen. Flytta ut ett jobb när du ber om samma sak gång på gång och kan
bedöma resultatet genom att läsa det. Ett jobb som ska köras av sig självt varje
morgon hör hemma på ett schema. Leverantörens moln kan ändå vara det enklaste
första försöket, eftersom du startar det från en webbläsare och inte skriver
någon fil.

Oavsett vilket ställe du väljer bör en agent som körs obevakad inte få mer än
den behöver och inte agera på text från personer du inte känner. Som standard
startar
[Claude Code](https://code.claude.com/docs/en/github-actions#who-can-trigger-runs)
och [Codex](https://learn.chatgpt.com/docs/github-action#manage-privileges) på
GitHub bara för personer med skrivbehörighet till repot. Men texten de läser där
kan ändå komma från någon utomstående och innehålla instruktioner till agenten.
En [studie från 2026](https://arxiv.org/abs/2606.09935v2) testade agenter från
fyra leverantörer i riktiga GitHub-workflows som en utomståendes bidrag kan
starta utan att någon godkänner det. Varje leverantörs agent var sårbar för
minst ett allvarligt angrepp i de konfigurationer som testades, allvarligast
genom en instruktionsfil i en pull request som ännu inte hade mergats.

## Det som följer med till en körning i molnet

En körning i leverantörens moln utgår från en kopia av ditt repo, inte från din
dator. Ett CI-jobb har bara en kopia om ett av dess steg checkar ut repot.
Anthropics [dokumentation](https://code.claude.com/docs/en/cloud-environments)
listar vad som följer med. Det som bara finns på din egen dator gör det inte.
Det gör inte heller `allow`-reglerna i repots inställningar, de som låter
agenten göra något utan att fråga.

I Claude Codes molnsessioner följer det som ligger i repot med, eftersom det är
en del av kopian: instruktionsfilen från del 2, skills från del 4 och, i en
session med ett repo, `.mcp.json` från del 5. Det som bara finns hos dig stannar
på din dator: versionerna i din hemmapp, MCP-servrarna som bara du har lagt till
och inloggningar som kräver en webbläsare. Dokumentationens råd är att committa
din egen konfiguration till repot.

{% figure "what-goes-along" %}

OpenAIs
[dokumentation](https://learn.chatgpt.com/docs/environments/cloud-environments)
beskriver samma sak för skills: de som ligger i repot finns tillgängliga i
molnuppgifter. Personliga skills från din dator synkas inte.

## När ingen är med

I editorn finns du där och kan svara när agenten stannar och frågar. I Claude
Code får du nu färre frågor: sedan version 2.1.283 startar en interaktiv session
i terminalen eller i VS Code som standard i
[auto mode](https://code.claude.com/docs/en/permission-modes) på alla planer. I
auto mode granskar en classifier-modell åtgärderna i stället för dig och
blockerar de åtgärder den bedömer som riskabla. Tidigare versioner startade i
auto mode bara på vissa planer. Versioner före 2.1.228 gjorde det aldrig. En
session som inte startade i auto mode startade i Manual mode. Då frågar Claude
Code innan de flesta åtgärder som ändrar filer, kör kommandon eller når
nätverket.

Ett jobb som startar på schema har ingen som kan svara. Som standard kan en
obevakad körning av Claude Code (startad med
[`claude -p`](https://code.claude.com/docs/en/permission-modes)),
[Codex](https://learn.chatgpt.com/docs/non-interactive-mode) eller
[GitHub Copilot](https://docs.github.com/en/copilot/how-tos/copilot-cli/automate-copilot-cli/run-cli-programmatically)
bara göra det som tillåtits innan den startade. Claudes GitHub Action, som kör
Claude Code i ett CI-jobb, fungerar annorlunda. Den startar i
[auto mode](https://github.com/anthropics/claude-code-action/blob/v1/docs/usage.md#permission-mode),
där Claude får ändra filer och en säkerhetsgranskning avgör resten. Filen nedan
stänger av det, så det första jobbet läser bara. [Del 7](#del-7) går igenom hur
du sätter de gränserna och vad mer som kan svara åt dig.

## Claude Code, Codex och GitHub Copilot

Vi kontrollerade uppgifterna i december 2026. En del kan ha ändrats sedan dess.

Alla tre kan köras i
[GitHub Actions](https://docs.github.com/en/actions/get-started/understand-github-actions),
GitHubs egen tjänst för CI-jobb. Ett jobb där beskrivs av en workflow-fil, en
YAML-fil som ligger i repots mapp `.github/workflows`. De tre jobben nedan delar
en fil och skiljer sig åt i ett steg, så filen kommer först, med en plats kvar
för agentens steg:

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

`schedule` och
[`cron`](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows)
startar jobbet 09:30 UTC varje dag (`30 9 * * *`; 10:30 eller 11:30 i Sverige).
`workflow_dispatch` lägger till knappen Run workflow på GitHub, för att starta
det för hand. `permissions` begränsar jobbets `GITHUB_TOKEN`, den token som
GitHub ger varje jobb, till att läsa repot. `timeout-minutes` får GitHub att
avbryta jobbet efter tio minuter. `name` är det som fliken Actions i repot visar
för jobbet. `runs-on` väljer runnern, maskinen som kör det. Det första steget
checkar ut repot till runnern, med `fetch-depth: 0` så att `git log` kan se
gårdagens commits.

I **Claude Code** kör
[GitHub Action](https://code.claude.com/docs/en/github-actions) agenten i CI,
antingen när någon nämner `@claude` i en kommentar eller, med en prompt, vid
vilken GitHub-händelse som helst, till exempel ett schema. Den kräver att
Claudes GitHub-app är installerad i repot. Jobbet behöver också en andra rad
under `permissions`, `id-token: write`, som actionen använder för att logga in
på GitHub som appen. Steget tillåter ett MCP-verktyg från GitHub,
`mcp__github__list_commits`, som låter Claude läsa commits via GitHubs API. Det
är anpassat från Anthropics eget exempel: vi har tagit bort ärendena och
modellinställningen, skrivit prompten själva och lagt till två rader:

- `--permission-mode default` gör att Claude Code nekar ändringar som filen
  inte tillåter. Utan den raden kan jobbet göra mer än att läsa.
- `display_report: "true"` lägger Claudes svar på körningens sida Summary,
  eftersom actionen döljer det i loggen. Alla som kan öppna körningen kan läsa
  svaret där. Anthropic
  [rekommenderar raden](https://code.claude.com/docs/en/github-actions#run-on-a-schedule)
  bara om du litar på alla som skriver de commits som Claude läser.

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

I OpenAIs **Codex** kör
[Codex action](https://learn.chatgpt.com/docs/github-action) agenten i CI.
Actionens sida visar bara ett exempel som startar vid en pull request, så det
här steget är satt ihop av actionens lista över inställningar. Inställningen
`read-only` låter Codex läsa filerna men inte ändra dem. `output-file` sparar
svaret i en fil som den sista raden skriver ut.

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

**GitHub Copilot** körs i CI med `copilot -p`, som kör en prompt och avslutas.
Det här steget är anpassat från exemplet på GitHubs
[sida om att automatisera det med Actions](https://docs.github.com/en/copilot/how-tos/copilot-cli/automate-copilot-cli/automate-with-actions):
vi har kortat prompten och låter svaret gå till loggen i stället för till en
fil. Flaggan `--allow-tool` tillåter git-kommandon. `--no-ask-user` stänger av
Copilots frågeprompt. Tokenen är en fine-grained personal access token, som du
skapar i dina GitHub-inställningar, med behörigheten "Copilot Requests". Ge den
bara den behörigheten. Då kan varken den här tokenen eller jobbets egen
`GITHUB_TOKEN`, som raderna under `permissions` ovan begränsar till att läsa,
skriva till ditt repo. Ett git-kommando som agenten kör kan alltså inte ändra
det. I ett repo som en organisation äger rekommenderar GitHub i stället
[jobbets egen `GITHUB_TOKEN`](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli-in-actions),
med `copilot-requests: write` under `permissions` och ingen lagrad secret.

{% raw %}
```text
      - uses: actions/setup-node@v7
      - run: npm install -g @github/copilot
      - env:
          COPILOT_GITHUB_TOKEN: ${{ secrets.PERSONAL_ACCESS_TOKEN }}
        run: copilot -p "Summarise yesterday's commits in ten lines" --allow-tool='shell(git:*)' --no-ask-user
```
{% endraw %}

Vi har kontrollerat att varje fil är giltig YAML och att dess inställningar
finns på leverantörens sida, men vi har inte kört jobben. Att köra dem kräver en
nyckel eller en token från leverantören och ett eget repo, så pröva dem först
där inget beror på dem.

I leverantörens moln startar
[`claude --cloud`](https://code.claude.com/docs/en/claude-code-on-the-web) en
session på Anthropics datorer och
[Codex Cloud](https://learn.chatgpt.com/docs/cloud) ger varje uppgift en egen
arbetsyta. GitHub Copilot kan köra en session i en
[cloud sandbox](https://docs.github.com/en/copilot/concepts/security-governance-and-network-settings/about-cloud-sandboxes),
en isolerad Linux-miljö som GitHub skapar för sessionen, om din plan och din
organisation tillåter det.

## Kontrollera att den fungerar

Prova prompten i agenten, i repots mapp, först. Tryck sedan på Run workflow
(steg 3 nedan) och öppna körningen som startar. För Claude Code står svaret på
körningens sida Summary. För Codex och Copilot öppnar du jobbet `summary` och
läser loggen för det sista steget i filen. Svaret ska lista gårdagens commits
och inga andra. Jämför med det här kommandot, som du kör i en terminal i repots
mapp:

```text
git log --since="yesterday 00:00" --until="today 00:00" --oneline
```

## Vad det kostar

Ett dagligt jobb kostar något varje dag. En körning i CI använder två saker:
agentens användning och minuter i GitHub Actions. GitHub räknar Copilots
användning i
[AI credits](https://docs.github.com/en/copilot/how-tos/manage-and-track-spending/monitor-ai-usage)
som du i allmänhet inte kan spåra till en enskild prompt eller session. Efter
den första veckan kan du titta på användningen för kontot som nyckeln tillhör.

## Felsökning

Om inget syns under Actions, kontrollera var filen ligger. GitHub läser
workflow-filer från mappen `.github/workflows`. Ett schema eller knappen Run
workflow fungerar bara när filen ligger på default branch, oftast `main`.

Om körningen misslyckas i agentens steg, öppna det stegets logg. Kontrollera att
secreten finns och att dess namn stavas exakt som i filen. För Claude Code,
kontrollera också raden `id-token: write` och att Claudes GitHub-app är
installerad i repot.

Om körningen lyckas men svaret är tomt eller fel kan ett verktyg ha nekats.
Kontrollera vilka verktyg prompten behöver och tillåt exakt dem i filen.

Om körningen startar vid en annan tid än du väntade dig, kom ihåg att tiderna i
ett schema är UTC om inte filen anger en `timezone`. GitHub beskriver också att
ett schema kan försenas när många workflows startar samtidigt, till exempel vid
början av varje timme. GitHub rekommenderar en annan tid på timmen. Därför
använder filen 09:30.

## Börja litet

Det här är vår egen rekommendation för ett första jobb. Välj ett jobb som körs
utan att någon är med, som upprepas och som har ett resultat du kan kontrollera,
till exempel sammanfattningen. Ge det ingen möjlighet att skriva. Om ett senare
jobb måste skriva, lägg till just det verktyget och inget mer.

1. Gå till ett privat repo med några commits från i går, öppna menyn Add file på
   GitHub och välj Create new file. Skriv den här sökvägen i filnamnsfältet; ett
   `/` startar en ny mapp:

   ```text
   .github/workflows/daily-summary.yml
   ```

   Klistra in filen ovan i textrutan, med agentens steg på platsen för den sista
   raden. För Claude Code lägger du också till `id-token: write` under
   `permissions`. Tryck på Commit changes och committa till default branch,
   oftast `main`.

2. Spara nyckeln som en secret, som är GitHubs sätt att lagra ett känsligt värde
   åt sina jobb. För Claude Code är det en API-nyckel för Claude, för Codex en
   API-nyckel från OpenAI och för Copilot tokenen som beskrevs ovan. Öppna
   repots Settings, sedan Secrets and variables, sedan Actions och slutligen New
   repository secret. Ge den det namn som filen använder och klistra in nyckeln
   som värde. Nyckeln hör hemma i secreten, aldrig i filen. För Claude Code
   installerar du också [Claudes GitHub-app](https://github.com/apps/claude) i
   repot.

3. Öppna fliken Actions, välj Daily summary i listan till vänster och tryck på
   Run workflow ovanför listan med körningar. Välj default branch i rutan som
   öppnas och tryck på Run workflow igen.

4. Öppna körningen som dyker upp. När den är klar läser du svaret som beskrivits
   ovan och jämför det med historiken. Om den misslyckades, se Felsökning.

5. Låt schemat stå kvar när svaret stämmer. Efter några morgnar tittar du i
   fliken Actions efter en körning från var och en av dem.

## Avancerat

Grunderna ovan räcker för att börja. Tre saker till senare:

- Ett jobb som ändrar kod bör lämna en branch eller en pull request, så att du
  läser ändringen innan den gäller. [Del 7](#del-7) går igenom de behörigheter
  ett sådant jobb behöver.
- En workflow kan logga in utan en nyckel som är lagrad som secret, med workload
  identity federation:
  [Claudes action](https://code.claude.com/docs/en/github-actions#set-up-for-an-organization)
  växlar in workflowens OpenID Connect-token, som GitHub skapar för varje
  körning för att identifiera workflowen, mot åtkomst till Claude API.
- [GitHub Agentic Workflows](https://blog.github.com/changelog/2026-10-28-github-agentic-workflows-generally-available/)
  är automation som du skriver i markdown. De körs med skrivskyddade
  behörigheter som standard. GitHub
  [rekommenderar dem](https://docs.github.com/en/copilot/how-tos/copilot-cli/automate-copilot-cli/automate-with-actions#recommended-approach-github-agentic-workflows)
  framför att anropa `copilot` i ett eget steg.

## Vad som kommer härnäst

Arbetstitlarna kan ändras på vägen.

1. [Från AI-chatt till agentiskt arbete](/sv/blog/what-makes-a-chat-an-ai-agent/)
2. [Instruktionsfilen, det första en AI-agent läser](/sv/blog/the-instruction-file/)
3. [Ge varje AI-agent ett eget jobb](/sv/blog/agents-with-a-scope-each/)
4. [Skills, när arbetet ska göras likadant varje gång](/sv/blog/skills-for-repeatable-work/)
5. [MCP, så når AI-agenten andra system](/sv/blog/mcp-reaching-your-systems/)
6. Var AI-agenten körs och vem som startar den (den här delen)
7. <span id="del-7"></span>[Sätt gränserna i förväg](/sv/blog/set-the-limits-in-advance/)
8. Vad som har ändrats på vägen – de senaste modellerna behöver mindre styrning än de förra, men fortfarande en del
