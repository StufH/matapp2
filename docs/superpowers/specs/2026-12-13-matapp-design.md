# Matapp for iPhone: proteinfokusert måltidsplanlegger uten abonnement

## Context
Brukeren bruker i dag MOB og liker spesielt to ting: den proteinfokuserte måltidsplanleggeren og den enkle måten å endre porsjoner på. Målet er en egen app på iPhonen som gjør det samme, men uten abonnement og uten noen løpende kostnader. Den skal ha nok oppskrifter til at brukeren aldri trenger å lete etter flere, og den skal gi mer tilpasning.

Appen er kun til personlig bruk. Den skal ikke selges, ikke legges ut i App Store og ikke konkurrere med MOB. Den lages for én person på én telefon, og den som bruker den, lager mat til flere i husstanden.

Arbeidsmappen er tom, så prosjektet starter helt fra bunnen.

**Slik ser vi at den lykkes:** Brukeren har et fullverdig alternativ til MOB som koster 0 kr i drift. Det tar noen få minutter å planlegge en uke, og det er tydelig at proteinmålet nås.

## Mål
1. **Ukeplanlegger med proteinmål.** Brukeren setter et eget mål for protein per dag, og et valgfritt kalorimål. Hver dag viser hvor nær planen er målet. Knappen «Foreslå et måltid med ~X g» finner oppskrifter i biblioteket som fyller det som mangler.
2. **Dagsoppsett brukeren styrer selv.** Brukeren bestemmer hvilke måltider dagen har (frokost, lunsj, middag, snacks og så videre) og hvor stor «min porsjon» er til hvert av dem. Det finnes én standardmal, og den kan overstyres for enkeltdager.
3. **Porsjoner for husstanden.** Husstandens størrelse er en innstilling, for eksempel 2. Hvert måltid lages som standard til hele husstanden, og antallet kan endres med [–]/[+] per måltid. Det er bare brukerens egen porsjon (for eksempel 1,5) som telles mot proteinmålet. Handlelisten tar med alle porsjonene.
4. **Bytte ingredienser.** Brukeren trykker på en ingrediens og får foreslått bytter, med endringen i protein og kalorier. Det går også an å søke opp hvilken som helst ingrediens. Endringen lagres som brukerens egen versjon, og originalen blir liggende urørt.
5. **Stort oppskriftsbibliotek med omtrent 500 proteinrike oppskrifter** på norsk, med ingredienser fra vanlige norske dagligvarebutikker. Fordelingen er omtrent 100 frokost, 120 lunsj, 220 middag og 60 snacks/dessert. Hovedmåltidene har som regel minst 30 g protein per porsjon. Med så mange oppskrifter kan brukeren spise en ny middag hver dag i over et halvt år.
6. **Handleliste fra ukeplanen.** Like ingredienser slås sammen og grupperes etter hvor de står i butikken. Brukeren kan krysse av og dele listen som tekst. Basisvarer som salt og olje kan markeres med «har hjemme».
7. **Næringsverdier regnes alltid ut fra ingrediensene** ved hjelp av Matvaretabellen. Da stemmer tallene også etter at porsjoner er endret eller ingredienser byttet.
8. **Bilder:** Oppskriftene vises som fargekort med et ikon for hovedproteinet. Brukeren kan legge til eget bilde fra kamerarullen. Bildet nedskaleres og lagres lokalt, og det blir med i sikkerhetskopien.
9. **Sikkerhetskopi:** Alle data kan eksporteres til og importeres fra en fil.

## Ikke-mål (v1)
- AI i appen eller andre funksjoner som koster penger per bruk
- Synkronisering mellom flere enheter eller deling med husstanden
- Apple Helse og widgets
- Import av oppskrifter fra lenker
- Å skrive inn helt nye oppskrifter fra bunnen (det går fortsatt an å lage egne versjoner med bytter og porsjoner)
- Filter for allergier eller ting brukeren ikke liker
- Rester eller meal prep som legges inn i planen automatisk
- Logging av hva som faktisk ble spist
- Strekkodeskanning
- Publisering, salg eller markedsføring

## Anti-mål (dette ville vært en fiasko, selv om appen virket)
- Appen koster noe å bruke, enten som fast avgift eller per bruk.
- Det tar lengre tid enn i MOB å planlegge en uke og få handlelisten.
- Næringsverdiene er feil eller henger ikke sammen.
- Brukeren mister data.
- Biblioteket føles tynt eller gjentar seg etter noen uker.

## Tilnærminger (brukeren valgte A)
- **A. Web-app på hjemskjermen (PWA), valgt.** Den er gratis, krever ingen Mac og virker uten nett. Jeg kan bygge og teste alt i denne økten. Den kan ikke kobles til Apple Helse og har ingen widgets.
- B. Vanlig iPhone-app (SwiftUI). Den krever Mac og Xcode, og Apples utviklerprogram koster rundt 1000 kr i året. Forkastet.
- Forkastet tidlig: en ferdig app med engangspris, som Paprika, fordi den mangler proteinmål og utregning av næringsverdier. Også et selvhostet system, som Mealie, fordi det trenger en server som alltid står på.

## Avgjort av brukeren
- **Oppskrifter:** Det lages ett stort, fast bibliotek når appen bygges. Appen har ingen AI. Sonnet-subagenter brukes kun til å skrive oppskriftene og til ingenting annet.
- **Tilpasning** betyr eget proteinmål, bytte av ingredienser og fritt dagsoppsett.
- **Porsjoner:** Det lages mat til flere, men bare brukerens eget protein telles.
- **Lagring:** Bare én bruker på én telefon, uten server.
- **Plattform:** web-app (A).
- **Bilder:** fargekort og egne bilder.
- **Hosting:** Repoet `StufH/matapp` er offentlig, og appen ligger på `stufh.github.io/matapp`. Ingen brukerdata havner i repoet.

