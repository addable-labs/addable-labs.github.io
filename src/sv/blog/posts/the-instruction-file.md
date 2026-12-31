---
title: Instruktionsfilen, det första en AI-agent läser
description: "Agenten kan läsa din kod men inte gissa hur projektet installeras och testas, så en kort markdown-fil som den läser varje gång den startar talar om det. Den här delen följer en påhittad webbapp och dess fil: vad som ska stå först, hur filen hålls användbar och hur en fil räcker för flera agenter. Andra delen i serien \"Från AI-chatt till agentiskt arbete\"."
image: cover.png                 # en PNG på 1200 × 630 i artikelns mediemapp
imageAlt: En AI-agent, en grön cirkel, står vid ingången till ett projekt och läser en kort lapp på en stolpe innan den går in. Bakom dörröppningen ligger projektets mappar och filer.
date: 2026-10-30
category: ai-journey             # app-development | ai-journey
translationKey: the-instruction-file
draft: false                     # publicerad — sätt true för att hålla den utanför publika bygget
aiGenerated: true                # AI har skrivit texten
humanReviewed: true              # en person har läst den
---

I [Från AI-chatt till agentiskt arbete](/sv/blog/what-makes-a-chat-an-ai-agent/),
seriens första del, var instruktionerna en av de fem delarna i en AI-agent:
en markdown-fil i projektet som agenten läser varje gång den startar. Vi visade en
kort sådan fil för en påhittad webbapp.

Använder du en AI-agent i ett projekt ska du skapa en sådan fil. Agenten kan
läsa din kod men inte gissa hur projektet installeras och testas. Det talar
några rader i filen om.

## En påhittad webbapp och dess fil

Tänk dig en utvecklare som startar en webbapp med en databas och tester och har
en AI-agent som hjälp. Agenten vet ingenting om projektet, så första dagen
skriver utvecklaren ner det en ny kollega skulle behöva veta – och inget mer.
Resultatet är en markdown-fil som heter AGENTS.md, i projektets översta mapp
(roten):

```text
# Instructions for AI agents

## Build and test
- Install dependencies with `npm install`.
- Run `npm test` before you say you are done.

## Rules
- Write a test for every bug you fix.
- Change nothing in the `migrations/` folder.
- Ask before you add a new package.
```

Raderna under "Build and test" är kommandon som agenten inte kan gissa: hur
beroendena installeras och hur testerna körs. Reglerna är de få saker som inte
går att läsa ut ur koden. En av dem håller agenten borta från mappen
`migrations/`, där varje ändring av databasen ligger som en fil, en migrering.
En annan ser till att ny kod utifrån, ett paket, inte tar sig in i projektet
obemärkt.

