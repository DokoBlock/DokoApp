# Mobiler Doppelkopf-Block

Ein digitaler Spielzettel für Doppelkopf: Spieleabende als Block anlegen, Spiele per Antippen oder Ziehen eintragen, laufende Punktestände, Statistik, Bilanz und Punkteverlauf. Läuft im Browser auf dem Handy, auch offline.

## Stand

| Teil | Status |
|---|---|
| Spielzettel, Spiel-Eingabe mit allen Regeln, Statistik, Bilanz, Chart | fertig (aus dem Prototyp) |
| Import/Export im Format der bisherigen App (Cloudant-JSON) | fertig |
| Offline-Start und „Zum Startbildschirm hinzufügen“ | fertig |
| Anmeldung mit Name und Kennwort (Firebase) | folgt |
| Gruppen und Nutzer in der Datenbank, Upload/Download von Blöcken | folgt |
| Übernahme der alten Daten aus Cloudant | folgt |

Bis die Datenbank angebunden ist, speichert die App alles nur im Browser des Geräts.

## Aufbau

```
index.html             Startseite der App
css/app.css            Aussehen
js/app.js              Programmlogik und Oberfläche
fonts/                 Schriften (Barlow, SIL Open Font License)
icons/                 App-Symbole (eigene Zeichnung, Kreuz-Damen)
manifest.webmanifest   Angaben für „Zum Startbildschirm hinzufügen“
sw.js                  Service Worker für den Offline-Betrieb
```

Es gibt bewusst keine Build-Werkzeuge und keine Fremdbibliotheken: Die Dateien laufen so, wie sie hier liegen, in jedem Browser. Das hält die App über Jahre wartungsarm.

## Datenformat

Ein Spielblock wird im selben JSON-Format gespeichert und exportiert wie in der bisherigen App (`team`, `datum`, `spieler`, `suffix`, `locked`, `comment`, `spiele[]` mit `gewinner`, `verlierer`, `punkte`, `partei`, `bock`, `nogame`, `nogame_user`, `hochzeit`, `braut`, `armut`, `reicher`, `re`, `kontra`, `karlchen`, `nokarlchen`, `fuchs`, `nofuchs`, `doppelkopf`, `schweine`, `geschmissen`, `vergeben`, `verworfen`, `abgelehnt`). Neu hinzugekommen ist nur `geber` (vom Nutzer neu gesetzte Geber), das die alte App ignoriert.

## Eine neue Version veröffentlichen

Änderungen kommen als Pull Request. Nach dem Übernehmen („Merge“) ist die neue Version nach ein, zwei Minuten online. Damit Handys, die die App offline vorhalten, die neuen Dateien laden, wird in `sw.js` die Zeile `const VERSION = 'v1'` hochgezählt.