## Slik lages oppskriftsbiblioteket
- Dette skjer først når ingrediensdatabasen er på plass, slik at hver ingrediens kan peke på en gyldig `foodId`.
- Oppskriftene skrives av Sonnet-subagenter (`Agent`, `model: "sonnet"`) i bolker på omtrent 25 per agent. Hver bolk har en kategori og et tema, for eksempel «middag: kylling, asiatisk», så det blir variasjon og ingen dubletter. Det gir omtrent 20 agenter.
- **Hver agent får:** et JSON-skjema, listen over ingredienser med `foodId`, krav om protein per kategori, norske mål (g, dl, ss, ts, stk) og en liste over titler som allerede finnes.
- **Opphavsrett:** Agentene skriver originale oppskrifter fra egen kunnskap om vanlige retter. De kopierer ikke tekst fra MOB eller andre nettsteder, siden klassiske retter ikke eies av noen.
- Hver agent skriver én fil, `data/recipes/<kategori>-<tema>.json`.
- **Validering og retting:** Et valideringsskript kjøres etter hver bolk. Det sjekker skjema, at hver `foodId` er gyldig, at proteinkravet er nådd (regnet ut fra ingrediensene), og at det ikke finnes dubletter. Jeg retter feilene selv i hovedøkten. En bolk med mange feil kjøres én gang til.
- **Ingen andre subagenter:** Implementasjonen kjøres i hovedøkten (`superpowers:executing-plans`), ikke med `subagent-driven-development`.

## Teknisk oppsett (mine valg)
- **Stack:** React, TypeScript og Vite. PWA-delen lages med vite-plugin-pwa (service worker for bruk uten nett og manifest med ikon). Brukergrensesnittet er på norsk.
- **Lagring:** IndexedDB via Dexie. Appen ber om varig lagring med `navigator.storage.persist()`. Eksport og import skjer med en JSON-fil gjennom delingsarket i iOS.
- **Ingrediensdatabase:** et utvalg på omtrent 400–600 vanlige matvarer fra Matvaretabellen (Mattilsynet, åpne data med krav om kildehenvisning), som pakkes inn i appen som JSON. Den inneholder verdier per 100 g og omregning fra enheter som stk, dl, ss og ts til gram. Kildehenvisningen vises på Om-siden.
  - Under byggingen må denne økten få nettilgang til `www.matvaretabellen.no`, som er blokkert nå. Jeg ber om det med en godkjenningsboks når vi kommer dit.
- **Oppskriftsmodell:** Hver ingrediens peker på en matvare med `foodId`, mengde og enhet. Næringsverdier regnes ut på samme måte overalt: per porsjon, for «min porsjon» og per dag. Det skjer i én ren funksjonsmodul som testes grundig. Avrunding ved skalering (for eksempel 1,5 egg) er en ren visningsregel.
- **Biblioteket i appen:** Oppskriftene pakkes inn som statisk JSON og lastes ved første oppstart. Hvis en senere versjon av appen oppdaterer startoppskriftene, røres aldri brukerens egne versjoner.
- **Bytte-forslag:** en kuratert byttetabell, for eksempel fløte → cottage cheese eller kesam, pasta → proteinpasta og ris → blomkålris, i tillegg til fritt søk i ingrediensdatabasen. Som standard byttes det med samme vekt, og vekten kan redigeres.
- **Skjermer:** Uke, Bibliotek (søk og filter på måltidstype, protein per porsjon, tid og hovedprotein), Oppskrift (porsjoner, min porsjon, bytte og bilde), Handleliste og Innstillinger (mål, dagsmal, husstand og sikkerhetskopi).

## Overlatt til den som bygger
Disse tingene avgjøres underveis: rangeringen bak «foreslå måltid», mappestrukturen, det visuelle uttrykket (med frontend-design-skillen) og hvordan enheter avrundes.

## Neste steg etter godkjenning
1. Lage `/home/user/matapp`, kjøre `git init` og lagre dette designet som `docs/superpowers/specs/2026-12-13-matapp-design.md` med commit.
2. Kalle skillen `superpowers:writing-plans` for å lage en detaljert implementasjonsplan. Byggingen gjøres testdrevet, i hovedøkten.
3. Byggerekkefølge: datamodell og næringsmotor → ingrediensdatabase → oppskriftsbibliotek (Sonnet-subagenter og validering) → planlegger og porsjoner → bytte → handleliste → bilder → PWA, uten nett og sikkerhetskopi → hosting.

## Verifisering
- **Vitest:** næringsutregning, skalering, «min porsjon», summering per dag mot målet, sammenslåing i handlelisten og bytter.
- **Biblioteket:** Valideringsskriptet går uten feil på alle omtrent 500 oppskriftene, og fordelingen per kategori og hovedprotein rapporteres.
- **Playwright** (Chromium med iPhone-visning) går gjennom hovedløpet: sette mål → planlegge en uke → endre porsjoner → bytte en ingrediens → legge til et bilde → åpne handlelisten → ta sikkerhetskopi og gjenopprette den. Testen kjøres også i flymodus etter første lasting.
- **Til slutt på brukerens iPhone:** legge appen til på hjemskjermen i Safari, planlegge en uke og sjekke at dataene fortsatt er der etter at appen er lukket og åpnet igjen.
