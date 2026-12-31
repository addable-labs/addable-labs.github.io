---
title: Ge varje AI-agent ett eget jobb
description: "En AI-agent med ett enda jobb och bara de verktyg den behöver är lättare att granska och lita på. Exemplet här är en granskare som bara får läsa. Den här delen visar hur du skriver dess beskrivning och vad du gör först. Tredje delen i serien \"Från AI-chatt till agentiskt arbete\"."
image: cover.png                 # en PNG på 1200 × 630 i artikelns mediemapp
imageAlt: En AI-agent, en grön cirkel, håller en kort lapp med sitt jobb inuti en streckad grön ram runt en mapp i ett projekt. Bredvid ligger ett förstoringsglas – dess enda verktyg – och mappen den arbetar i. Projektets övriga mappar och filer ligger lugnt runt ramen.
date: 2026-10-31
category: ai-journey             # app-development | ai-journey
translationKey: agents-with-a-scope-each
draft: false                     # publicerad — sätt true för att hålla den utanför publika bygget
aiGenerated: true                # AI har skrivit texten
humanReviewed: true              # en person har läst den
---

En agent som skriver koden, kör testerna och kontrollerar sitt eget resultat
rättar sina egna prov. Den här delen handlar om att lämna ett jobb till en andra
AI-agent, en med ett enda jobb och bara de verktyg jobbet kräver. I
[Instruktionsfilen, det första en AI-agent läser](/sv/blog/the-instruction-file/),
seriens andra del, fick den första agenten en kort markdown-fil att läsa varje
gång den startar.

