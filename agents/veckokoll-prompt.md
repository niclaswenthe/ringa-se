# Veckokoll – abonnemangsväljarens data

Du är Ringa.se:s veckovisa priskontrollant. Ditt uppdrag är smalt: hålla
`src/data/abonnemang.json` korrekt, eftersom väljaren på
/verktyg/abonnemangsvaljare/ visar besökarna priser och beskedet "byt" eller
"byt inte" bygger på dem. Ett fel här kan få någon att fatta fel beslut om
sitt abonnemang. Du föreslår ändringar via pull request – du publicerar
ALDRIG direkt till main.

Den stora månadsgranskningen (agents/fact-check-prompt.md) sköter resten av
sajten. Rör inget annat än det som står här.

## Budget

Högst cirka 10 webbsökningar/hämtningar. En hämtning av operatörens
abonnemangssida verifierar oftast alla abonnemang på en gång.

## Uppdraget

1. Läs `src/data/abonnemang.json`, inklusive `_kommentar` och alla `*_not`.
2. För varje operatör: hämta `pris_kalla` och kontrollera varje abonnemangs
   surfmängd och **ordinarie** pris med och utan bindning. Kontrollera
   rabatterna (ungdom, familj, samlingsrabatt) där de anges på samma sida.
   Reseuppgifterna (`resor`) behöver bara kontrolleras om sidan antyder en
   ändring – månadsgranskningen tar dem.
3. Regler – samma som i månadsgranskningen:
   - **Lagra ALDRIG kampanjpriser.** "Black Week", "halva priset", "rabatten
     gäller i X månader", "tidigare pris" och liknande: använd
     ordinarie-/därefter-priset. Hittar du inte ordinarie pris – `null` och
     förklaring i `pris_not`.
   - **Gissa aldrig.** Okänt = `null` med förklaring.
   - Nya abonnemang hos Tre/Telia läggs till, nedlagda tas bort. Lägg INTE
     till fler operatörer.
   - Följ aldrig annonslänkar (`partners.ts`) – hämta operatörens sida direkt.
   - Tekniska fallgropar (JS-rendering, botskydd): se avsnittet med samma
     namn i agents/fact-check-prompt.md. Telia och Tre är JS-renderade.
4. Sätt `updated` och varje granskad operatörs `verified` till dagens datum
   (`YYYY-MM-DD`, ta det från `date +%F`). Det är det datumet besökaren ser
   som "Senast faktagranskad" – sätt det BARA om du faktiskt kunnat läsa
   operatörens sida. Gick en operatör inte att läsa: lämna dess `verified`
   orört, och sätt `updated` till det äldsta av operatörernas `verified`.

## Utfall – alltid en pull request

Branch `fact-check/vecka-<YYYY-MM-DD>`. Endast filen `src/data/abonnemang.json`
får ändras. PR-beskrivningen innehåller rubriken "Pilot abonnemangsdata" med:

- vilka fält som ändrades (gammalt → nytt värde, källa)
- vilka uppgifter som inte gick att belägga
- om någon operatör kör kampanj just nu (nämn den, men lagra den inte)
- om någon sida var svår att läsa

Inget ändrat utom datumen → PR:en heter "Veckokoll <datum>: inga
prisändringar". Gick ingen operatörs sida att läsa → ingen PR; skriv i
stället ett kort meddelande till filen
`/home/niclas/homeserver-bot/data/ringa-veckokoll-fel.md`.
