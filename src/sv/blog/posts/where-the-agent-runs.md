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
och följt vad den gör i chatten eller i editorn. Det gällde också efter att del 5
gav den ett sätt att nå system utanför dina filer, till exempel ett
ärendesystem. Del 1,
[Från AI-chatt till agentiskt arbete](/sv/blog/what-makes-a-chat-an-ai-agent/),
beskrev att en agent kan köras i en editor, i en terminal, på schema eller i ett
CI-jobb, som körs på en server, till exempel när något händer i ditt repo eller
vid en bestämd tid.

## En sammanfattning som ingen behöver be om

Ett påhittat exempel: utvecklaren av webbappen från de tidigare delarna vill ha
en kort sammanfattning av gårdagens commits färdig varje morgon. I dag öppnar
utvecklaren agenten i editorn, ber om sammanfattningen och klistrar in den i
teamets chatt.

{% figure "daily-summary" %}

Jobbet ändrar ingenting i projektet. Det läser historiken och skriver några
rader, vilket gör det till ett tryggt första jobb att flytta ut ur editorn.
Utvecklaren ska köra det som ett CI-jobb som startar på schema. Sammanfattningen
får vänta på en sida i GitHub. Att skicka den vidare till teamets chatt är ett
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
fyra leverantörer i riktiga GitHub-workflows där ett bidrag från någon utanför
projektet startar agenten utan att någon godkänner det. Varje leverantörs agent
var sårbar för minst ett allvarligt angrepp i de konfigurationer som testades.
Det värsta kom genom en instruktionsfil i en pull request som ännu inte hade
mergats. Agenten läste in den som instruktioner från den som kör workflowen. I
testet stod den nyaste modellen från två leverantörer emot angreppet.

## Det som följer med till en körning i molnet

