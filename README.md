# De Lijn Roleplay België — testprototype

Fan-made en niet-officieel project. Dit is een vroege testomgeving, geen volledige simulatie van België.

## Wat zit erin?
- 3D-teststraat met kruispunt, zebrapad, verkeerslichten en twee bushaltes.
- Bestuurbare bus met camera in eerste en derde persoon (C).
- Basis multiplayer via Socket.IO: verbonden spelers zien elkaars positie en naam.
- Keuze tussen standaardbus (12 m), midibus (8,5 m) en gelede bus (18 m) als eigen 3D-prototype-uitvoeringen.
- Deuren openen/sluiten met E; bus terugzetten met R.
- Mobiele rijbediening met knoppen op het scherm.
- Passagiersrol meteen beschikbaar.
- Aanvragen voor buschauffeur, trambestuurder, controleur, politie, technieker en dispatcher.
- Owner-dashboard om actieve rol-aanvragen goed te keuren of te weigeren.

## Besturing
- WASD of pijltjestoetsen: rijden
- C: camera wisselen
- E: deuren openen/sluiten
- R: bus terugzetten
- Op telefoon/tablet verschijnen rij-knoppen op het scherm.

## Owner-dashboard instellen
1. Open de Render-service en ga naar **Environment**.
2. Voeg een environment variable toe met de naam `OWNER_CODE`.
3. Kies zelf een nieuwe, unieke geheime waarde. Gebruik geen code die eerder in een chat werd gedeeld.
4. Sla op en laat Render opnieuw deployen.
5. Open in de game **Owner-dashboard**, vul die code in en laad de aanvragen.

De code staat uitsluitend server-side en hoort nooit in de websitecode of GitHub te staan.

## Belangrijke prototypebeperkingen
- Rol-aanvragen en spelers zijn voorlopig alleen in het servergeheugen opgeslagen. Ze verdwijnen bij een herstart of wanneer de gratis service slaapt. Er is nog geen permanente account- of database-opslag.
- Het owner-dashboard kan alleen actieve rol-aanvragen afhandelen; dit is nog geen volwaardig accountbeheer.
- De voertuigtypes en lengtes volgen de categorieën die De Lijn beschrijft (midi 8,5 m, standaard 12 m en geleed 18 m), maar de modellen zijn zelfgemaakte vereenvoudigde 3D-vormen en geen exacte officiële voertuigen.
- Officiële logo's, foto's en beschermde 3D-assets vereisen toestemming of een passende licentie.
- De volledige Belgische kaart, echte dienstregelingen, haltes, trams, dispatcherfuncties en permanente accounts worden in volgende ontwikkelfases gebouwd.

## Uitvoeren
Node.js 20+: `npm install` en `npm start`.
