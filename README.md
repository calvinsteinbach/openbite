<img width="1280" height="640" alt="OpenBite Social Preview" src="https://github.com/user-attachments/assets/4dab6581-ae60-48be-9dce-6e120a3d0ee3" />

# OpenBite

**track calories. not subscriptions.** Kalorientracker ohne Werbung, ohne Abo, ohne Konto.
Von Calvin Steinbach.

**https://calvinsteinbach.github.io/openbite/**

## Installieren

OpenBite ist eine Web-App (PWA). Kein App Store, keine Anmeldung.

**iPhone:** Link in **Safari** öffnen, Teilen-Symbol → **„Zum Home-Bildschirm“**.

**Android:** Link in **Chrome** öffnen, Menü (drei Punkte) → **„Zum Startbildschirm hinzufügen“** oder **„App installieren“**.

Danach OpenBite vom Startbildschirm öffnen und die Einrichtung durchgehen.

**Datenschutz:** Alle Einträge bleiben **nur auf deinem Gerät** im Speicher der App. Es gibt keinen Server, kein Konto
und keine Werbung. Auch der Entwickler sieht nichts. Ins Internet geht nur die Produktsuche: Barcode-Nummern und
Suchbegriffe an [Open Food Facts](https://world.openfoodfacts.org), wenn du scannst oder „Online“ suchst.

**Sicherung:** Profil → App → **Daten sichern** (über „In Dateien sichern“). Wer OpenBite vom Home-Bildschirm löscht
oder das Handy wechselt, spielt die Sicherung im neuen OpenBite über **Sicherung importieren** wieder ein.

## Funktionen

- Tagebuch mit Mahlzeiten, Mengen in Gramm oder Portionen, Anzahl per Plus/Minus, Kopieren, Favoriten, eigene Lebensmittel und Gerichte
- Lebensmittel-Datenbank (Bundeslebensmittelschlüssel) eingebaut, Markenprodukte und Barcode-Scan über Open Food Facts
- Kalorienziel nach Mifflin-St Jeor mit Tempo (abnehmen, halten, zunehmen) und Makro-Verteilungen
- Wasser, Schritte, Sport (erkennt auch „Joggen“, „Gym“, „Rad“ …), Gewicht, Körpermaße, Intervallfasten
- Auswertung, Serie mit Meilensteinen, Erfolge, Tipps
- Fünf Akzentfarben, hell und dunkel, iOS-Look

## In English

OpenBite is a calorie tracker without ads, subscriptions or accounts. It runs as a web app (PWA) on iPhone, Android
and desktop: open the link above and add it to your home screen. All entries stay on your device. The only network
requests are barcode and product searches sent to Open Food Facts. The built-in food database is the German
Bundeslebensmittelschlüssel, so the app is in German for now. Free for personal and noncommercial use, see
[License](#lizenz).

## Aufbau des Repositorys

| Ordner | Inhalt |
|---|---|
| `public/` | Oberfläche der App (HTML, CSS, JS) |
| `pwa/` | `local.js` speichert alles im Browser des Geräts, dazu der Barcode-Leser ZXing |
| `bls/` | Lebensmittel-Datenbank (Bundeslebensmittelschlüssel) |
| `tools/build_pwa.py` | Baut die PWA nach `dist/pwa` |
| `.github/workflows/pwa.yml` | Baut die PWA bei jedem Push auf `main` und veröffentlicht sie auf dem Branch `gh-pages` |
## Quellen und Lizenzen

- Nährwerte der Grundnahrungsmittel: Max Rubner-Institut (2025), Bundeslebensmittelschlüssel (BLS) 4.0,
  DOI [10.25826/Data20251217-134202-0](https://doi.org/10.25826/Data20251217-134202-0), Lizenz CC BY 4.0. Für die App ausgewählt und umgerechnet.
- Produktdaten: Open Food Facts, Lizenz ODbL.
- Barcode-Lesen: ZXing (Apache-Lizenz 2.0).

Die App ersetzt keine ärztliche oder Ernährungsberatung.

## Lizenz

Copyright © 2026 Calvin Steinbach. Der Code ist öffentlich (source available) und steht unter der
[PolyForm Noncommercial License 1.0.0](LICENSE.md).

Warum keine klassische Open-Source-Lizenz? OpenBite soll für alle Privatleute kostenlos bleiben. Die Lizenz verhindert
nur, dass jemand den Code nimmt und daraus wieder eine App mit Abo oder Werbung macht.

- **Erlaubt:** private Nutzung, Lernen, Hobbyprojekte und Nutzung durch gemeinnützige Organisationen, Schulen und Behörden,
  auch mit eigenen Änderungen.
- **Nicht erlaubt:** kommerzielle Nutzung, zum Beispiel die App oder Teile davon verkaufen, in ein kostenpflichtiges
  Produkt einbauen oder mit Werbung oder Abo anbieten.
- **Kommerzielle Lizenz:** auf Anfrage bei Calvin Steinbach.

Pull Requests sind willkommen. Dafür musst du dem [Contributor License Agreement](CLA.md) zustimmen, siehe
[CONTRIBUTING.md](CONTRIBUTING.md).

Die Lizenz gilt für den Code von OpenBite. Für die eingebundenen Daten und Bibliotheken gelten deren eigene Lizenzen
(siehe „Quellen und Lizenzen“).
