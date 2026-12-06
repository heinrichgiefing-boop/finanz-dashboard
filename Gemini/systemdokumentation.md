# Dokumentation: Automatisierte Einkaufsanalyse & Belegerfassung

Diese Dokumentation beschreibt die Architektur, Einrichtung, Funktionsweise und Wartung des Systems zur Erfassung und Kategorisierung österreichischer Einkaufsbelege sowie manueller Barausgaben.

---

## 1. Systemarchitektur

Das System besteht aus drei entkoppelten Komponenten, die ohne klassischen eigenen Backend-Server auskommen:

1. **Frontend (Static Web App):**
   * `index.html`: Beleg-Scanner für Fotos und PDFs (mit automatischer clientseitiger Bildkomprimierung, Vorschau-Tabelle und Summenprüfung).
   * `ohne-beleg.html`: Manuelles Eingabeformular für Ausgaben ohne Kassenbon (z. B. Trinkgeld, Parkschein, Bäcker).
   * Beide Seiten teilen sich eine gemeinsame Tab-Navigationsleiste und speichern den App-Zugangscode lokal im Browser (`localStorage`).
2. **Backend (Supabase Edge Function `hyper-function`):**
   * Zentraler API-Endpunkt: `https://jfdchbnjwyzdecsabqif.supabase.co/functions/v1/hyper-function`
   * Übernimmt die Authentifizierung (`APP_UPLOAD_SECRET`), die Kommunikation mit der Google Gemini API (`mode: "analyze"`) sowie das Händler-Matching und die Datenbank-Verbuchung (`mode: "approve"`).
3. **Datenbank (Supabase PostgreSQL) & KI (Google Gemini API):**
   * KI-Modell: `gemini-3.8-flash` (über Google AI Studio mit verknüpftem Billing-Konto für stabile Tier-1-Verfügbarkeit).
   * Datenbanktabellen: `receipts`, `transaction_items`, `receipt_imports`, `stores`, `store_aliases`, `unmatched_store_names`, `categories` sowie die View/Tabelle `monthly_totals`.

---

## 2. Datenfluss & Verarbeitungsschritte

### Ablauf A: Mit Beleg (`index.html`)
1. **Vorverarbeitung im Browser:** Fotos werden per HTML5-Canvas auf maximal `1200 px` Kantenlänge skaliert und als JPEG (`80 %` Qualität) in Base64 konvertiert; PDFs werden direkt als Base64 übertragen.
2. **KI-Analyse (`mode: "analyze"`):**
   * `hyper-function` prüft den `appSecret` und sendet das Dokument zusammen mit dem österreichspezifischen Regelwerk (`SYSTEM_PROMPT`) an `gemini-3.8-flash` (`responseMimeType: "application/json"`, `temperature: 0.1`).
   * Das System prüft auf bestehende Dubletten anhand der `external_receipt_id` und legt einen vorläufigen Datensatz (`status: "pending"`) in `receipt_imports` an.
3. **Prüfung & Freigabe (`mode: "approve"`):**
   * Der Nutzer prüft Hinweise (z. B. abgeschnittene Bons, unsichere Kategorien), korrigiert bei Bedarf Werte in der Vorschautabelle und klickt auf **„Prüfen & in Datenbank speichern“**.
   * `hyper-function` löst den Händler über `store_aliases` bzw. `stores` auf (oder legt ihn neu an), ordnet die Kategorien zu, speichert den Bon in `receipts` und alle Positionen in `transaction_items`. Abschließend wird `receipt_imports` auf `approved` gesetzt und die aktuelle Monatssumme zurückgegeben.

### Ablauf B: Ohne Beleg (`ohne-beleg.html`)
1. Der Nutzer trägt Datum, Geschäft/Ort, Zahlungsart und eine oder mehrere Positionen ein.
2. Das Frontend generiert automatisch eine eindeutige Beleg-ID im Format `JJJJMMTT-MANUELL-XXXX`.
3. Beim Speichern wird direkt `mode: "approve"` der `hyper-function` aufgerufen (ohne Gemini-API-Aufruf).

---

## 3. Extraktions- & Kategorisierungsregeln

