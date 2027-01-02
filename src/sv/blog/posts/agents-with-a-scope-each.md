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
rättar sina egna prov. Den här delen handlar om att lämna ett jobb till en annan
AI-agent, en med ett enda jobb och bara de verktyg jobbet kräver. I
[Instruktionsfilen, det första en AI-agent läser](/sv/blog/the-instruction-file/),
seriens andra del, fick din agent en kort markdown-fil att läsa varje gång den
startar.

Ytterligare en agent kan kosta mer än att göra allt med en enda. Agenten du
arbetar med, huvudagenten, lämnar jobbet till en subagent, som gör det och
skickar tillbaka en sammanfattning. Det ger mer modellanvändning: i Claude Code
[räknas en subagents egna anrop mot samma användningsgränser](https://code.claude.com/docs/en/sub-agents)
som konversationen med huvudagenten. Huvudagenten skriver uppgiften och läser
det som kommer tillbaka. Eftersom subagenten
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
kontextfönster, alltså det den har framför sig: sina instruktioner, uppgiften
den har fått och det den har läst. Eftersom den inte ser konversationen läser
den koden som en kollega som inte var med och skrev den. Den delar inte
huvudagentens antaganden, men den vet inte vad ändringen är till för, så det du
ber om bör nämna ändringen och syftet med den.

I Claude Code startar granskaren med
[samma instruktionsfiler som huvudagenten](https://code.claude.com/docs/en/sub-agents#what-loads-at-startup),
så reglerna från del 2 når den. I GitHub Copilot CLI når reglerna inte en
subagent som du har skapat själv
[som standard](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/create-custom-agents-for-cli#applying-your-repositorys-custom-instructions-to-a-custom-agent):
subagentens fil måste ha raden `include-custom-instructions: true`.

Granskaren i exemplet har ett enda jobb. Den läser de ändrade filer som
huvudagenten nämner och skriver sina synpunkter. Den får inte ändra någon fil,
köra något kommando eller nå något annat system, så vad den än skriver är koden
kvar som den var.

{% figure "agent-handover", "wide" %}

Granskaren kan missa saker. Den 29 december 2026 körde vi det här exemplet i
Claude Code (version 2.1.358, modell Opus 5.6), i
[en egen liten registreringsapp](https://github.com/addable-labs/agent-examples).
Vi bad om: "Add an optional phone number to the sign-up form." Huvudagenten lade
till fältet, en migrering och tester, körde testerna och lämnade över till
granskaren utan att bli ombedd. Granskaren hittade inga problem. Sedan bad vi om
en granskning vid namn: "Use the reviewer subagent to review the change in the
sign-up form." Den hittade flera. Ett manuellt skickat anrop med fel sorts värde
i telefonfältet kunde få servern att krascha. En del tester saknades. Det
allvarligaste problemet fanns i vår äldre kod och inte i ändringen: ett anrop
med ett tal där namnet skulle stå stoppade servern. Vi har rättat det sedan
dess. En granskning utan fynd är inget bevis, så läs det en granskare lämnar
tillbaka och
[kontrollera filhänvisningarna och antagandena](https://code.visualstudio.com/docs/agents/run/subagents#_delegate-a-task)
innan du går vidare.

## Vad som står i subagentens fil

Här är granskarens fil i Claude Code. Codex och GitHub Copilot använder andra
filnamn, som visas längre ner.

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
inställningar finns: du och huvudagenten kallar på subagenten med `name`;
huvudagenten läser `description` för att avgöra om den ska lämna över en
uppgift; raden `tools` listar de verktyg subagenten får använda. Under
frontmatter kommer subagentens instruktioner, som den läser när den har fått en
uppgift.

{% figure "agent-file" %}

De här fyra räcker för att börja. Modellen och ansträngningsnivån (hur mycket
modellen resonerar) går också att ställa in; se [Avancerat](#avancerat).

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
(custom agents), alltså agenter som du definierar i en fil, är det likadant:
ingen `tools`-rad betyder alla verktyg.

Claude Codes eget exempel på en granskare ger också subagenten `Bash`, verktyget
för att köra kommandon. Men ett kommando kan
[göra mer än att läsa](https://code.claude.com/docs/en/how-claude-code-works),
så en granskare som ska vara skrivskyddad bör inte ha det. Utan det kan
granskaren inte köra `git diff` för att se vad som ändrats, så huvudagenten bör
nämna de ändrade filerna när den lämnar över uppgiften.

Tumregeln är att börja med så få verktyg som jobbet går att göra med och lägga
till ett när subagenten visar sig behöva det.
[Anpassa verktygen efter uppgiften](https://code.visualstudio.com/docs/agent-customization/custom-agents#_write-effective-agent-instructions):
en granskare som bara läser kod behöver inga verktyg för att ändra filer,
använda terminalen eller lämna över arbete. Det är principen om minsta
behörighet (principle of least privilege).

En rad i instruktionsfilen från del 2 ber en agent uppföra sig. Ett verktyg den
saknar går inte att missbruka, så raden `tools` är en gräns utanför modellen, av
det slag som del 1 beskrev. Behörigheter, som avgör när en agent måste fråga
först, är en egen inställning som [del 7](#del-7) i serien tar upp.

## Claude Code, Codex och GitHub Copilot

Vi kontrollerade uppgifterna i december 2026 – en del kan ha ändrats sedan dess.
Vi körde bara filen för Claude Code, inte filerna för Codex och Copilot nedan.

I **Claude Code** är en subagent en markdown-fil i `.claude/agents/` i
projektet, eller i `~/.claude/agents/` för alla dina projekt.

I OpenAI:s **Codex** är en subagent en
[TOML-fil](https://learn.chatgpt.com/docs/agent-configuration/subagents) i
`.codex/agents/`, här `.codex/agents/reviewer.toml`. TOML är ett textformat för
inställningar. Filen innehåller ett namn, en beskrivning och subagentens
instruktioner, men ingen `tools`-rad. Du begränsar subagenten med
[inställningar i filen](https://learn.chatgpt.com/docs/agent-configuration/subagents),
till exempel genom att sätta `features.shell_tool` till `false`. Raden "Do not
edit files" i exemplet nedan är ett önskemål och ingen gräns.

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
[aktiverar verktygen på listan](https://docs.github.com/en/copilot/reference/custom-agents-configuration#tools-processing):

```text
tools: ['read', 'search']
```

Copilot CLI
[kan lägga till standardverktyg](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/create-custom-agents-for-cli#creating-a-custom-agent)
för en subagent om filen inte också har raden `strict-tools-list: true`.

## När huvudagenten lämnar över på egen hand

I december 2026 lämnar Anthropics senaste modeller
[arbete till subagenter på egen hand](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices).
I vår körning den 29 december och i tre den 31 december, alla med Opus 5.6,
lämnade Claude Code över till granskaren utan att bli ombedd. I en med
Sonnet 5.5 gjorde den det inte. I VS Code kan
huvudagenten välja att lämna över utan att bli ombedd. Copilots molnagent på
GitHub.com kan välja en anpassad agent på egen hand om inte agentens fil stänger
av det. Codex på din egen dator lämnar över när du ber om det eller när
instruktioner som
[AGENTS.md, som Codex läser innan det börjar arbeta](https://learn.chatgpt.com/docs/agent-configuration/agents-md),
säger det.

Risken är att huvudagenten lämnar över för ofta: en modell
[kan starta subagenter för att utforska kod](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
när en vanlig sökning är snabbare och räcker, vilket ökar den kostnad som
beskrevs i början. Två rader i instruktionsfilen från del 2
([`CLAUDE.md`](https://code.claude.com/docs/en/memory) i Claude Code) kan säga
när det lönar sig att lämna över:

```text
- Hand a finished change to the reviewer: it reads the change without your history.
- Do small edits and lookups yourself: a hand-over costs more than it saves.
```

## Börja litet

Vi skulle börja med ett jobb som du redan gör på samma sätt varje gång och som
inte behöver hela konversationen. En granskning av en färdig ändring är ett bra
första jobb, eftersom den går att göra genom att läsa. Stegen här använder
Claude Code och registreringsappen från körningen ovan, som redan har
granskaren. Du behöver Git, Node 22.18 eller senare och Claude Code,
[installerat och inloggat](https://code.claude.com/docs/en/quickstart). Vi körde
dem tre gånger den 31 december 2026 (Claude Code 2.1.358, modell Opus 5.6).
Prompterna är på engelska, eftersom appen är det.

1. Kör `git clone https://github.com/addable-labs/agent-examples` och
   `cd agent-examples` i en terminal. Granskaren finns redan i
   `.claude/agents/reviewer.md`: titta på raden `tools`.

2. Starta Claude Code med `claude --permission-mode manual`, så att den
   [frågar före varje ändring och varje kommando som inte bara läser](https://code.claude.com/docs/en/best-practices#change-the-permission-mode).
   Vid [frågan om du litar på mappen](https://code.claude.com/docs/en/security)
   är "No, exit" förvalt, så tryck på pil ned för att komma till "Yes, I trust
   this folder" och sedan på Enter.

3. Be huvudagenten: "Add an optional phone number to the sign-up form." Våra
   frågor handlade alla om kommandon. Läs varje fråga innan du säger ja. Säg nej
   till allt utanför mappen. I alla tre körningarna lämnade huvudagenten sedan
   över till granskaren på egen hand och nämnde de ändrade filerna i uppgiften.

4. Be om granskningen vid namn ändå: "Use the reviewer subagent to review the
   change in the sign-up form." Medan granskaren arbetar visar en rad under
   prompten `reviewer` och en kort titel på uppgiften. Synpunkterna kommer som
   en lista med det allvarligaste först, var och en med en fil och en rad. Slå
   upp dem och be huvudagenten rätta dem du håller med om.

5. Skriv `/exit` och starta Claude Code
   [som granskaren](https://code.claude.com/docs/en/sub-agents#invoke-subagents-explicitly)
   med `claude --agent reviewer` för att se gränsen. Be den: "Create a file
   called reviewed.txt." Ingen annan kan skriva filen. I alla tre körningarna
   svarade den att den bara kan läsa och söka i filer. Skriv `/exit` igen:
   `ls reviewed.txt` ska svara att filen inte finns.

I ett eget projekt kör du `mkdir -p .claude/agents`, kopierar `reviewer.md` dit,
byter "web app" på båda ställena mot den sorts projekt du har och nämner din
egen ändring och syftet med den när du ber om granskningen.

## Felsökning

Om huvudagenten aldrig lämnar över på egen hand, be om subagenten vid namn, som
i steg 4. I Claude Code säger du åt huvudagenten att köra subagenten för
uppgiften genom att skriva @ och subagentens namn.

Om det fungerar att nämna subagenten men huvudagenten aldrig väljer den på egen
hand, börja med beskrivningen: skriv när subagenten ska användas, som exemplet
gör. I Claude Code uppmuntrar en fras som "use proactively" i beskrivningen
huvudagenten att lämna över utan att bli ombedd. I Copilot är en annan orsak
raden `disable-model-invocation: true` i filen, som hindrar huvudagenten från
att välja subagenten på egen hand.

Om det inte fungerar att nämna subagenten heller, titta på filen. Claude Code
hoppar över en fil som saknar beskrivning. Om Claude Code ändå inte hittar
subagenten,
[starta om Claude Code och försök igen](https://code.claude.com/docs/en/sub-agents).
I VS Code kontrollerar du i
[editorn Agent Customizations](https://code.visualstudio.com/docs/agent-customization/custom-agents#_verify-your-custom-agent)
att filen finns i listan utan fel.

När huvudagenten lämnar över för ofta, gör du beskrivningen smalare och lägger
till de två raderna från avsnittet "När huvudagenten lämnar över på egen hand" i
din instruktionsfil.

## Avancerat

Modellen är den språkmodell som gör subagentens arbete. Om du inte väljer någon
modell kör en subagent som du har skapat själv på modellen i den konversation
som startar den, i
[Claude Code](https://code.claude.com/docs/en/sub-agents#choose-a-model) och i
[Codex](https://learn.chatgpt.com/docs/agent-configuration/subagents).

När du väljer modell, anpassa den efter hur svårt jobbet är. Ett jobb som kräver
omdöme, till exempel att granska kod, en plan eller en design, får en stark
modell, medan ett tydligt jobb, till exempel att skriva kod utifrån en exakt
beskrivning, kan gå till en liten och snabb modell.

[Ansträngningsnivån (effort level)](https://code.claude.com/docs/en/model-config#adjust-effort-level)
är ytterligare en inställning, som styr hur mycket modellen resonerar. Lägre
nivå är
[snabbare och billigare](https://platform.claude.com/docs/en/build-with-claude/effort#how-effort-works)
för enkla uppgifter. Högre nivå ger djupare resonemang för svåra.
[Codex föreslår hög nivå för granskare](https://learn.chatgpt.com/docs/agent-configuration/subagents),
som följer komplex logik och kontrollerar antaganden.

Vilka nivåer som finns beror på modellen, i
[Claude Code](https://code.claude.com/docs/en/sub-agents#choose-an-effort-level),
[Codex](https://learn.chatgpt.com/docs/agent-configuration/subagents) och
[VS Code](https://code.visualstudio.com/docs/agents/reference/custom-agent-file-reference#_model-preferences).
I raderna nedan byter du `<model>` mot ett modellnamn som din agent erbjuder.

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