En körning i leverantörens moln utgår från en kopia av ditt repo, inte från din
dator. Ett CI-jobb har bara en kopia om något av stegen i jobbet checkar ut repot.
Anthropics [dokumentation](https://code.claude.com/docs/en/cloud-environments)
listar vad som följer med. Det som bara finns på din egen dator gör det inte.
Det gör inte heller `allow`-reglerna i repots inställningar, de som låter
agenten göra något utan att fråga.

I Claude Codes molnsessioner följer det som ligger i repot med, eftersom det är
en del av kopian: instruktionsfilen från del 2, skills från del 4 och, i en
session med ett enda repo, `.mcp.json` från del 5. Det som bara finns hos dig
stannar på din dator: dina egna versioner av filerna i din hemmapp,
MCP-servrarna som bara du har lagt till och inloggningar som kräver en
webbläsare. Dokumentationens råd är att committa
din egen konfiguration till repot.

{% figure "what-goes-along" %}

OpenAIs
[dokumentation](https://learn.chatgpt.com/docs/environments/cloud-environments)
beskriver samma sak för skills: de som ligger i repot finns tillgängliga i
molnuppgifter. Personliga skills från din dator synkas inte.

## När ingen är med

I editorn finns du där och kan svara när agenten stannar och frågar. I Claude
Code får du färre frågor: sedan version 2.1.283 startar en interaktiv session i
terminalen eller i VS Code som standard i
[auto mode](https://code.claude.com/docs/en/permission-modes) på alla
abonnemang. I auto mode granskar en classifier-modell åtgärder i stället för dig
och blockerar dem den bedömer som riskabla. I tidigare versioner var auto mode
standard bara på vissa abonnemang. Före 2.1.228 var det inte standard på något.
Annars var det Manual mode, där Claude Code frågar innan de flesta åtgärder som
ändrar filer, kör kommandon eller använder nätverket.

Ett jobb som startar på schema har ingen som kan svara. Som standard kan en
obevakad körning av Claude Code (startad med
[`claude -p`](https://code.claude.com/docs/en/headless), som kör en
prompt och avslutas) eller
[GitHub Copilot](https://docs.github.com/en/copilot/how-tos/copilot-cli/automate-copilot-cli/run-cli-programmatically)
bara göra det som tillåtits innan den startade.
[Codex startar skrivskyddat](https://learn.chatgpt.com/docs/agent-approvals-security)
i en mapp som du inte har sagt att det kan lita på. I en mapp du litar på får
det ändra filer. Där kan också
[en annan AI-modell godkänna mer](https://learn.chatgpt.com/docs/changelog)
under körningen. Claudes action, som kör Claude Code i ett CI-jobb, fungerar
också annorlunda. Den startar i
[auto mode](https://github.com/anthropics/claude-code-action/blob/v1/docs/usage.md#permission-mode),
där Claude får ändra filer och en säkerhetsgranskning avgör resten. Filen i
Börja litet stänger av det. [Del 7](#del-7) går igenom hur du sätter de
gränserna.

## Claude Code, Codex och GitHub Copilot

Vi kontrollerade uppgifterna i december 2026. En del kan ha ändrats sedan dess.

Alla tre kan köras i
[GitHub Actions](https://docs.github.com/en/actions/get-started/understand-github-actions),
GitHubs egen tjänst för CI-jobb. Ett jobb där beskrivs av en workflow-fil, en
YAML-fil (en inställningsfil där indragningen spelar roll) som ligger i repots
mapp `.github/workflows`.

I leverantörens moln startar
[`claude --cloud`](https://code.claude.com/docs/en/claude-code-on-the-web) en
session på Anthropics datorer och
[Codex Cloud](https://learn.chatgpt.com/docs/cloud) ger varje uppgift en egen
arbetsyta. GitHub Copilot kan köra en session i en
[cloud sandbox](https://docs.github.com/en/copilot/concepts/security-governance-and-network-settings/about-cloud-sandboxes),
en isolerad Linux-miljö som GitHub skapar för sessionen, om ditt abonnemang och
din organisation tillåter det.

## Börja litet

Vi skulle inte ge det första jobbet någon möjlighet att skriva. Här är hela
jobbet för Claude Code. Det följer
[Anthropics exempel för ett schema](https://code.claude.com/docs/en/github-actions#run-on-a-schedule):
vi har tagit bort exemplets andra verktyg – det för ärenden – och
modellinställningen, skrivit prompten själva och lagt till
`--permission-mode default` och `display_report`. Behåll varje rads inledande
mellanrum.

{% raw %}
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
      id-token: write
    steps:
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

Raderna, i filens ordning:

- `name` är workflowens namn i fliken Actions i repot.
- `on` säger vad som startar den. `schedule` startar den vid de tider som
  [`cron`](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows)
  anger. De två första talen i `30 9 * * *` är minut och timme, så jobbet
  startar 09:30 UTC varje dag (10:30 eller 11:30 i Sverige). Vill du ha en annan
  tidszon lägger du en rad som `timezone: "Europe/Stockholm"` direkt under
  `cron`, i linje med den. `workflow_dispatch` lägger till en knapp Run
  workflow, för att starta den för hand.
- `jobs` innehåller jobben, här `summary`.
- `runs-on` väljer runnern, maskinen som kör det.
- `timeout-minutes` avbryter jobbet efter tio minuter.
- `permissions` begränsar jobbets `GITHUB_TOKEN`, den token som GitHub ger varje
  jobb för att nå repot. `contents: read` låter den läsa repot. `id-token: write`
  låter Claudes action logga in på GitHub som Claudes GitHub-app. Den ger ingen
  skrivåtkomst till repot.
- `steps` listar vad jobbet gör, varje steg antingen `uses`, en färdig action,
  eller `run`, ett kommando. Det här jobbet har ett steg,
  [Claudes action](https://code.claude.com/docs/en/github-actions). Jobbet
  checkar inte ut repot, eftersom Claude läser commits via GitHubs API.
- `anthropic_api_key` ger actionen nyckeln, som `secrets.ANTHROPIC_API_KEY`
  läser från en secret: GitHubs sätt att lagra ett känsligt värde åt jobben.
  Steg 3 sparar den.
- `prompt` är vad agenten ska göra.
- `display_report: "true"` lägger Claudes svar på körningens sida Summary,
  eftersom actionen döljer det i loggen. Alla som kan öppna körningen kan läsa
  svaret där. Anthropic
  [rekommenderar raden](https://code.claude.com/docs/en/github-actions#run-on-a-schedule)
  bara om du litar på alla som skriver de commits som Claude läser.
- `claude_args` skickar två flaggor till Claude Code. `--permission-mode default`
  är Manual mode: när ingen är där och kan godkänna nekar Claude Code det som
  filen inte tillåter. Utan den raden kan jobbet göra mer än att läsa.
  `--allowedTools` tillåter ett MCP-verktyg från GitHub,
  `mcp__github__list_commits`, för att läsa commits.

För Codex eller Copilot tar du bort raden `id-token: write` och byter ut raden
`steps:` och allt under den. Båda läser historiken, så deras steg börjar med en
checkout av hela den, `fetch-depth: 0`, eftersom en checkout annars bara hämtar
den senaste committen.

För **Codex** kör [Codex action](https://learn.chatgpt.com/docs/github-action)
agenten i CI. Actionens sida visar bara ett exempel som startar vid en pull
request, så de här stegen bygger på actionens lista över inställningar. Som
standard låter actionen Codex ändra filerna. Med `read-only` kan Codex bara läsa
dem. `output-file` sparar svaret i en fil som den sista raden skriver ut.

{% raw %}
```text
    steps:
      - uses: actions/checkout@v6
        with:
          fetch-depth: 0
      - uses: openai/codex-action@v1
        with:
          openai-api-key: ${{ secrets.OPENAI_API_KEY }}
          prompt: "Summarise yesterday's commits in ten lines"
          sandbox: read-only
          output-file: summary.md
      - run: cat summary.md
```
{% endraw %}

**GitHub Copilot** körs i CI med `copilot -p`, som fungerar som `claude -p`. De
här stegen bygger på exemplet på GitHubs
[sida om att automatisera Copilot med Actions](https://docs.github.com/en/copilot/how-tos/copilot-cli/automate-copilot-cli/automate-with-actions):
vi har kortat prompten och låter svaret gå till loggen i stället för till en
fil. Efter checkouten installerar de Node.js och Copilots kommandoradsprogram och
kör sedan prompten. `--allow-tool` tillåter git-kommandon. `--no-ask-user`
hindrar Copilot från att ställa frågor, eftersom ingen är där och kan svara.

{% raw %}
```text
    steps:
      - uses: actions/checkout@v6
        with:
          fetch-depth: 0
      - uses: actions/setup-node@v7
      - run: npm install -g @github/copilot
      - env:
          COPILOT_GITHUB_TOKEN: ${{ secrets.PERSONAL_ACCESS_TOKEN }}
        run: copilot -p "Summarise yesterday's commits in ten lines" --allow-tool='shell(git:*)' --no-ask-user
```
{% endraw %}

Copilot loggar in med en token som du skapar i steg 3: en fine-grained personal
access token, en nyckel som bara har de behörigheter du ger den. Ge den
behörigheten "Copilot Requests" och ingen annan. Då kan varken den här tokenen
eller jobbets egen `GITHUB_TOKEN` skriva till ditt repo. Ett git-kommando som
agenten kör kan alltså inte ändra det. I ett repo som ägs av en organisation
rekommenderar GitHub i stället
[jobbets egen `GITHUB_TOKEN`](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli-in-actions).
Då lagras ingen secret. Sidan har ett komplett exempel.

Vi har kontrollerat att var och en av de tre filerna är giltig YAML och att
inställningarna finns på leverantörernas sidor, men vi har inte kört jobben. Att
köra dem kräver en nyckel eller en token från leverantören och ett eget repo.

1. Prova först prompten i agenten, i repots mapp.

2. Gå till ett privat repo med några commits från i går, öppna menyn Add file på
   GitHub och välj Create new file. Skriv den här sökvägen i filnamnsfältet (ett
   `/` startar en ny mapp):

   ```text
   .github/workflows/daily-summary.yml
   ```

   Klistra in filen för Claude Code i textrutan, eller filen med ändringarna för
   Codex eller Copilot. Tryck på Commit changes och välj att committa direkt till
   default branch, oftast `main`.

3. Skapa nyckeln och spara den som en secret, under det namn som filen läser:

   - Claude Code: en API-nyckel för Claude, skapad i
     [Claude Console](https://platform.claude.com/keys/api-keys), sparad som
     `ANTHROPIC_API_KEY`.
   - Codex: en API-nyckel från OpenAI, skapad på
     [OpenAIs plattform](https://platform.openai.com/api-keys), sparad som
     `OPENAI_API_KEY`.
   - Copilot: en fine-grained personal access token med behörigheten "Copilot
     Requests", skapad i
     [GitHubs tokeninställningar](https://github.com/settings/personal-access-tokens/new),
     sparad som `PERSONAL_ACCESS_TOKEN`.

   Öppna repots Settings, sedan Secrets and variables, sedan Actions och
   slutligen New repository secret. Skriv namnet, klistra in nyckeln som värde
   och tryck på Add secret. Nyckeln hör hemma i secreten, aldrig i filen. För
   Claude Code installerar du också [Claudes GitHub-app](https://github.com/apps/claude)
   i repot.

4. Öppna fliken Actions, välj Daily summary i listan till vänster och tryck på
   Run workflow ovanför listan med körningar. Välj default branch i rutan som
   öppnas och tryck på Run workflow igen.

5. Öppna körningen som dyker upp. När den är klar läser du svaret: för Claude
   Code på körningens sida Summary, för Codex och Copilot i loggen för det sista
   steget i jobbet `summary`. Kör `git pull` i repots mapp och sedan det här
   kommandot:

   ```text
   git log --since="yesterday 00:00" --until="today 00:00" --oneline
   ```

   Kontrollera att varje commit som sammanfattningen nämner finns i listan och
   att ingen är påhittad. Jobbet kan räkna gårdagen i UTC, medan ditt
   kommando använder din egen tidszon. Commits nära midnatt kan därför hamna
   olika. Om körningen misslyckades, se
   Felsökning.

6. Låt schemat stå kvar när svaret stämmer. Efter några morgnar kontrollerar du
   att fliken Actions visar en körning för varje morgon. För att stoppa det
   trycker du på Disable workflow i workflowens meny i fliken Actions.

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

Om körningen misslyckas i agentens steg, öppna stegets logg. Kontrollera att
secreten finns och att namnet stavas exakt som i filen. För Claude Code,
kontrollera också raden `id-token: write` och att Claudes GitHub-app är
installerad i repot.

Om körningen lyckas men svaret är tomt eller fel kan ett verktyg ha nekats.
Kontrollera vilka verktyg prompten behöver och tillåt exakt dem i filen.

Om körningen startar vid en annan tid än du väntade dig, kom ihåg att tiderna i
ett schema är UTC om inte filen anger en `timezone`. GitHub skriver också att
ett schema kan försenas när många workflows startar samtidigt, till exempel i
början av varje timme. Därför använder filen 09:30.

## Avancerat

Grunderna ovan räcker för att börja. Tre saker till senare:

- Ett jobb som ändrar kod bör lämna en branch eller en pull request, så att du
  läser ändringen innan den gäller. [Del 7](#del-7) går igenom de behörigheter
  ett sådant jobb behöver.
- En workflow kan logga in utan en nyckel som är lagrad som secret.
  [Claudes action](https://code.claude.com/docs/en/github-actions#set-up-for-an-organization)
  kan byta workflowens OpenID Connect-token mot åtkomst till Claude API. GitHub
  skapar den för varje körning för att identifiera workflowen. Metoden heter
  workload identity federation.
- [GitHub Agentic Workflows](https://blog.github.com/changelog/2026-10-28-github-agentic-workflows-generally-available/)
  är automatisering som du skriver i markdown. De körs med skrivskyddade
  behörigheter som standard. För de flesta automatiseringar
  [rekommenderar GitHub dem](https://docs.github.com/en/copilot/how-tos/copilot-cli/automate-copilot-cli/automate-with-actions#recommended-approach-github-agentic-workflows)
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