### Kategorien (30 feste Werte)
* **Lebensmittel & Gastro:** `Obst/Gemüse`, `Fleisch/Wurst`, `Fisch`, `Milch/Käse`, `Fertiggerichte/Snacks`, `Backwaren/Süßes`, `Tiefkühl`, `Kaffee/Tee`, `Getränke`, `Alkohol`, `Grundnahrungsmittel`, `Pfand`, `Café/Restaurant`
* **Alltag & Sonstiges:** `Freizeit/Eintritt`, `Abos/Digital`, `Spielzeug/Hobby`, `Reise/Mobilität`, `Kleidung/Schuhe`, `Gesundheit/Apotheke`, `Haushalt/Ersatzteile`, `Haushaltsgeräte`, `Körperpflege/Friseur`, `Geschenke`, `Sport/Fitness`, `Spenden`, `Auto/Werkstatt`, `Wohnen/Energie`, `Versicherung`, `Sonstiges`, `Rabattmarke`

### Konventionen & Datenschutz
* **Bon-ID (`external_receipt_id`):**
  * Eurospar: `JJJJMMTT-Kassa-Bon`
  * Billa: `Filiale-JJJJMMTT-Kassa-Bon`
  * Hofer: `JJJJMMTT-Hofer-<Fiskalsequenz/Trace>`
  * Manuell: `JJJJMMTT-MANUELL-XXXX`
* **Rabattlogik:** `list_price` enthält den regulären Zeilengesamtpreis vor Rabatt, `discount_amount` den Rabatt als negative Zahl (z. B. `-2.24`), sodass stets gilt: `final_price = list_price + discount_amount`.
* **Kartenerkennung:** Endziffer `2053` → Heinrich (`is_wife_card: false`); Endziffer `4234` → Ehefrau (`is_wife_card: true`, Notiz `"Karte Ehefrau (4234)"`).
* **Datenschutz (strikt):** Es werden keine Kundennummern, privaten Adressen, vollständigen Karten- oder Kontonummern gespeichert. Medikamente werden ausschließlich neutral als `"Rezeptmedikament"` oder `"Apothekenprodukt (rezeptfrei)"` erfasst.

---

## 4. Konfiguration & Secrets (Supabase)

In Supabase unter **Edge Functions → Secrets** müssen folgende Umgebungsvariablen hinterlegt sein:

| Secret-Name | Beschreibung |
| :--- | :--- |
| `SUPABASE_URL` | Projekt-URL (`https://jfdchbnjwyzdecsabqif.supabase.co`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Service-Role-Key für den Datenbankzugriff aus der Edge Function |
| `GEMINI_API_KEY` | API-Schlüssel aus Google AI Studio (mit verknüpftem Cloud-Billing-Projekt) |
| `APP_UPLOAD_SECRET` | Persönlicher App-Zugangscode zur Absicherung der Schnittstelle |

> **Wichtig:** Nach jeder Änderung eines Secrets in Supabase muss die Edge Function `hyper-function` einmal neu auf **Deploy** geklickt werden, damit die geänderten Werte übernommen werden.

---

## 5. Betrieb & Deployment des Frontends

* **Hosting (Empfohlen für Smartphone & PC):** Den Ordner mit `index.html` und `ohne-beleg.html` über [Netlify Drop](https://app.netlify.com/drop) bereitstellen, damit beide Seiten per `https://` ohne lokale `file://`-CORS-Einschränkungen auf dem Smartphone (z. B. als Startbildschirm-Verknüpfung) genutzt werden können.
* **Lokaler Test am PC:** Im Projektordner `python -m http.server 8000` ausführen und im Browser `http://localhost:8000` öffnen.

---

## 6. Fehlerbehebung (Troubleshooting)

* **`401 Unauthorized` („Nicht autorisiert“):** Der eingegebene App-Code stimmt nicht mit `APP_UPLOAD_SECRET` überein. Prüfe das Secret in Supabase und deploye `hyper-function` ggf. neu.
* **`CORS-Anfrage schlug fehl` / `BOOT_ERROR`:** Entsteht entweder durch direkten Aufruf als lokale `file:///`-Datei oder durch einen Syntaxfehler in `hyper-function`. Seite über `http://`/`https://` öffnen bzw. Edge-Function-Logs in Supabase prüfen.
* **`503 UNAVAILABLE` (Gemini API):** Kurzzeitige Lastspitze oder fehlendes Billing-Konto in Google AI Studio. In Google AI Studio unter *Nutzung und Abrechnung → Abrechnung* sicherstellen, dass ein aktives Rechnungskonto mit dem Projekt verknüpft ist.
* **Doppelte Bon-ID (`23505`):** Der Beleg wurde bereits verbucht. Bei Bedarf die `Bon-ID` in der Vorschau vor dem Speichern anpassen.