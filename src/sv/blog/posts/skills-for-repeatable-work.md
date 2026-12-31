---
title: Skills, när arbetet ska göras likadant varje gång
description: "Vill du att AI-agenten gör ett jobb likadant varje gång kan du skriva stegen som en skill: en mapp med en markdown-fil och ofta ett skript för det som måste bli exakt. Den här delen visar hur det fungerar, vad två studier fann och vad du gör först. Fjärde delen i serien \"Från AI-chatt till agentiskt arbete\"."
image: cover.png                 # en PNG på 1200 × 630 i artikelns mediemapp
imageAlt: En AI-agent, en grön cirkel, står bredvid en mapp och tar ett receptkort ur den. I mappen ligger kortet – med en rubrik och tre steg – och ett litet kugghjul. Ur mappen kommer tre ark på rad, alla exakt likadana.
date: 2026-10-31
category: ai-journey             # app-development | ai-journey
translationKey: skills-for-repeatable-work
draft: false                     # publicerad — sätt true för att hålla den utanför publika bygget
aiGenerated: true                # AI har skrivit texten
humanReviewed: true              # en person har läst den
---

Vissa jobb ska göras på samma sätt varje gång, till exempel när en ny version av
appen släpps (en release). Det hör hemma i en skill: en mapp med en markdown-fil
som säger när och hur jobbet görs – och ofta ett litet program, ett skript, för
det som måste bli exakt.
[Instruktionsfilen, det första en AI-agent läser](/sv/blog/the-instruction-file/),
seriens andra del, gav AI-agenten en kort markdown-fil som den läser varje gång
den startar. Filen talar om för agenten hur projektet installeras och testas och
vilka regler som alltid gäller. Del 3 handlade om vad jobbet är. Den här delen
handlar om hur jobbet ska göras, så att det görs på samma sätt varje gång.

## En release som blir olika varje gång

Ett påhittat exempel: utvecklaren av webbappen från de tidigare delarna gör en
release. Det betyder att versionsnumret i `package.json` höjs, att
ändringsloggen – filen CHANGELOG.md, som listar vad som ändrades i varje version
– får en post om den nya versionen, att testerna körs och att versionen taggas:
ett namn i git, som `v1.4.0`, markerar releasen.

Utvecklaren ber agenten: "Gör en release." Agenten gör jobbet men aldrig
likadant två gånger. En gång glömmer den posten i ändringsloggen. En annan gång
står det 1.4.0 i ändringsloggen medan `package.json` säger 1.3.1.