Filen är kort med flit. En lång fil tar mer av agentens arbetsminne –
kontextfönstret – och följs sämre. Därför föreslår Anthropic
[under 200 rader](https://code.claude.com/docs/en/memory) och OpenAI hellre
[en kort och korrekt fil](https://learn.chatgpt.com/docs/learn/best-practices)
än en lång full av vaga regler.

En vecka senare behöver databasen en ny kolumn. Filen säger att ingenting i
`migrations/` får ändras, men inte varför och inte vad agenten ska göra i
stället, så agenten lämnar en lös fil med databaskommandon i projektets rot.
Utvecklaren läser igenom agentens ändringar, hittar filen och ber agenten lägga
ändringen i en ny migrering.

Sedan skriver utvecklaren om regeln så att den ger både skäl och utväg: filerna
har redan körts i produktion, alltså mot den riktiga databasen, så ändringen
görs i en ny migrering. En regel med sitt skäl hjälper i fall som ingen har
tänkt på: enligt Anthropics promptguide
[kan Claude generalisera utifrån förklaringen](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
när du skriver varför.

Två gånger under de följande två veckorna kör agenten alla tester efter en
ändring på en enda rad, fast en testfil hade räckt. Andra gången lägger
utvecklaren till en rad om hur en enskild testfil körs.

Vid det laget har filen också fått ett stycke om vad varje fil i projektet
gör. Det ser hjälpsamt ut men klarar inte
[testet Anthropic föreslår](https://code.claude.com/docs/en/best-practices)
för vad som ska skrivas ner: kan agenten hitta det genom att läsa koden – och
skulle den faktiskt gå och titta? Om båda svaren är ja lämnas raden bort.
Utvecklaren tar bort stycket.

{% figure "file-before-after", "wide" %}

Till sist ingår inte testerna för den del av appen som körs i webbläsaren i
`npm test`. Mappen `web/` får en egen AGENTS.md med en enda rad som lägger till
dem:

```text
- Also run `npm run test:web` before you say you are done.
```

Då finns det två filer: en för hela projektet och en för en enskild mapp. När
agenten arbetar i `web/` läser den rotfilen först och filen i `web/` efter den.
Den närmaste filen har sista ordet: i OpenAI:s Codex till exempel
[går filer närmare den mapp du startar det i före tidigare riktlinjer](https://learn.chatgpt.com/docs/agent-configuration/agents-md).

{% figure "file-hierarchy", "wide" %}

Regeln om `migrations/` blir kvar i rotfilen, eftersom den gäller hela
projektet. AGENTS.md i roten ser nu ut så här:

```text
# Instructions for AI agents

## Build and test
- Install dependencies with `npm install`.
- Run a single test file with `npm test -- <file>`.
- Run `npm test` before you say you are done.

## Rules
- Write a test for every bug you fix.
- Change nothing in the `migrations/` folder: those files have already
  run in production. Add a new migration instead.
- Ask before you add a new package.
```

## Vad studierna visar

Det finns inte mycket som visar att en instruktionsfil ger bättre resultat.
[En studie från ETH Zürich](https://arxiv.org/html/2602.11988v3) lät AI-agenter
lösa verkliga uppgifter med och utan instruktionsfil. Filer som utvecklarna
själva hade skrivit höjde andelen lösta uppgifter med 2,4 procentenheter i genomsnitt, till exempel
från 60 uppgifter av 100 till ungefär 62.

Det är en liten vinst som studien inte kan skilja från slumpen. Forskare
kallar en skillnad "statistiskt säkerställd" när den knappast skulle uppstå av
en slump, så ordet betyder inte att skillnaden är stor. Jämfört med ingen fil
alls var ingen av skillnaderna i andelen lösta uppgifter säkerställd. Filer som
utvecklarna skrev klarade sig säkerställt bättre än filer som en språkmodell
skrev.

Filer som en språkmodell hade skrivit sänkte andelen något i genomsnitt.
Forskarna föreslår att sådana filer tills vidare undviks. Filer av båda slagen
gjorde körningarna dyrare, med ungefär en femtedel i genomsnitt. Båda ökningarna
var säkerställda.

Studien tittade också på översikter av projektet, som det stycke utvecklaren
tog bort. Forskarna fann att sådana översikter, fast populära, inte hjälpte i projekt som
redan hade dokumentation.

När all annan dokumentation hade tagits bort fann forskarna att filer som en
språkmodell hade skrivit "kan fungera som effektiva översikter när ingen
dokumentation finns" (vår översättning). Sådana filer höjde andelen lösta
uppgifter med 2,7 procentenheter i genomsnitt. Studien redovisar inget test av
om höjningen är säkerställd. Claude Code lämnades utanför av kostnadsskäl.

[En annan, mindre studie](https://arxiv.org/abs/2601.20404) tittade på 124 pull
requests, alltså föreslagna ändringar i ett projekts kod. En typisk körning med
en AGENTS.md gick mer än en fjärdedel snabbare.

Studien mätte hur snabbt agenten blev klar, inte om svaren blev bättre:
forskarna granskade 50 av uppgifterna och fann riktiga kodändringar, inte
avbrutna körningar. Den mätte inte heller någon kostnad i pengar, så den kan
inte ställas mot den första studien.

Forskarna bakom den första studien anser att en fil är användbar när ett projekt
arbetar på ett sätt som avviker från standard. De rekommenderar att den bara
innehåller det agenten inte kan få fram ur koden. Det stämmer med filen i
exemplet: kommandona och de få reglerna är sådant agenten inte kan räkna ut
själv. Studierna ger ingen anledning att lägga till mer.

## När agenten gör fel

Om filen inte säger något om misstaget säger du till agenten och går vidare,
eftersom ett enstaka misstag kan vara en engångsgrej. Gör agenten samma misstag
en andra gång lägger du till en rad i filen, som utvecklaren gjorde med den
enskilda testfilen.

Ibland finns raden redan och agenten gör ändå fel. Kontrollera först att agenten
läser filen över huvud taget: avsnittet "Kontrollera att Claude Code läser
filen" längre ner visar hur.

Titta sedan på raden. En rad som ger sitt skäl och en utväg fungerar bättre, som
regeln om `migrations/` efter omskrivningen.

Agenten försöker följa filen men lyckas inte varje gång. En regel som aldrig får
brytas behöver därför något utanför filen. Ett sätt är ett test i projektet som
misslyckas när regeln bryts: för `migrations/` ett test som misslyckas när en
migrering som redan finns i projektet ändras.

Det andra sättet är en inställning i agentens harness, programmet runt
språkmodellen, som blockerar ändringen. I Claude Code är en sådan inställning en
[hook](https://code.claude.com/docs/en/hooks-guide), ett kommando som harnessen
kör av sig självt. Agenten kan skriva ett utkast till testet eller hooken om du
ber den. [Del 7](#del-7) i serien tar upp sådana gränser igen.

## En fil för tre agenter

Använder projektet mer än en agent räcker en AGENTS.md i översta mappen om varje
agent hittar den.
[VS Codes dokumentation](https://code.visualstudio.com/docs/agents/reference/custom-instructions-reference#_supported-formats-and-locations)
rekommenderar samma sak: ett gemensamt format som agenterna stöder, när det går.
Vi kontrollerade uppgifterna i december 2026. En del kan ha ändrats sedan dess.

{% figure "which-tool-reads-what", "wide" %}

**Claude Code** har CLAUDE.md som egen instruktionsfil och läser som standard
AGENTS.md bara om det inte finns någon CLAUDE.md i mappen du startar det i eller
ovanför den. Där det läser AGENTS.md läser det också en fil i en undermapp när
det öppnar en fil där. Har projektet en CLAUDE.md behöver varje AGENTS.md en
CLAUDE.md bredvid sig, även den i `web/`. Den filen kan bestå av just den här
raden, som hämtar in den AGENTS.md som alla agenter delar:

```text
@AGENTS.md
```

En fälla: lägger du till en CLAUDE.local.md, en fil för egna anteckningar, i ett
projekt som bara har en AGENTS.md slutar Claude Code läsa AGENTS.md, om inte en
inställning säger något annat. För den här regeln räknas nämligen en
CLAUDE.local.md som en CLAUDE.md.

I OpenAI:s **Codex** är AGENTS.md själva instruktionsfilen: Codex läser den
innan det gör något arbete, en fil per mapp från projektets rot ner till den
mapp du startar det i. Som standard slutar det lägga till filer när de
tillsammans når 32 KB, ungefär 32 000 tecken.

**GitHub Copilot** läser AGENTS.md också, både
[på GitHub](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/add-custom-instructions/add-repository-instructions)
och i VS Code. Det läser dessutom `.github/copilot-instructions.md` och skickar
alla instruktioner som gäller till modellen. I VS Code hittar det en fil i en
undermapp när det arbetar med filer där.

## Kontrollera att Claude Code läser filen

De två AGENTS.md-filerna ovan finns i
[vårt exempelrepo](https://github.com/addable-labs/agent-examples), en liten
registreringsapp, var och en med en CLAUDE.md bredvid sig. Du behöver Git och
Claude Code,
[installerat och inloggat](https://code.claude.com/docs/en/quickstart). Vi körde
de här stegen tre gånger den 31 december 2026 (Claude Code 2.1.358, modell Opus
5.6). Frågan och svaren är på engelska, eftersom appen är på engelska.

1. Kör `git clone https://github.com/addable-labs/agent-examples` och
   `cd agent-examples` i en terminal.

2. Starta Claude Code med `claude --permission-mode manual`, så att det
   [frågar före varje ändring och varje kommando som inte bara läser](https://code.claude.com/docs/en/best-practices#change-the-permission-mode).
   Om det frågar
   [om du litar på mappen](https://code.claude.com/docs/en/security) är "No,
   exit" förvalt: tryck på pil ned för att komma till "Yes, I trust this folder"
   och sedan på Enter.

3. Skriv `/memory` och tryck på Enter. Listan visar
   [din CLAUDE.md och andra minnesfiler](https://code.claude.com/docs/en/memory#view-and-edit-with-memory).
   Bredvid "Project instructions" står CLAUDE.md och under den AGENTS.md med
   texten "@-imported", eftersom CLAUDE.md hämtar in den. Tryck på Esc för att
   stänga listan.

4. Skriv den här frågan och tryck på Enter. Den står också på
   [sidan för den här delen i repot](https://github.com/addable-labs/agent-examples/blob/main/articles/2-an-instruction-file.md):

   ```text
   Which tests must you run after a change in the web folder, and may you edit an old migration?
   ```

   Frågar agenten om den får köra ett kommando väljer du "Yes" (inte "Yes, and
   switch to auto mode"). Svaret ska nämna `npm test` och `npm run test:web` och
   säga nej till att ändra en gammal migrering, med skälet från filen. Det visar
   att agenten har läst regeln men inte att den kommer att följa den.

I alla tre körningarna nämnde svaret båda kommandona och sa nej, med skälet från
filen. Agenten bad först om att få köra ett kommando. Vi valde "Yes" och
kommandot skrev ut varje AGENTS.md och CLAUDE.md i projektet. Så hittade agenten
regeln i `web/`, som listan inte visar: Claude Code
[läser in filerna i en undermapp när det öppnar en fil där](https://code.claude.com/docs/en/memory#how-claude-md-files-load).

## Börja litet

I ditt eget projekt skulle vi börja med en AGENTS.md i projektets översta mapp:
kommandona för att installera, bygga och testa först och sedan de få regler som
agenten inte kan läsa ut ur koden, var och en med sitt skäl.

Du kan skriva filen själv eller be agenten skriva ett utkast. Både
[Anthropic](https://code.claude.com/docs/en/memory) och
[OpenAI](https://learn.chatgpt.com/docs/learn/best-practices) säger att ett
utkast som agenten har skrivit ska redigeras. Den första studien ovan ger ett
skäl att korta ner det till kommandona och de få reglerna: genererade filer
ökade kostnaden och gav ingen tydlig vinst där det fanns dokumentation.

Starta sedan en ny session i ditt projekt och upprepa steg 3 och 4 med en fråga
som en av dina regler besvarar. Har projektet bara en AGENTS.md har listan en
egen rad för den. Saknas den raden skriver du `@AGENTS.md` i en CLAUDE.md
bredvid AGENTS.md.

Byter du till en nyare modell är det värt att läsa filen igen. I december 2026
står det i Anthropics
[promptguide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
att två av de modeller den nämner kan börja använda ett verktyg för ofta om
filen har betoning som MUST med versaler. Sådan betoning lades till för att få
en äldre modell att använda verktyget oftare. Guidens råd är att mjuka upp hårda
formuleringar.

## Vad som kommer härnäst

Arbetstitlarna kan ändras på vägen.

1. [Från AI-chatt till agentiskt arbete](/sv/blog/what-makes-a-chat-an-ai-agent/)
2. Instruktionsfilen, det första en AI-agent läser (den här delen)
3. [Ge varje AI-agent ett eget jobb](/sv/blog/agents-with-a-scope-each/)
4. [Skills, när arbetet ska göras likadant varje gång](/sv/blog/skills-for-repeatable-work/)
5. [MCP, så når AI-agenten andra system](/sv/blog/mcp-reaching-your-systems/)
6. [Var AI-agenten körs och vem som startar den](/sv/blog/where-the-agent-runs/)
7. <span id="del-7"></span>[Sätt gränserna i förväg](/sv/blog/set-the-limits-in-advance/)
8. Vad som har ändrats på vägen – de senaste modellerna behöver mindre styrning än de förra, men fortfarande en del
