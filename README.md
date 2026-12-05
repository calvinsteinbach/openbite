# OpenBite

**track calories. not subscriptions.** Kalorientracker ohne Werbung, ohne Abo, ohne Konto.
Von Calvin Steinbach.

## Für iPhone (und jeden Browser)

👉 **https://calvinsteinbach.github.io/openbite/**

1. Link in **Safari** öffnen.
2. Teilen-Symbol → **„Zum Home-Bildschirm“**.
3. OpenBite vom Home-Bildschirm starten und die Einrichtung durchgehen.

**Datenschutz:** Alle Einträge bleiben **nur auf deinem Gerät** (im Speicher der App). Es gibt keinen Server, kein Konto und keine Werbung –
auch der Entwickler sieht nichts. Ins Internet geht nur die Produktsuche: Barcode-Nummern und Suchbegriffe an
[Open Food Facts](https://world.openfoodfacts.org), wenn du scannst oder „Online“ suchst.

**Sicherung:** Profil → App → **Daten sichern** (über „In Dateien sichern“). Wer OpenBite vom Home-Bildschirm löscht oder das Handy wechselt,
spielt die Sicherung im neuen OpenBite über **Sicherung importieren** wieder ein.

## Funktionen

- Tagebuch mit Mahlzeiten, Mengen in Gramm oder Portionen, Anzahl per Plus/Minus, Kopieren, Favoriten, eigene Lebensmittel und Gerichte
- Lebensmittel-Datenbank (Bundeslebensmittelschlüssel) eingebaut, Markenprodukte und Barcode-Scan über Open Food Facts
- Kalorienziel nach Mifflin-St Jeor mit Tempo (abnehmen, halten, zunehmen) und Makro-Verteilungen
- Wasser, Schritte, Sport (erkennt auch „Joggen“, „Gym“, „Rad“ …), Gewicht, Körpermaße, Intervallfasten
- Auswertung, Serie mit Meilensteinen, Erfolge, Tipps
- Fünf Akzentfarben, hell und dunkel, iOS-Look

## Aufbau des Repositorys

| Ordner | Inhalt |
|---|---|
| `public/` | Die App (HTML, CSS, JS) – gemeinsame Oberfläche für alle Varianten |
| `android/` | Android-App (WebView); `android/web/local.js` ersetzt den Server durch lokalen Speicher |
| `tools/build_pwa.py` | Baut die iPhone-/Browser-Variante ohne Server → Branch `gh-pages` |
| `tools/build_apk.sh` | Baut die signierte Android-APK |
| `server.js` | Optionale Server-Variante (Node.js + SQLite, ein Passwort) für den eigenen VPS |
| `mcp/` (Branch `mcp`) | MCP-Server, damit KI-Assistenten das Tagebuch der Server-Variante lesen und füllen können |

## Quellen und Lizenzen

- Nährwerte der Grundnahrungsmittel: Max Rubner-Institut (2025), Bundeslebensmittelschlüssel (BLS) 4.0,
  DOI [10.25826/Data20251217-134202-0](https://doi.org/10.25826/Data20251217-134202-0), Lizenz CC BY 4.0. Für die App ausgewählt und umgerechnet.
- Produktdaten: Open Food Facts, Lizenz ODbL.
- Barcode-Lesen: ZXing (Apache-Lizenz 2.0).

Die App ersetzt keine ärztliche oder Ernährungsberatung.

## Lizenz

Copyright © 2026 Calvin Steinbach. OpenBite ist quelloffen (source available) und steht unter der
[PolyForm Noncommercial License 1.0.0](LICENSE.md).

- **Erlaubt:** private Nutzung, Lernen, Hobbyprojekte und Nutzung durch gemeinnützige Organisationen, Schulen und Behörden,
  jeweils auch mit eigenen Änderungen.
- **Nicht erlaubt:** jede kommerzielle Nutzung, zum Beispiel die App oder Teile davon verkaufen, in ein kostenpflichtiges
  Produkt einbauen oder mit Werbung oder Abo anbieten.
- **Kommerzielle Lizenz:** auf Anfrage bei Calvin Steinbach.

Beiträge per Pull Request sind willkommen und setzen die Zustimmung zum [Contributor License Agreement](CLA.md)
voraus, siehe [CONTRIBUTING.md](CONTRIBUTING.md).

Die Lizenz gilt für den Code von OpenBite. Für die eingebundenen Daten und Bibliotheken gelten deren eigene Lizenzen
(siehe „Quellen und Lizenzen“).
