# Teller

Selbst gehosteter Kalorien-Tracker: Tagebuch mit Mahlzeiten, Makros, Wasser, Aktivitäten, Intervallfasten, Gewichtsverlauf.
Barcode-Scan live mit der Handykamera, Produktdaten von Open Food Facts. Keine Werbung, kein Abo, Daten bleiben auf deinem VPS.

## Aufbau

- `server.js`: Node.js ohne Framework. Speichert in SQLite (`data/teller.db`), Login per Passwort, holt Produktdaten von Open Food Facts und cached sie.
- `public/`: die App (HTML, CSS, JS). Läuft im Browser und lässt sich auf dem iPhone zum Home-Bildschirm hinzufügen.
- Einzige Abhängigkeit: `@zxing/library` zum Lesen der Barcodes auf iPhones (Safari hat keinen eingebauten Barcode-Leser). Chrome auf Android nutzt den eingebauten.

## Installation auf dem VPS

1. Ordner auf den VPS kopieren, z. B. nach `/opt/teller`:
   ```bash
   scp -r teller-app user@dein-vps:/opt/teller
   ```
2. `.env` anlegen:
   ```bash
   cd /opt/teller
   cp .env.example .env
   openssl rand -hex 32   # Ausgabe als SESSION_SECRET in .env eintragen
   nano .env              # APP_PASSWORD und OFF_CONTACT setzen
   chmod 600 .env
   ```
3. Datenordner anlegen und starten:
   ```bash
   mkdir -p data && sudo chown 1000:1000 data
   docker compose up -d --build
   docker compose logs -f   # sollte "Teller läuft auf Port 3000" zeigen
   ```
4. DNS: einen A-Record (z. B. `teller.deinedomain.de`) auf die IP des VPS zeigen lassen.

## Caddy

**Caddy läuft direkt auf dem Host** (Caddyfile meist unter `/etc/caddy/Caddyfile`):
```
teller.deinedomain.de {
    reverse_proxy 127.0.0.1:3000
}
```
Dann `sudo systemctl reload caddy`.

**Caddy läuft selbst als Docker-Container:** In `docker-compose.yml` den Block `ports` löschen und den Teller-Container ins Netzwerk von Caddy hängen:
```yaml
services:
  teller:
    # ... wie gehabt, aber ohne ports:
    networks: [caddy]
networks:
  caddy:
    external: true   # Name des Netzwerks, in dem dein Caddy-Container hängt
```
Im Caddyfile dann `reverse_proxy teller:3000`.

Caddy holt das HTTPS-Zertifikat automatisch. HTTPS ist Pflicht: Ohne HTTPS gibt der Browser die Kamera nicht frei und das Login-Cookie wird nicht gesetzt.

## Am Handy

- Seite in Safari öffnen, anmelden, dann Teilen > „Zum Home-Bildschirm“. Danach startet Teller wie eine App.
- Beim ersten Scan fragt Safari nach der Kamera. Erlauben.

## Open Food Facts

- Produkt per Barcode: `GET https://world.openfoodfacts.org/api/v2/product/<EAN>.json`
- Textsuche: Search-a-licious (`https://search.openfoodfacts.org/search`), gefiltert auf in Deutschland verkaufte Produkte.
- Limits laut Open Food Facts: 15 Produktabfragen und 10 Suchen pro Minute pro IP. Der Server bleibt mit 12 bzw. 8 darunter und speichert Produkte 30 Tage, Suchen 1 Tag.
- Open Food Facts verlangt einen eigenen User-Agent mit Kontaktadresse. Den baut der Server aus `OFF_CONTACT`.
- Fehlt ein Produkt oder hat es keine Nährwerte, legst du es einmal unter „Eigenes“ an. Der Barcode wird mitgespeichert.
- Daten: ODbL. Sie werden von Nutzern gepflegt und können Fehler enthalten.

## Sicherheit

- Login mit Passwort aus `.env`, signiertes Cookie (HttpOnly, Secure, SameSite=Strict), 60 Tage gültig.
- Nach 5 falschen Passwörtern ist eine IP 15 Minuten gesperrt.
- Container läuft als Nutzer `node`, read-only, ohne Linux-Capabilities, Port nur auf 127.0.0.1.
- Strikte Content-Security-Policy: Die Seite lädt nur Dateien vom eigenen Server.

## Backup

Alles steckt in `data/teller.db`. Zusätzlich gibt es im Profil „Export als JSON“.
```bash
sqlite3 /opt/teller/data/teller.db ".backup '/root/teller-$(date +%F).db'"
```

## Update

Neue Dateien drüberkopieren, dann `docker compose up -d --build`.

## Nährwertquellen

- Grundnahrungsmittel und die Lebensmittelsuche: Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0 – Deutsche Nährstoffdatenbank. Karlsruhe. DOI: 10.25826/Data20251217-134202-0. Lizenz CC BY 4.0. Für die App wurden Spalten ausgewählt und Einheiten umgerechnet (`bls/bls.json`).
- Markenprodukte: Open Food Facts, Lizenz ODbL.
