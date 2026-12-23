# 🔐 SICHERHEIT STUFE 2 (v957) – bitte in dieser Reihenfolge

**Ehrlich vorweg:** Nicht an echtem Firebase getestet (nur mit einer Simulation). Darum Schritt für Schritt,
und alte Regeln vorher kopieren. Geht etwas schief → alte Regeln wieder einfügen, dann ist alles wie vorher.

## Schritt 0 – Anmeldemethoden einschalten (Firebase-Konsole → Authentication → Anmeldemethode)
- **Anonym** aktivieren.
- **E-Mail/Passwort** aktivieren (den „E-Mail-Link"-Schalter NICHT).
Ohne das läuft das Spiel einfach wie früher weiter (alles ist so gebaut, dass es dann nichts kaputt macht).

## Schritt 1 – Version v957 hochladen und selbst einmal spielen
- Als **Bu** einloggen. Beim allerersten Laden lädt die Seite einmal von selbst neu – das ist normal.
- In der Konsole unter Authentication → Nutzer erscheinen jetzt Konten. Dein Konto hat eine E-Mail, die mit `u…@mischa-spiel.de` beginnt.
- Beim Einloggen wird das Passwort jedes Spielers einmal bei Firebase angelegt und das Klartext-Passwort aus der Datenbank gelöscht.
  Das passiert Spieler für Spieler beim nächsten Login. Wer sich lange nicht einloggt, hat sein Klartext-Passwort so lange noch in der Datenbank.

## Schritt 2 – Dich als Admin eintragen
1. Im Spiel als Bu: Zoo → Admin-Panel. Ganz oben steht „🔐 Sicherheit (Admin-ID)" mit einer langen ID. „ID kopieren".
2. Firebase-Konsole → Realtime Database → Daten → beim Hauptknoten auf „+" → Name: `zoo_admins`, dann darin neuer Eintrag: **Name = deine ID, Wert = true**.
3. Im Admin-Panel steht danach „✅ Dieses Gerät ist als Admin eingetragen".
Die ID gehört zu deinem Spieler-Konto: Du hast dieselbe ID auf allen Geräten, wenn du dich dort als Bu anmeldest.
Weitere Admins (Spieler mit Admin-Zugang) brauchen ihre eigene ID in `zoo_admins`.
**Solange `zoo_admins` leer ist**, funktioniert das Master-Passwort noch. Sobald dort eine ID steht, gilt es nur noch für Admin-Geräte.

## Schritt 3 – Neue Regeln veröffentlichen
**Realtime Database → Regeln:**
```json
{
  "rules": {
    "zoo_admins":    { ".read": "auth != null", ".write": false },
    "zoo_admin_cmd": { ".read": "auth != null", ".write": "auth != null && root.child('zoo_admins').child(auth.uid).val() === true" },
    "zoo_announce":  { ".read": "auth != null", ".write": "auth != null && root.child('zoo_admins').child(auth.uid).val() === true" },
    "zoo_season":    { ".read": "auth != null", ".write": "auth != null && root.child('zoo_admins').child(auth.uid).val() === true" },
    "zoo_viol":      { ".read": "auth != null", ".write": "auth != null", ".indexOn": ["k", "t"] },
    "zoo_trades":    { ".read": "auth != null", ".write": "auth != null", ".indexOn": ["createdAt"] },
    "$top": {
      ".read":  "auth != null && $top.matches(/^zoo_/)",
      ".write": "auth != null && $top.matches(/^zoo_/)"
    }
  }
}
```
Admin-Befehle (`zoo_admin_cmd`), Ankündigungen und Jahreszeiten-Events dürfen damit nur noch Admin-Konten schreiben.

**Firestore Database → Regeln:**
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{col}/{document=**} {
      allow read, write: if request.auth != null && col in [
        'banned_devices','banned_players','calibration','calibration_overrides',
        'calibration_records','config','mischa_admin','mischa_players','player_bans',
        'player_device_fonts','player_messages','player_reports','reaction_times',
        'report_images','score_records','zoo_broadcast','zoo_chat','zoo_config',
        'zoo_events','zoo_news','zoo_polls','zoo_quests','zoo_reports','zoo_users',
        'zoo_voice_signal','zoos','zoo_players','zoo_instances','players'
      ];
    }
  }
}
```

## Schritt 4 – Testen
Spiel öffnen: einloggen, Zoo, Chat, Admin-Panel (Befehl senden), Schach. Wenn etwas „permission denied" meldet →
Regeln zurück auf die alten und mir den Namen des Pfads sagen.

## Was das bringt – und was nicht
- ✅ Passwörter stehen nicht mehr lesbar in der Datenbank. Das Master-Passwort aus dem Spielcode wirkt nur noch auf Admin-Geräten.
- ✅ Die Datenbank ist nur noch für angemeldete Geräte offen, Admin-Befehle nur für Admin-Konten.
- ❌ Ein technisch geschickter Spieler kann weiterhin Spielerdaten anderer ändern (Geschenke, Tauschen, Klauen brauchen Schreibrechte auf fremde Daten). Dagegen hilft nur ein Server (Cloud-Funktionen, kostenpflichtiger Blaze-Tarif).
- Ein Spieler, der sich gar nicht mehr einloggen kann (z. B. Konto in Authentication gelöscht): Nutzer dort löschen, dann im Dokument
  `mischa_players/<name>` das Feld `password` mit dem neuen Passwort anlegen und `pwAuth` löschen – beim nächsten Login wird er neu umgestellt.

---

# Firestore Rules für Multiplayer

## Problem
Firebase zeigt "permission-denied" → Multiplayer funktioniert nicht.

## Fix (einmalig in Firebase Console)

1. Gehe zu: https://console.firebase.google.com
2. Wähle Projekt: mischa-denkspiel
3. Klicke: Firestore Database → Rules
4. Ersetze alles mit:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

5. Klicke "Publish"

## Collections die freigegeben werden müssen
- zoo_players (Spielerpositionen)
- zoo_events (Tier-Käufe für alle sichtbar)
- zoo_broadcast (Admin-Events wie Glücksrad-Wechsel)
- zoo_instances (Zoo-Instanzen mit bis zu 20 Spieler-Slots — dynamisch erstellt)
- zoo_news (Live-Neuigkeiten-Banner)
- zoos (Gespeicherte Zoos)
- players (Denkspiel-Spielerdaten)
- zoo_quests (NEU: Deko-Quests, vom Admin erstellt — Firestore-Collection)

---

# Realtime Database Rules (separat von Firestore oben!)

## Problem
`permission_denied at /zoo_device_diag` — die Diagnose-Seite zeigt "(keine Geräte-Snapshots)",
obwohl Geräte längst versuchen, dorthin zu schreiben (siehe Crash-Log: `FIREBASE WARNING: set at
/zoo_device_diag/... failed: permission_denied`). Das ist eine ANDERE Firebase-Rules-Seite als
oben — Realtime Database hat eigene Regeln, getrennt von Firestore.

## Fix (einmalig in Firebase Console)

1. Gehe zu: https://console.firebase.google.com
2. Wähle Projekt: mischa-denkspiel
3. Klicke: Realtime Database → Regeln (Rules) — NICHT "Firestore Database"!
4. Ersetze alles mit:

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

5. Klicke "Veröffentlichen" (Publish)

Das gibt allen bestehenden Pfaden (zoo_hot, zoo_broadcast, zoo_admin_cmd, zoo_device_diag, usw.)
und jedem zukünftigen Pfad automatisch Zugriff — kein erneuter Rules-Fix nötig, wenn später mal
ein neuer Pfad dazukommt.


---

# 🔒 Sicherere Regeln (Stufe 1, v903) – optional, NICHT automatisch aktiv

**Ehrlich vorweg:** Das Spiel hat keine Firebase-Anmeldung. Darum kann keine Regel sicher
unterscheiden, ob jemand Admin ist oder nicht. Diese Stufe schützt aber vor dem Häufigsten:
fremde/zufällige Pfade und Sammlungen werden gesperrt (Müll, Fremdnutzung, Tippfehler-Bots).
Sie wurde aus dem Code abgeleitet, aber **nicht an echtem Firebase getestet**.

**So gehst du sicher vor:** Alte Regeln vorher kopieren und aufheben. Nach dem Veröffentlichen
Spiel öffnen (Chat, Zoo, Admin-Panel, Glücksrad). Geht etwas nicht mehr → alte Regeln wieder einfügen.

## Realtime Database (Regeln)
Das Spiel nutzt dort nur Pfade, die mit `zoo_` beginnen.

```json
{
  "rules": {
    "$top": {
      ".read": "$top.matches(/^zoo_/)",
      ".write": "$top.matches(/^zoo_/)"
    }
  }
}
```

## Firestore (Regeln)
Nur die Sammlungen, die das Spiel wirklich benutzt, bleiben offen.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{col}/{document=**} {
      allow read, write: if col in [
        'banned_devices','banned_players','calibration','calibration_overrides',
        'calibration_records','config','mischa_admin','mischa_players','player_bans',
        'player_device_fonts','player_messages','player_reports','reaction_times',
        'report_images','score_records','zoo_broadcast','zoo_chat','zoo_config',
        'zoo_events','zoo_news','zoo_polls','zoo_quests','zoo_reports','zoo_users',
        'zoo_voice_signal','zoos','zoo_players','zoo_instances','players'
      ];
    }
  }
}
```

