# De Lijn 3D Vlaanderen

Fan-made, niet-officieel project om het volledige Vlaamse De Lijn-netwerk op een interactieve 3D-kaart te bekijken.

## Wat werkt in deze versie?
- Interactieve kaart van Vlaanderen op basis van OpenStreetMap / OpenFreeMap.
- 3D-weergave met gebouwen, kantelbare camera, zoomen en draaien.
- GTFS Static ZIP importeren in de browser.
- Inlezen van officiële routes, routevormen, haltes en voorbeeldhaltevolgordes.
- Lijnen zoeken en filteren op bus of tram.
- Een lijn selecteren om de route en haltes te bekijken.
- Eenvoudige busritsimulatie langs de echte routegeometrie.
- Werkt op desktop en mobiele browsers.

## Echte De Lijn-data laden
1. Open de [Belgian Mobility Open Data Portal](https://data.belgianmobility.io/en/data.html?agency=delijn).
2. Ga naar **GTFS Static Data → De Lijn → Download**.
3. Accepteer de gebruiksvoorwaarden en download het GTFS ZIP-bestand.
4. Open De Lijn 3D Vlaanderen en kies **Kies GTFS-ZIP**.
5. De website verwerkt lokaal in je browser de bestanden `routes.txt`, `stops.txt`, `trips.txt`, `shapes.txt` en `stop_times.txt`.

De GTFS Static-data wordt volgens de portal dagelijks bijgewerkt. Voor actuele posities van voertuigen is een afzonderlijke realtime-feed/API nodig; deze versie toont nog geen live GPS-posities.

## Techniek
- Node.js + Express server (bestaande hosting)
- MapLibre GL JS met OpenFreeMap-kaartstijl en 3D-gebouwen
- JSZip en Papa Parse voor GTFS ZIP/CSV-import
- Geen betaalde Lovable-credits of externe AI-builder nodig

## Lokaal uitvoeren
Node.js 20+:
```bash
npm install
npm start
``
Open daarna `http://localhost:3000`.

## Data en naamsvermelding
De kaart gebruikt OpenStreetMap/OpenFreeMap. De dienstregelingsgegevens komen uit de officiële De Lijn GTFS Static-feed via de Belgian Mobility Open Data Portal. Dit is een fanproject en is niet verbonden aan of goedgekeurd door De Lijn. Volg de licentie- en naamsvermeldingsvoorwaarden van de gebruikte datasets.