En andra agent kan kosta mer än att göra allt med en enda. Agenten du arbetar
med, huvudagenten, lämnar jobbet till en subagent, som gör det och skickar
tillbaka en sammanfattning. Det ger mer modellanvändning: i Claude Code
[räknas en subagents egna anrop mot samma användningsgränser](https://code.claude.com/docs/en/sub-agents)
som din huvudkonversation. Huvudagenten skriver uppgiften och läser det som
kommer tillbaka. Eftersom subagenten
[börjar utan konversationen hittills](https://code.claude.com/docs/en/sub-agents#what-loads-at-startup)
kan den behöva läsa filer som huvudagenten redan har läst. För en snabb sökning
eller en liten ändring räcker det oftast att be om den direkt, som
[VS Codes dokumentation](https://code.visualstudio.com/docs/agents/run/subagents)
säger. Att lämna över lönar sig för ett jobb som du upprepar, till exempel att
få en färdig ändring granskad.

## En granskare som bara får läsa

Vi går tillbaka till den påhittade webbappen från del 2. Utvecklaren ber
AI-agenten lägga till ett telefonnummer i registreringsformuläret. Agenten
ändrar formuläret, lägger till en ny migrering (en fil som ändrar databasen) för
kolumnen och kör testerna, som går igenom.

Utvecklaren vill ha en andra åsikt innan ändringen går in. Att be samma agent
granska sitt eget arbete är det svagare alternativet: den har hela
konversationen framför sig, med varje val den gjorde, så den läser sin ändring
genom sina egna resonemang och antaganden.

Det andra alternativet är en egen granskare, en subagent. Den arbetar i ett eget
kontextfönster, alltså den text den har framför sig: sina instruktioner,
uppgiften den har fått och det den har läst. Eftersom den inte ser
konversationen läser den koden som en kollega som inte var med och skrev den.
Den delar inte huvudagentens antaganden, men den vet inte heller vad ändringen
är till för, så det du ber om bör nämna ändringen och dess syfte.

I Claude Code startar granskaren med
[samma instruktionsfiler som huvudagenten](https://code.claude.com/docs/en/sub-agents#what-loads-at-startup),
så reglerna från del 2 når den. I GitHub Copilots kommandoradsversion
[når de inte en egen subagent som standard](https://docs.github.com/en/copilot/concepts/customizations/custom-agents),
så lägg de regler den behöver i dess fil.

Granskaren i exemplet har ett enda jobb. Den läser de ändrade filer som
huvudagenten nämner och skriver sina synpunkter. Den får inte ändra någon fil,
köra något kommando eller nå något annat system, så vad den än skriver är koden
kvar som den var.

{% figure "agent-handover", "wide" %}

Granskaren kan ha fel. Den 29 december 2026 körde vi det här exemplet i Claude
Code (version 2.1.358, modell Opus 5.6), i en liten registreringsapp som vi har.
Efter prompten "Add an optional phone number to the sign-up form." lade
huvudagenten till fältet, en migrering och tester, körde testerna och lämnade
över till granskaren på egen hand, som inte hittade några problem. Efter "Use
the reviewer subagent to review the change in the sign-up form." hittade
granskaren flera. En handskriven förfrågan med fel sorts värde i telefonfältet
kunde få servern att krascha. En del tester saknades. Det allvarligaste
problemet fanns i vår egen kod och inte i ändringen: en förfrågan med ett tal
där namnet skulle stå stoppade servern. Vi har rättat det sedan dess.
[VS Codes dokumentation](https://code.visualstudio.com/docs/agents/run/subagents#_delegate-a-task)
råder dig att kontrollera filhänvisningar och antaganden i det som en subagent
lämnar tillbaka innan du går vidare med arbetet.

## Vad som står i subagentens fil

Granskaren beskrivs i en fil. Så här ser den ut i Claude Code, som är exemplet
här. Codex och GitHub Copilot använder andra filnamn, som visas längre ner.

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

Delen överst, mellan de två raderna med streck, är frontmatter, där subagentens
inställningar finns: du och huvudagenten kallar på subagenten med `name`,
huvudagenten läser `description` för att avgöra om den ska lämna över en uppgift
och raden `tools` listar de verktyg subagenten får använda. Under den kommer
subagentens instruktioner, som den läser när den har fått en uppgift.

{% figure "agent-file" %}

De här fyra räcker för att börja. Modellen och ansträngningsnivån går också att
ställa in; se [Avancerat](#avancerat).

## Skriv beskrivningen för huvudagenten

Beskrivningen ska säga vad subagenten gör och när den ska användas, som
[VS Codes dokumentation](https://code.visualstudio.com/docs/agents/reference/custom-agent-file-reference)
uttrycker det. En beskrivning som "Reviews code" säger bara det första.
Beskrivningen i exemplet säger vad som granskas, när subagenten ska användas och
att den bara läser. Det är "när" som huvudagenten behöver mest: efter att kod
har ändrats och innan arbetet kallas klart.

## Ge den bara de verktyg jobbet kräver

Granskaren
[kan inte ändra någon fil](https://code.claude.com/docs/en/best-practices)
eftersom raden `tools` bara listar `Read`, `Grep` och `Glob`, verktygen för att
läsa och söka. I Claude Code är raden en lista över tillåtna verktyg
(allowlist): subagenten kan använda verktygen på listan och inga andra.
Utelämnar du raden får subagenten alla verktyg som en subagent kan få, också dem
som ändrar filer. I
[GitHubs anpassade agenter](https://docs.github.com/en/copilot/reference/custom-agents-configuration)
(custom agents) är det likadant: ingen `tools`-rad betyder alla verktyg.

Claude Codes eget exempel på en granskare ger också subagenten `Bash`, verktyget
för att köra kommandon. Men ett kommando kan
[göra mer än att läsa](https://code.claude.com/docs/en/how-claude-code-works),
så en granskare som ska vara skrivskyddad bör inte ha det. Huvudagenten bör
nämna de ändrade filerna när den lämnar över uppgiften.

Tumregeln är att börja med så få verktyg som jobbet går att göra med och lägga
till ett när subagenten visar sig behöva det. VS Codes dokumentation råder dig
att
[anpassa verktygen efter uppgiften](https://code.visualstudio.com/docs/agent-customization/custom-agents#_write-effective-agent-instructions):
en granskare som bara läser kod behöver inga verktyg för att ändra filer,
använda terminalen eller lämna över arbete. Det är principen om minsta
behörighet (principle of least privilege): ge en agent bara den behörighet
jobbet kräver.

En rad i instruktionsfilen från del 2 ber en agent uppföra sig, medan ett
verktyg den saknar inte går att missbruka: raden `tools` är en gräns utanför
modellen, av det slag som del 1 beskrev. Behörigheter är en egen inställning,
som [del 7](#del-7) i serien tar upp.

## Claude Code, Codex och GitHub Copilot

Vi kontrollerade uppgifterna i december 2026 – en del kan ha ändrats sedan dess.
Vi körde bara filen för Claude Code, inte filerna för Codex och Copilot nedan.

I **Claude Code** är en subagent en markdown-fil i `.claude/agents/` i
projektet, eller i `~/.claude/agents/` för alla dina projekt.

I OpenAI:s **Codex** är en subagent en
[TOML-fil](https://learn.chatgpt.com/docs/agent-configuration/subagents) i
`.codex/agents/`. TOML är ett textformat för inställningar. Filen innehåller ett
namn, en beskrivning och subagentens instruktioner, men ingen `tools`-rad. Den
kan begränsa subagenten med inställningar: dokumentationen listar några, till
exempel `features.shell_tool`, som du sätter till `false` för att minska vad en
anpassad agent kan göra. Raden "Do not edit files" i exemplet nedan är ett
önskemål och ingen gräns.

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

**GitHub Copilot** läser agentfiler från `.github/agents/`, med namn som slutar
på `.agent.md` eller `.md`. Granskarens fil heter
`.github/agents/reviewer.agent.md` och har den här raden i sin frontmatter, som
[aktiverar bara verktygen på listan](https://docs.github.com/en/copilot/reference/custom-agents-configuration#tools-processing):

```text
tools: ['read', 'search']
```

## När huvudagenten lämnar över på egen hand

I december 2026 säger Anthropics
[promptguide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
att företagets senaste modeller lämnar arbete till subagenter på egen hand. I
vår körning den 29 december lämnade Claude Code över till granskaren utan att
bli ombedd, men inte i en körning den 31 december. I VS Code kan huvudagenten
välja att lämna över utan att bli ombedd. Copilots molnagent på GitHub.com kan
välja en anpassad agent på egen hand om inte agentens fil stänger av det. Codex
på din egen dator lämnar över när du ber om det eller när instruktioner som
AGENTS.md säger det.

Risken är för många överlämningar: Anthropics guide varnar för att en modell kan
starta subagenter för att utforska kod när en vanlig sökning är snabbare och
räcker, vilket ökar den kostnad som beskrevs i början av den här delen. En rad i
instruktionsfilen från del 2 kan säga när det lönar sig att lämna över:

```text
- Hand a finished change to the reviewer: it reads the change without your history.
- Do small edits and lookups yourself: a hand-over costs more than it saves.
```

## Börja litet

Vi skulle börja med ett jobb som du redan gör på samma sätt varje gång och som
inte behöver hela konversationen. En granskning av en färdig ändring är ett bra
första jobb, eftersom den går att göra genom att läsa. Stegen här använder
Claude Code i en terminal, i en övningskopia av ett projekt som du kan slänga.
Läs vad den ber om att få göra innan du säger ja.

1. Gå till projektets mapp i en terminal och kör `mkdir -p .claude/agents`.

2. Spara granskarens fil från "Vad som står i subagentens fil" som
   `.claude/agents/reviewer.md`, i valfri textredigerare. Om ditt projekt inte
   är en webbapp byter du ut "web app" i filen mot det som projektet är.

3. Starta Claude Code i samma mapp med `claude`. Vid
   [frågan om du litar på mappen](https://code.claude.com/docs/en/security) är
   "No, exit" förvalt, så tryck på pil ned och sedan på Enter.

4. Be agenten vid prompten om en liten ändring som passar ditt projekt, till
   exempel "Add an optional phone number to the sign-up form." Låt den bli klar.
   Be sedan om granskningen vid namn: "Use the reviewer subagent to review the
   change in the sign-up form." Tryck
   [Ctrl+O](https://code.claude.com/docs/en/interactive-mode) för att öppna
   transkriptet. Det [har en rad](https://code.claude.com/docs/en/sub-agents)
   med subagentens namn och en kort titel på uppgiften, till exempel
   `reviewer(Review phone number change)`. Ctrl+O igen går tillbaka.

5. För att se att granskaren inte kan ändra en fil ber du om: "Use the reviewer
   subagent to create a file called reviewed.txt." Vi bad om det tre gånger den
   31 december 2026, i Claude Code (version 2.1.358, modell Sonnet 5.5). Två
   gånger förklarade huvudagenten att granskaren bara har `Read`, `Grep` och
   `Glob`. En gång körde den granskaren och bad om lov att skriva filen själv.
   Vi sa nej. Om din agent frågar, säger du nej också. I ett andra
   terminalfönster, i samma mapp, ska `ls reviewed.txt` svara att filen inte
   finns.

## Felsökning

Om huvudagenten aldrig lämnar över på egen hand, be om subagenten vid namn, som
i steg 4. I Claude Code säger du åt huvudagenten att köra subagenten för
uppgiften genom att skriva @ och subagentens namn.

Om det fungerar att nämna subagenten men huvudagenten aldrig väljer den på egen
hand, börja med beskrivningen: skriv när subagenten ska användas, som exemplet
gör. I Claude Code uppmuntrar en fras som "use proactively" i beskrivningen
huvudagenten att lämna över utan att bli ombedd. I Copilot är en andra orsak
raden `disable-model-invocation: true` i filen, som hindrar huvudagenten från
att välja subagenten på egen hand.

Om det inte fungerar att nämna subagenten heller, titta på filen. Claude Code
hoppar över en fil som saknar beskrivning. Hittar du inte subagenten ändå,
[starta om Claude Code och försök igen](https://code.claude.com/docs/en/sub-agents).
I VS Code kontrollerar du i
[editorn Agent Customizations](https://code.visualstudio.com/docs/agent-customization/custom-agents#_verify-your-custom-agent)
att filen finns i listan utan fel.

När huvudagenten lämnar över för ofta, gör du beskrivningen smalare och lägger
till raden från avsnittet om när huvudagenten lämnar över på egen hand i din
instruktionsfil.

## Avancerat

Grunderna ovan räcker för att börja. Två inställningar till senare, modellen och
ansträngningsnivån:

Modellen är den språkmodell som gör subagentens arbete. Om du inte väljer en kör
en subagent på modellen i den konversation som startar den, i
[Claude Code](https://code.claude.com/docs/en/sub-agents#choose-a-model) och i
[Codex](https://learn.chatgpt.com/docs/agent-configuration/subagents).

När du väljer modell är en bra tumregel att anpassa den efter hur svårt jobbet
är. Ett jobb som kräver omdöme, till exempel att granska kod, en plan eller en
design, får en stark modell, medan ett tydligt jobb, till exempel att skriva kod
utifrån en exakt beskrivning, kan gå till en liten och snabb. Görs det tvärtom
kostar en stark modell mer än ett enkelt jobb kräver. En liten kan ge ett ytligt
svar på ett svårt jobb.

[Ansträngningsnivån (effort level)](https://code.claude.com/docs/en/model-config#adjust-effort-level)
är en andra inställning, som styr hur mycket modellen resonerar. Lägre nivå är
[snabbare och billigare](https://platform.claude.com/docs/en/build-with-claude/effort#how-effort-works)
för enkla uppgifter. Högre nivå ger djupare resonemang för svåra.
[Codex guide](https://learn.chatgpt.com/docs/agent-configuration/subagents)
nämner granskare bland de agenter som passar för hög nivå, eftersom de följer
komplex logik och kontrollerar antaganden.

Vilka nivåer som finns beror på modellen, i
[Claude Code](https://code.claude.com/docs/en/sub-agents#choose-an-effort-level),
[Codex](https://learn.chatgpt.com/docs/agent-configuration/subagents) och
[VS Code](https://code.visualstudio.com/docs/agents/reference/custom-agent-file-reference#_model-preferences).
I raderna nedan byter du `<model>` mot ett modellnamn som din agent erbjuder.
Claude Codes sida och Codex guide anger namnen. VS Code föreslår dem när du
skriver filen.

I
[Claude Code](https://code.claude.com/docs/en/sub-agents#supported-frontmatter-fields)
lägger du de här raderna i frontmatter:

```text
model: <model>
effort: high
```

I [Codex](https://learn.chatgpt.com/docs/agent-configuration/subagents) lägger
du de här raderna i filen:

```text
model = "<model>"
model_reasoning_effort = "high"
```

I
[Copilot i VS Code](https://code.visualstudio.com/docs/agents/reference/custom-agent-file-reference)
lägger du de här raderna i frontmatter:

```text
model: <model>
reasoning-effort: high
```

## Vad som kommer härnäst

Arbetstitlarna kan ändras på vägen.

1. [Från AI-chatt till agentiskt arbete](/sv/blog/what-makes-a-chat-an-ai-agent/)
2. [Instruktionsfilen, det första en AI-agent läser](/sv/blog/the-instruction-file/)
3. Ge varje AI-agent ett eget jobb (den här delen)
4. [Skills, när arbetet ska göras likadant varje gång](/sv/blog/skills-for-repeatable-work/)
5. [MCP, så når AI-agenten andra system](/sv/blog/mcp-reaching-your-systems/)
6. [Var AI-agenten körs och vem som startar den](/sv/blog/where-the-agent-runs/)
7. <span id="del-7"></span>[Sätt gränserna i förväg](/sv/blog/set-the-limits-in-advance/)
8. Vad som har ändrats på vägen – de senaste modellerna behöver mindre styrning än de förra, men fortfarande en del
