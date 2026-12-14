# Mobiler Doppelkopf-Block

Ein digitaler Spielzettel für Doppelkopf: Spieleabende als Block anlegen, Spiele per Antippen oder Ziehen eintragen, laufende Punktestände, Statistik, Bilanz und Punkteverlauf. Läuft im Browser auf dem Handy, auch offline.

## Stand

| Teil | Status |
|---|---|
| Spielzettel, Spiel-Eingabe mit allen Regeln, Statistik, Bilanz, Chart | fertig (aus dem Prototyp) |
| Import/Export im Format der bisherigen App (Cloudant-JSON) | fertig |
| Offline-Start und „Zum Startbildschirm hinzufügen“ | fertig |
| Anmeldung mit Name und Kennwort (Firebase Authentication) | fertig |
| Gruppen und Nutzer in der Datenbank (Cloud Firestore), Blöcke laden und hochladen | fertig |
| Import alter Blöcke (einzeln oder als Cloudant-Gesamtexport) | fertig |

Blöcke liegen zuerst auf dem Gerät und funktionieren ohne Internet. In die Datenbank kommen sie manuell (Admin: „In Datenbank hochladen“), heruntergeladen werden sie über „Aus Datenbank laden“.

## Einrichtung (einmalig)

1. **Sicherheitsregeln einspielen:** Firebase-Konsole → Datenbanken und Speicher → Firestore → Reiter „Regeln“. Den Inhalt von [`firestore.rules`](firestore.rules) hineinkopieren und „Veröffentlichen“.
2. **App veröffentlichen:** GitHub → Settings → Pages → Source „Deploy from a branch“, Branch `main`, Ordner `/ (root)` → Save. Nach ein, zwei Minuten läuft die App unter `https://dokoblock.github.io/dokoapp/`.
3. **Ersten Admin anlegen:** App öffnen → „Ersteinrichtung starten“ → eigenen Namen und Kennwort (mind. 8 Zeichen) vergeben.
4. **Gruppen und Nutzer anlegen:** Menü → Gruppen bzw. Nutzer.

## Kennwort vergessen

Kennwörter setzt der Admin zurück: Menü → Nutzer → Spieler auswählen → „Kennwort zurücksetzen“ und der Anleitung folgen (Anmelde-Zugang in der Firebase-Konsole löschen, Spieler mit neuem Kennwort neu anlegen; seine Spiele bleiben erhalten). Jeder Spieler kann sein Kennwort außerdem selbst ändern (Menü → Kennwort ändern).

## Aufbau

```
index.html             Startseite der App
css/app.css            Aussehen
js/app.js              Programmlogik und Oberfläche
js/cloud.js            Anbindung an Firebase (Anmeldung, Datenbank) – einzige Stelle mit Datenbank-Code
js/firebase-config.js  Kennung des Firebase-Projekts (kein Geheimnis)
firestore.rules        Sicherheitsregeln der Datenbank
vendor/firebase/       Firebase-Bibliothek 13.4.0, lokal statt vom Google-CDN
fonts/                 Schriften (Barlow, SIL Open Font License)
icons/                 App-Symbole (eigene Zeichnung, Kreuz-Damen)
manifest.webmanifest   Angaben für „Zum Startbildschirm hinzufügen“
sw.js                  Service Worker für den Offline-Betrieb
```

Es gibt bewusst keine Build-Werkzeuge: Die Dateien laufen so, wie sie hier liegen, in jedem Browser. Einzige Fremdbibliothek ist Firebase, und die liegt im Repository. Das hält die App über Jahre wartungsarm.

## Datenbank

| Sammlung | Inhalt |
|---|---|
| `users/{uid}` | Name, Gruppen, Admin ja/nein |
| `groups/{name}` | Einstellungen der Gruppe (`euro`: Spende anzeigen) |
| `blocks/{id}` | vollständiger Spielblock im Format der bisherigen App |
| `blockindex/{id}` | kleine Übersicht je Block für die Liste |
| `config/setup` | Merker, dass der erste Admin angelegt ist |

Angemeldet wird per Name; intern wird daraus eine feste Kunst-Adresse (`name@<projekt>.firebaseapp.com`), an die nie Post geht.

## Datenformat

Ein Spielblock wird im selben JSON-Format gespeichert und exportiert wie in der bisherigen App (`team`, `datum`, `spieler`, `suffix`, `locked`, `comment`, `spiele[]` mit `gewinner`, `verlierer`, `punkte`, `partei`, `bock`, `nogame`, `nogame_user`, `hochzeit`, `braut`, `armut`, `reicher`, `re`, `kontra`, `karlchen`, `nokarlchen`, `fuchs`, `nofuchs`, `doppelkopf`, `schweine`, `geschmissen`, `vergeben`, `verworfen`, `abgelehnt`). Neu hinzugekommen ist nur `geber` (vom Nutzer neu gesetzte Geber), das die alte App ignoriert.

## Eine neue Version veröffentlichen

Änderungen kommen als Pull Request. Nach dem Übernehmen („Merge“) ist die neue Version nach ein, zwei Minuten online. Bei jeder neuen Version werden drei Stellen angepasst: `VERSION` in `sw.js`, `APP_VERSION`/`APP_DATE` oben in `js/app.js` und ein neuer Eintrag oben in der Liste `HISTORY` in `js/app.js` (erscheint im Menü unter „Versionshistorie“).
