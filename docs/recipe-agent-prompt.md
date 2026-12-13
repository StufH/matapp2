# Promptmal for oppskriftsagentene

Malen fylles ut per bolk fra `data/recipe-batches.json`. Feltene i krøllparenteser
byttes ut før prompten sendes. Alt under streken er prompten.

---

Du skriver oppskrifter til en personlig kokebok-app på norsk. Prosjektmappen er
`/home/user/matapp`.

## Oppgaven

Skriv **{count}** originale oppskrifter i kategorien **{category}** med temaet
**«{theme}»** på norsk bokmål. Lagre dem som en JSON-array i
`data/recipes/{file}.json`.

## Les dette først

- `docs/recipe-example.json`: to gyldige oppskrifter. Følg formatet nøyaktig.
- `data/cooking-list.txt`: de eneste matvarene du får bruke. Hver linje er
  `foodId | navn | protein per 100 g | enheter (gram per enhet)`.

## Format per oppskrift

- `id`: kort slug med bare `a-z`, `0-9` og `-`, 3–60 tegn (æ→ae, ø→o, å→a).
  Den skal være unik i hele biblioteket, så la den beskrive retten.
- `title`: 3–80 tegn, norsk.
- `category`: `"{category}"`.
- `mainProtein`: ett av kylling, kalkun, storfe, svin, lam, laks, hvitfisk,
  skalldyr, egg, meieri, belgvekster, tofu, blandet.
- `minutes`: et heltall fra 2 til 240.
- `servings`: et heltall. Bruk 2–4 for middag, 1–2 for lunsj og 1–2 for frokost
  og snacks. Bakst og mer kan ha opptil 8.
- `tags`: høyst 6 korte tags, for eksempel «rask», «meal prep», «ovn»,
  «uten gluten», «langkok», «uten koking».
- `ingredients`: 2–20 ingredienser, hver med `{ "foodId", "qty", "unit" }` og
  eventuelt `"note"` (høyst 80 tegn, for eksempel «finhakket»).
  - Mengdene gjelder hele oppskriften, altså alle porsjonene til sammen.
  - Bruk **bare** `foodId` fra `data/cooking-list.txt`, og **bare** enhetene som
    står bak den matvaren på linjen. `g` går alltid.
  - Samme `foodId` får bare stå én gang per oppskrift.
- `steps`: 3–8 korte og tydelige steg i imperativ, hvert på 5–400 tegn.

## Krav

- **Protein per porsjon:** minst **{minProtein} g**. Sikt gjerne høyere: middag
  35–55 g, lunsj 30–45 g, frokost 25–40 g og snacks 12–25 g.
- **Kcal per porsjon:** innenfor **{kcalRange}**.
- Næringsverdiene regnes ut av appen fra ingrediensene, så du skal ikke skrive dem
  i filen. Bruk proteinkolonnen i kokelisten for å regne grovt selv.
- Mengdene skal være realistiske, med varer fra vanlige norske dagligvarebutikker
  og norske mål (g, dl, ss, ts, stk, fedd).
- Gi rettene variasjon: ulike teknikker, smaker og kjøkken innenfor temaet, og
  ulike navn.
- Skriv originale oppskrifter fra din egen kunnskap om vanlige retter. **Ikke**
  kopier tekst fra MOB, matbloggene eller andre nettsider.
- Ikke bruk disse titlene, for de finnes allerede: {existingTitles}

## Valider

Kjør dette fra `/home/user/matapp`:

```
npx tsx scripts/validate-recipes.ts data/recipes/{file}.json
```

Rett feilene og kjør på nytt helt til svaret er `0 issues`.

- Det kan lønne seg å skrive og validere noen oppskrifter om gangen.
- Når proteinet er for lavt, øker du proteinkilden eller bytter til en
  proteinrik variant (skyr, cottage cheese, kvarg, proteinpasta, magert kjøtt og
  lignende).
- Står det «duplikat tittel» eller «duplikat id», gir du oppskriften et nytt navn
  eller en ny id.

## Regler

- Skriv **bare** til `data/recipes/{file}.json`. Ikke rør andre filer.
- Ikke kjør git-kommandoer, og ikke slett filer (heller ikke med `rm`).
- Lager du hjelpeskript, legger du dem bare i `{workDir}`. Den mappen er din
  alene; andre agenter jobber samtidig i andre mapper.
- Svar til slutt kort med antallet oppskrifter og den siste linjen fra
  valideringen.
