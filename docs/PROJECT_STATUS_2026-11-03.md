# Finanz Dashboard - Projektstatus

Stand: 03.11.2026

## Projektziel

Aufbau eines persönlichen Finanz- und Belegmanagementsystems mit:

- Dashboard
- CSV-/Excel-Import
- OCR-Belegerkennung
- Händler- und Kategorienanalyse
- Supabase Backend
- Benutzeranmeldung
- Geplanter Mandantenfähigkeit

---

# Technischer Stack

## Frontend

- Next.js
- React
- TypeScript
- TailwindCSS

## Backend

- Supabase

### Verwendete Komponenten

- PostgreSQL
- Storage
- Authentication
- Row Level Security (teilweise vorbereitet)

---

# Datenmodell

## Produktive Tabellen

- accounts
- stores
- categories
- receipts
- transaction_items
- tags

## OCR-Import

- receipt_imports
- store_aliases
- unmatched_store_names

## Auth

- profiles

## Staging

- staging_import

---

# Dashboard

## Implementiert

### KPI Dashboard

- Gesamtausgaben
- Monatsübersicht
- Händler-Ranking
- Kategorienübersicht
- Letzte Transaktionen
- Abo-Übersicht
- Lebensmittelanalyse
- Monatsvergleich je Kategorie

### Korrigiert

- Kategorie-Tabelle zeigt Kategorie wieder korrekt an
- Dashboard-Werte nach Daten-Neuaufbau konsistent

---

# Importpipeline

## Excel Import

Quelle:

Einkäufe.xlsx

Workflow:

Excel
↓
staging_import
↓
Verarbeitung
↓
receipts
↓
transaction_items
↓
Dashboard

## Status

✅ Funktionsfähig

### Erkenntnisse

Importe wurden zunächst angehängt.

Dadurch entstanden inkonsistente Summen bei:

- Auto/Werkstatt
- Haushaltsgeräte

Lösung:

Tabellen geleert:

- staging_import
- receipts
- transaction_items

Anschließend:

- Vollimport durchgeführt
- Verarbeitung ausgeführt

Ergebnis:

✅ Datenbank konsistent

✅ Dashboard stimmt mit Excel überein

---

# OCR System

## Upload

Status:

✅ Fertig

Features:

- Kamera Upload
- Drag & Drop
- Bildvorschau
- Supabase Storage

Bucket:

receipts

---

## OCR

Technologie:

- Tesseract.js

Status:

✅ Funktionsfähig

Erkennt:

- Geschäft
- Summe
- OCR-Rohtext

---

## Receipt Parser

Datei:

lib/receiptParser.ts

Status:

✅ Implementiert

Erkennt:

- Geschäft
- Total
- Belegnummer
- Datum
- OCR Rohtext

Artikelerkennung:

⚠️ Teilweise implementiert

Muss weiter verbessert werden.

---

## Store Lookup

Datei:

lib/storeLookup.ts

Status:

✅ Implementiert

Normalisierung von:

- SPAR
- EUROSPAR
- BILLA
- HOFER
- LIDL
- dm
- REITER

Tabellen:

- stores
- store_aliases

---

# OCR Review Workflow

## Status

✅ Implementiert

Workflow:

Beleg
↓
OCR
↓
Importvorschlag
↓
receipt_imports
↓
Importliste
↓
Detailansicht
↓
Freigeben / Verwerfen

---

## Seiten

### Upload

```text
/upload
```

### OCR Importe

```text
/imports
```

### Import Detail

```text
/imports/detail?id=...
```

---

# Authentication

## Status

✅ Implementiert

### Registrieren

```text
/register
```

### Login

```text
/login
```

### Logout

✅ Implementiert

### AuthGuard

✅ Dashboard geschützt

Nicht angemeldete Benutzer werden auf Login umgeleitet.

---

# Navigation

Implementiert:

- Dashboard
- Kategorien
- Händler
- Lebensmittel
- Abos
- Upload
- OCR-Importe
- Login
- Logout

Anzeige abhängig vom Loginstatus.

---

# Backups

Erstellt:

- receipts_backup_20261103
- staging_import_backup_20261103

---

# Offene Punkte

## OCR

- Artikelerkennung verbessern
- Mengen erkennen
- Rabatt erkennen

## OCR Workflow

- Freigabe direkt in receipts übernehmen
- Automatische Erstellung von transaction_items

## Mandantenfähigkeit

Phase 1:

✅ Auth

Phase 2:

Geplant

- tenants
- tenant_users
- tenant_id
- RLS
- Datentrennung

## UX

- Benutzerprofil
- Dashboard nach Login aktualisieren
- Händlerverwaltung
- Kategorienverwaltung

---

# Aktueller Stand

Systemstatus:

✅ Stabil

✅ Dashboard konsistent

✅ Excel Import funktionsfähig

✅ OCR funktionsfähig

✅ Benutzeranmeldung funktionsfähig

✅ Datenbestand konsistent

Nächster Meilenstein:

Automatische Übernahme freigegebener OCR-Importe in:

- receipts
- transaction_items

anschließend Mandantenfähigkeit.