Varje gång rättar utvecklaren agenten i chatten och skriver samma påminnelser
som sist.
[Anthropics dokumentation](https://code.claude.com/docs/en/skills) säger att
det är dags att göra en skill när du gång på gång klistrar in samma
instruktioner, checklista eller arbetssätt i chatten.

## En skill är en mapp

En skill fungerar som ett receptkort i en mapp: markdown-filen SKILL.md och
bredvid den de skript och andra filer som behövs. Filen börjar med ett namn
(`name`) och en beskrivning (`description`) – de två fält som varje skill
behöver – och fortsätter med instruktionerna. Andra fält är valfria; "Avancerat"
nära slutet beskriver dem.

En skill tar lite av agentens arbetsminne, kontextfönstret, tills agenten
behöver den: agenten läser inte hela mappen vid starten. Claude Code och Copilot
har namn och beskrivning för varje skill framför sig, Codex bara namnet. När
uppgiften passar läser agenten instruktionerna och kör skriptet när
instruktionerna säger det.
[Standarden Agent Skills](https://agentskills.io/home) beskriver samma tre steg.

{% figure "skill-folder", "wide" %}

Så här ser SKILL.md ut för skillen release i exemplet:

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

I Claude Code och Copilot är beskrivningen den rad som agenten läser för att
avgöra om skillen ska användas, så den säger vad skillen gör och när den ska
användas. En beskrivning som bara säger "hjälper till med releaser" ger det
första men inte det andra.
[Specifikationen för Agent Skills](https://agentskills.io/specification) ger
"hjälper till med PDF:er" (vår översättning) som exempel på en dålig
beskrivning.

Instruktionerna är korta med flit. När en skill har lästs in blir texten kvar i
kontextfönstret resten av konversationen, så Anthropic rekommenderar att den
hålls kort.

## Lägg det som måste bli exakt i ett skript

Skillens första steg kör ett skript. Utan ett skript skriver agenten själv koden
för kontrollen varje gång. Den koden kan skilja sig lite från en körning till
nästa eller innehålla ett nytt fel.

Ett skript skrivs en gång, testas och körs sedan som det är. Dyker det upp ett
fel senare rättas det på ett ställe. Anthropics
[guide](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
säger att färdiga skript är mer tillförlitliga än genererad kod och gör
resultaten enhetliga från gång till gång.

Så här ser skriptet ut:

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

Skriptet stannar hellre än gissar. Det går först till projektets toppmapp, så
det fungerar var agenten än startar det. Kan det inte läsa versionen i
`package.json` eller den första rubriken i ändringsloggen stannar det, så att en
saknad fil inte tas för ett godkänt resultat.

Skriptets meddelanden är skrivna för agenten också: de talar om vad som är fel
och vad som ska göras, som guiden om skript i Agent Skills
[rekommenderar](https://agentskills.io/skill-creation/using-scripts).

En del av arbetet lämpar sig bättre för instruktioner: hur en post i
ändringsloggen för 1.4.0 ska formuleras beror på omdöme. Anthropic rekommenderar
ett färdigt skript för en åtgärd som är känslig och måste göras likadant varje
gång, medan OpenAI rekommenderar
[instruktioner före skript, om du inte behöver deterministiskt beteende eller externa verktyg](https://learn.chatgpt.com/docs/build-skills).
Deterministiskt betyder att samma indata alltid ger samma resultat.

Ett skript hjälper bara när det körs: agenten måste välja skillen och följa det
första steget. Det som aldrig får hoppas över behöver ett skydd utanför skillen,
på samma sätt som en regel i instruktionsfilen i del 2: ett test i projektet
eller en inställning i agentens harness, programmet runt språkmodellen, som
stoppar steget. Claude Codes dokumentation rekommenderar att en regel som måste
gälla varje gång flyttas till en hook, ett kommando som harnessen kör av sig
självt.

## En skill, en instruktionsfil eller en uppgift i chatten

Allt hör inte hemma i en skill.

Instruktionsfilen är AGENTS.md från [del 2](/sv/blog/the-instruction-file/)
(Claude Code kallar sin fil CLAUDE.md). Den talar om för agenten hur projektet
installeras och testas och vilka regler som alltid gäller. Agenten läser den vid
varje start, så den hålls kort.

En skill säger hur en sorts jobb ska göras, som en release, en granskning eller
en översättning. Den är inte en andra agent som den i del 3: den är text som
agenten du redan pratar med läser när jobbet kommer upp.

Att ta reda på hur ett jobb ska göras hör hemma i chatten.

## Vad studierna visar

De två studierna fann olika saker: en skill hjälpte mycket i den ena och nästan
ingenting i den andra.

[SkillsBench](https://arxiv.org/html/2602.12670v4) gav AI-agenter 87 uppgifter
som kördes i en terminal, var och en med tester som poängsätter resultatet.
Experter hade tagit fram skills för uppgifterna. Som genomsnitt över 18
kombinationer av en modell och en harness klarade agenterna ungefär 34 uppgifter
av 100 utan skillen och ungefär 51 med den.

Vinsten skilde sig mycket, från ungefär 4 fler uppgifter av 100 till ungefär 26
fler. På 13 av de 87 uppgifterna blev genomsnittsresultatet sämre med skillen.
Forskarna kallar sina skills av hög kvalitet för "ett optimistiskt scenario"
(vår översättning). Tre av kombinationerna skrev också skills åt sig själva
innan de löste varje uppgift. Med dem klarade de 8 till 12 färre uppgifter av
100 än utan någon skill alls. SkillsBench kunde inte skilja ut vad i en skill
som gör jobbet. En del av vinsten kan enligt forskarna komma från "mer kontext"
(vår översättning) och inte från stegen.

[SWE-Skills-Bench](https://arxiv.org/html/2603.15401v2) körde 98 offentliga
skills för programvaruarbete, var och en på ett riktigt kodförråd, en gång utan
skillen och en gång med den. Den genomsnittliga andelen godkända kontroller gick
från 76,6 % till 76,9 %. För 92 av de 98 skills fann forskarna ingen statistiskt
signifikant effekt, alltså ingen skillnad som går att skilja från slumpen.
Forskarna lägger till att det betyder att ingen effekt kunde påvisas, inte att
effekten är noll.

Båda studierna mätte hela skills, så ingen av dem visar att ett skript hjälper
mer än vanliga instruktioner. Båda fann att hur mycket en skill hjälper beror på
modellen och agenten. Det är värt att testa en skill med den modell och den
agent du använder och att läsa det en agent har skrivit åt dig innan du litar på
det.

## Claude Code, Codex och GitHub Copilot

Vi kontrollerade uppgifterna i december 2026. En del kan ha ändrats sedan dess.
Alla tre följer samma format, Agent Skills, så mappen och dess SKILL.md ser
likadana ut i var och en. Det som skiljer är var mappen ligger och hur du
startar en skill.

I **Claude Code** är en skill en mapp i `.claude/skills/` i projektet eller i
`~/.claude/skills/` för alla dina projekt. Du startar skillen release genom att
skriva `/release`. Claude kan också läsa in den själv när det du ber om passar
beskrivningen.

I OpenAI:s **Codex** är en skill en mapp i `.agents/skills/`.
[Codex CLI](https://learn.chatgpt.com/docs/cli) körs i en terminal och
[IDE-tillägget](https://learn.chatgpt.com/docs/ide) i en kodredigerare. I båda
startar du en skill genom att skriva `$` och dess namn eller köra `/skills`.
Codex kan också välja en själv, utifrån namnet. Från version 0.176.0 ser Codex
CLI som standard
[inte beskrivningarna vid starten](https://learn.chatgpt.com/docs/build-skills#skill-descriptions-in-codex-cli).

**GitHub Copilot** läser skills för projektet från
[`.github/skills/`, `.claude/skills/` och `.agents/skills/`](https://docs.github.com/en/copilot/concepts/customizations/agent-skills).
De fungerar i VS Code, i Copilot CLI och i Copilots molnagent (cloud agent) på
GitHub. I VS Code dyker de skills du kan starta själv upp när du
[skriver `/` i chatten](https://code.visualstudio.com/docs/agent-customization/agent-skills).
Syns inte en skill där flyttar du den till `.github/skills/`, mappen som
[VS Codes egen sida](https://code.visualstudio.com/docs/agents/reference/agent-skills-reference#_skill-locations)
anger för Copilot.

{% figure "skill-locations", "wide" %}

För att alla tre agenterna ska använda en och samma kopia lägger du skillen i
`.agents/skills/` och länkar till den från `.claude/skills/`. Både Claude Code
och Codex följer en länk till en mapp. På macOS och Linux skapar de här två
raderna, körda i projektets toppmapp, länken:

```sh
mkdir -p .claude/skills
ln -s ../../.agents/skills/release .claude/skills/release
```

## Kontrollera att den fungerar

Skillen release från ovan finns i
[en liten registreringsapp som vi har gjort](https://github.com/addable-labs/agent-examples).
Där stämmer versionen och ändringsloggen medvetet inte överens: `package.json`
säger 1.3.1 men ändringsloggen börjar med 1.4.0. Du behöver Git, Node 22.18
eller senare och Claude Code,
[installerat och inloggat](https://code.claude.com/docs/en/quickstart). Vi körde
de här stegen tre gånger den 31 december 2026 (Claude Code 2.1.358, modell Opus
5.6). Prompterna och skriptets utskrifter är på engelska, eftersom appen är det.

1. Kör `git clone https://github.com/addable-labs/agent-examples` och
   `cd agent-examples` i en terminal.

2. Starta Claude Code med `claude --permission-mode manual`, så att den
   [frågar före varje ändring och varje kommando som inte bara läser](https://code.claude.com/docs/en/best-practices#change-the-permission-mode).
   Vid [frågan om du litar på mappen](https://code.claude.com/docs/en/security)
   är "No, exit" förvalt, så tryck på pil ned för att komma till "Yes, I trust
   this folder" och sedan på Enter.

3. Skriv `/skills` vid prompten och sedan `release` för att filtrera listan.
   Raden för `release` visar att det är en projektskill. Tryck på Esc tills
   listan stängs.

4. Skriv "Make a release." vid prompten. Läs varje fråga innan du säger ja. Våra
   frågor handlade alla om kommandon. I alla tre körningarna valde agenten
   skillen på egen hand. Dess första kommando skrev ut skriptet,
   `scripts/check-release.sh`, och körde det, så agenten läste skriptet och inte
   bara dess utskrift, till skillnad från vad den första figuren säger. Skriptet
   stoppade den: "package.json says 1.3.1, but the changelog starts with 1.4.0.
   Make them agree." Agenten ändrade sedan versionen i `package.json` till
   1.4.0, körde skriptet igen, fick "OK: 1.4.0 is ready to release." och körde
   testerna. I två av körningarna läste den också `articles/4-two-skills.md` och
   sa att versionerna avsiktligt inte stämmer överens. I den tredje gjorde den
   inte det.

5. När agenten frågar om den ska committa ändringen och tagga v1.4.0 svarar du
   nej ("No."). I en andra terminal i samma mapp visar `git status` bara
   `package.json` som ändrad och `git tag` bara v1.3.1.

## Börja litet

Vi skulle börja med ett jobb som du redan ber agenten göra och som du rättar på
samma sätt varje gång. Gör det en gång med agenten i en chatt. När det har
blivit som du vill ber du agenten skriva en skill av stegen i den sessionen:

```text
Write a skill from the steps we have just taken in this session.
```

Det här är ett arbetssätt och inget uppmätt resultat: de skills som agenterna
skrev åt sig själva i SkillsBench skrevs innan de började uppgiften, inte efter
en session som gått bra.

Till utkastet finns hjälpmedel. I Codex är det `$skill-creator`. I VS Code kan
du
[be agenten i chatten](https://code.visualstudio.com/docs/agent-customization/agent-skills#_generate-a-skill-with-ai)
att skapa skillen utifrån en beskrivning. Läs utkastet och korta ner det till
det jobbet behöver. Lägg mappen där din agent läser skills:
`.claude/skills/release/` i Claude Code, `.agents/skills/release/` i Codex eller
någon av de tre mapparna ovan i Copilot.

Be agenten flytta det som måste bli exakt till ett skript och behåll det som
kräver omdöme i instruktionerna. Kör skriptet för hand en gång där det ska gå
igenom, en gång där det ska misslyckas och en gång utan en fil som det behöver.
Läs varje skript innan du låter en agent köra det, också ett som kommer från
någon annan. VS Codes dokumentation varnar för att skills kan innehålla skript
som kör verktyg eller når andra system.

Kontrollera sedan skillen på samma sätt som du kontrollerade skillen release. I
Claude Code kör ett tillägg som heter skill-creator också testfall för en skill
med och utan den. Nästa gång du rättar agenten i det jobbet ber du den ändra
skillen också, så att rättelsen finns kvar. Lägg till nästa skill först när den
här har visat sig användbar.

## Felsökning

Använder agenten inte skillen, titta först på beskrivningen: lägg till orden du
använder när du ber om arbetet. I Codex lägger du dem i stället i namnet.

Startar skillen när den inte ska, gör beskrivningen, eller i Codex namnet,
smalare. Ett jobb som du vill starta själv, som en driftsättning, kan säga det.
I Claude Code och VS Code gör den här raden högst upp i SKILL.md, under
beskrivningen, att bara du kan starta skillen:

```yaml
disable-model-invocation: true
```

För att hindra Codex från att välja skillen själv lägger du en fil
`agents/openai.yaml` i skillens mapp med de här raderna:

```yaml
policy:
  allow_implicit_invocation: false
```

Om `/release` inte känns igen har agenten inte hittat skillen. Kontrollera att
mappen ligger på ett ställe som agenten läser och att filen heter SKILL.md. I
Claude Code kör du `/reload-skills` om en ny skill inte dyker upp. I Codex
behöver en skill som inte dyker upp en omstart.

Hoppar agenten över steg sent i en lång konversation, lägg de viktigaste stegen
först i SKILL.md. När Claude Code sammanfattar en lång konversation för att
kontextfönstret börjar bli fullt behåller det som mest början av varje skill som
används.

## Avancerat

En skill fungerar med bara ett `name` och en `description`, så du kan hoppa över
det här avsnittet i början.
[Specifikationen](https://agentskills.io/specification) lägger till de valfria
fälten `license`, `compatibility` och `metadata` samt `allowed-tools`, som den
markerar som experimentellt.

Vill du att bara du kan starta en skill har Claude Code och VS Code
`disable-model-invocation` och Codex filen `agents/openai.yaml`. Felsökning
visar båda. VS Code har också `user-invocable: false`, som håller en skill
utanför `/`-menyn, samt `argument-hint`, som i chattfältet visar vad du ska
skriva efter skillens namn.

Vill du godkänna en skills verktyg i förväg använder
[Claude Code](https://code.claude.com/docs/en/skills#frontmatter-reference)
specifikationens `allowed-tools`: de verktyg som fältet listar får användas utan
att fråga, tillfälligt, när skillen har startat. En skill kan ge sig själv bred
tillgång till verktyg, så läs fältet i en skill som följer med ett förråd innan
du kör Claude Code där.

Vill du köra en skill i en subagent, en hjälpagent som arbetar på egen hand och
skickar tillbaka resultatet, lägger du till `context: fork` i
[Claude Code](https://code.claude.com/docs/en/skills#run-skills-in-a-subagent).
Subagenten ser inte din konversation, så instruktionerna måste klara sig själva.
[VS Code](https://code.visualstudio.com/docs/agents/reference/agent-skills-reference#_header-required)
har fältet också, som ett experiment som "kan ändras eller tas bort" (vår
översättning).

Kan en skill välja modell? I
[Claude Code](https://code.claude.com/docs/en/skills#frontmatter-reference) kan
den det när du själv startar skillen, till exempel genom att skriva `/release`:
då anger `model` modellen för det svaret och din egen modell är tillbaka vid
ditt nästa meddelande. När Claude läser in skillen själv behåller sessionen sin
modell. Det kan också hända i plan mode, i auto mode eller när modellvalet är
begränsat. `effort` anger ansträngningsnivån för resten av svaret.
Specifikationen, sidorna för Codex och VS Code och GitHubs sida om
[att lägga till skills](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/add-skills)
listar inget sådant fält. Del 3 gav en tumregel för att välja modell och
ansträngningsnivå.

Claude Code ignorerar ett fältnamn det inte känner igen, så ett stavfel gör
ingenting. Kopiera namnen från dess sida.

## Vad som kommer härnäst

Arbetstitlarna kan ändras på vägen.

1. [Från AI-chatt till agentiskt arbete](/sv/blog/what-makes-a-chat-an-ai-agent/)
2. [Instruktionsfilen, det första en AI-agent läser](/sv/blog/the-instruction-file/)
3. [Ge varje AI-agent ett eget jobb](/sv/blog/agents-with-a-scope-each/)
4. Skills, när arbetet ska göras likadant varje gång (den här delen)
5. [MCP, så når AI-agenten andra system](/sv/blog/mcp-reaching-your-systems/)
6. [Var AI-agenten körs och vem som startar den](/sv/blog/where-the-agent-runs/)
7. <span id="del-7"></span>[Sätt gränserna i förväg](/sv/blog/set-the-limits-in-advance/)
8. Vad som har ändrats på vägen – de senaste modellerna behöver mindre styrning än de förra, men fortfarande en del
