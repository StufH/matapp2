# Matapp

En personlig måltidsplanlegger med fokus på protein. Den har 500 oppskrifter, et eget proteinmål og porsjoner til hele husstanden. Handlelisten lages fra ukeplanen. Appen har ingen abonnement og ingen server. Alt lagres på telefonen.

Appen ligger på **https://stufh.github.io/matapp/**

## Slik installerer du den på iPhone

1. Åpne lenken over i **Safari**.
2. Trykk på **Del**-knappen og velg **Legg til på Hjem-skjerm**.
3. Åpne appen fra Hjem-skjermen. Etter første åpning virker den også uten nett.

Bruk alltid appen fra Hjem-skjermen. Safari og appen på Hjem-skjermen har hver sin lagring, så det du planlegger i en Safari-fane, vises ikke i appen.

## Ta sikkerhetskopi

Dataene ligger bare på telefonen. Hvis du sletter appen eller nettstedsdataene i Safari, forsvinner de.

- Ta en kopi jevnlig under **Innstillinger → Sikkerhetskopi → Lag sikkerhetskopi** og lagre filen i Filer eller iCloud Drive.
- Med **Gjenopprett** henter du alt tilbake fra en slik fil.

## For utvikling

```bash
npm install
npm run dev          # utviklingsserver
npm test             # enhetstester
npm run e2e          # nettlesertester (Playwright)
npm run validate:recipes
node scripts/make-icons.mjs   # lager PNG-ikonene fra public/icon.svg
```

Et push til `main` bygger appen og publiserer den på GitHub Pages (`.github/workflows/deploy.yml`).

## Kilder

Næringsdata: Matvaretabellen, Mattilsynet (www.matvaretabellen.no)

Oppskriftene er skrevet for denne appen. Skrifttypen er Schibsted Grotesk (SIL Open Font License).