## Was Stufe 2 bräuchte (später, grösserer Umbau)
Anonyme Firebase-Anmeldung im Spiel + Admin-Rechte über eine Admin-Liste in der Datenbank.
Erst dann kann man z. B. `zoo_admin_cmd`, Sperren und `zoo_config` nur für Admins schreibbar machen.

---

# Realtime Database: Indexe gegen Ruckler (v929)

## Problem
Die Diagnose zeigt: `FIREBASE WARNING: Using an unspecified index … ".indexOn": "k" / "t" at /zoo_viol` und
`".indexOn": "createdAt" at /zoo_trades`. Ohne Index lädt jeder Spieler bei jedem Start die GANZE Tabelle
(zoo_viol ≈ 106 KB, mehrfach) und filtert im Browser – das ist ein Ruckler beim Start und danach.

## Fix (einmalig in Firebase Console → Realtime Database → Regeln)
Ersetze die Regeln mit (die Freigaben bleiben gleich, neu sind nur die `.indexOn`-Zeilen):

```json
{
  "rules": {
    ".read": true,
    ".write": true,
    "zoo_viol":   { ".indexOn": ["k", "t"] },
    "zoo_trades": { ".indexOn": ["createdAt"] }
  }
}
```
Dann "Veröffentlichen" klicken.
