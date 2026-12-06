# Einkaufsanalyse: Schnittstelle, Kategorien und Regeln

Stand: 13.11.2026. Diese Datei beschreibt die Google-Tabelle „Einkäufe“ so, dass ein anderes Programm (Skript, Agent, Dashboard) darauf aufsetzen kann: Zugriff, Spalten, Kategorien, gelernte Regeln und Stolperfallen.

## 1. Zugriff

| Eigenschaft | Wert |
|---|---|
| Dokument | Google Sheet „Einkäufe“ |
| Spreadsheet-ID | `1jclh3HvUDw0XidHuIZCeEtnasV0-3NkuEUOBs2Jb1dw` |
| URL | https://docs.google.com/spreadsheets/d/1jclh3HvUDw0XidHuIZCeEtnasV0-3NkuEUOBs2Jb1dw/edit |
| Blätter | `Positionen` (sheetId 0, Rohdaten), `Monatsübersicht` (sheetId 1, nur Formeln) |
| Eigentümer | Heinrich (privates Konto, nicht öffentlich geteilt) |
| API | Google Sheets API v4, Scope `https://www.googleapis.com/auth/spreadsheets` (Lesen reicht: `spreadsheets.readonly`) |
| Locale | Deutsch (Österreich): Dezimalkomma, Datum `TT.MM.JJJJ` in der Anzeige |

Hinweis: Ein anderes Programm braucht eine eigene Freigabe (Dienstkonto oder OAuth) für dieses Dokument. Zugangsdaten gehören nicht in diese Datei.

Beispiel (Python, `gspread`):

```python
import gspread
gc = gspread.service_account(filename="service_account.json")  # Dienstkonto muss das Sheet geteilt bekommen
ws = gc.open_by_key("1jclh3HvUDw0XidHuIZCeEtnasV0-3NkuEUOBs2Jb1dw").worksheet("Positionen")
rows = ws.get_all_values(value_render_option="UNFORMATTED_VALUE")
```

Mit `UNFORMATTED_VALUE` kommen Zahlen als Zahlen, Datumswerte als Seriennummern (Tage seit 30.12.1899).

## 2. Blatt „Positionen“ (Rohdaten, eine Zeile pro Artikel)

Zeile 1 = Kopf, Daten ab Zeile 2. Neue Zeilen werden unten angehängt (letzte belegte Zeile in Spalte A prüfen). Die Tabelle ist nach Kaufdatum aufsteigend sortiert, nach Sammelimporten wird neu sortiert.

| Spalte | Kopf | Inhalt |
|---|---|---|
| A | Bon-ID | eindeutige Kennung des Belegs (siehe Abschnitt 5) |
| B | Kaufdatum | Datum |
| C | Geschäft | Händler, meist mit Adresse |
| D | Artikel (Bontext) | Originaltext vom Bon, ggf. mit Gewichtszeile oder Rabatthinweis |
| E | Artikel | bereinigter Name |
| F | Kategorie | genau einer der Namen aus Abschnitt 4 (Groß-/Kleinschreibung beachten) |
| G | Menge | Zahl, bei Gewichtsware kg (z. B. 0,262) |
| H | Einheit | `Stk` oder `kg` |
| I | Listenpreis (€) | Preis vor Rabatt, Gesamtsumme der Zeile (nicht Einzelpreis) |
| J | Rabatt (€) | negativ oder 0 |
| K | Endpreis (€) | Formel `=I+J` |
| L | MwSt-Satz | 0,1 / 0,2 / 0,049 / 0,13 / 0, leer wenn unbekannt |
| M | Monat | Formel `=EOMONTH(B;-1)+1` (Monatserster) |
| N | Bargeldlos (Karte/Bluecode) | `x`, wenn am Beleg Mastercard (Debit oder Kredit), Bluecode oder PayPal steht; bar = leer |
| O | Bank | `X`, wenn die Zeile aus dem Kontoauszug-Import stammt |
| P | Karte Frau | `X`, wenn mit der Karte der Ehefrau bezahlt (anderes Konto); Formel in P2 (`ARRAYFORMULA`) mit fest eingetragenen Bon-IDs |

Beispielzeile:

```
2173-20261106-02-2563 | 06.11.2026 | Billa, Julius-Ficker-Str. 91, 1210 Wien | Zirbenrauchschinken (0,160 kg x 32,90 EUR/kg)
 | Zirbenrauchschinken | Fleisch/Wurst | 0,16 | kg | 5,26 | -2,24 | 3,02 | 10% | Nov. 2026 | x | |
```

## 3. Blatt „Monatsübersicht“ (nur lesen, wird aus Positionen berechnet)

- Zeile 1: Titel. Zeile 2: Köpfe. Zeilen 3 bis 14: zwölf Monate ab dem frühesten Kaufdatum (derzeit Apr. 2026 bis März 2027). Zeile 15: Summe.
- Spalte A: Monat (Formel). Spalte B: „Summe (€)“ = Summe aller Kategoriespalten (inklusive Rabattmarke, Pfand und Rückgaben).
- Spalten C bis AG: je eine Spalte pro Kategorie, in dieser Reihenfolge:
  Obst/Gemüse, Fleisch/Wurst, Fisch, Milch/Käse, Fertiggerichte/Snacks, Backwaren/Süßes, Tiefkühl, Kaffee/Tee, Getränke, Alkohol, Pfand, Café/Restaurant, Grundnahrungsmittel, Freizeit/Eintritt, Abos/Digital, Spielzeug/Hobby, Reise/Mobilität, Kleidung/Schuhe, Gesundheit/Apotheke, Haushalt/Ersatzteile, Sonstiges, Körperpflege/Friseur, Geschenke, Sport/Fitness, Spenden, Auto/Werkstatt, Wohnen/Energie, Versicherung, Kreditkarte (Abrechnung), Haushaltsgeräte, Rabattmarke.
- Spalte AH „Rabatte (€)“: Summe der Spalte J des Monats. Spalte AI „Ersparnis (%)“: `-Rabatte / (Summe - Rabatte)`.
- Formel je Kategoriezelle: `=SUMIFS(Positionen!$K:$K;Positionen!$M:$M;$A3;Positionen!$F:$F;<Spalte>$2)`.
- Neue Kategorie ergänzen: Spalte vor „Rabattmarke“ einfügen, Kopf = exakter Kategoriename, SUMIFS-Formeln für Zeilen 3 bis 14, `=SUM(...)` in Zeile 15. Die Summenformel in B passt sich beim Einfügen innerhalb des Bereichs an.

## 4. Kategorien und wofür sie gelernt wurden

**Lebensmittel**

| Kategorie | Gehört hierher |
|---|---|
| Obst/Gemüse | Obst, Gemüse, Salat, Kräuter, Ingwer, Kartoffeln, Sprossen, Sauerkraut |
| Fleisch/Wurst | Fleisch, Wurst, Schinken, Aufstriche (Wurst/Schinken), Pasteten, Sülze, Kabanossi, Leberkäse, Rehstangerl |
| Fisch | frischer Fisch, Garnelen (nicht Thunfischdosen) |
| Milch/Käse | Milch, Käse (auch Käsescheiben/Aufschnitt), Butter, Obers, Joghurt, Frischkäse, Cremefine |
| Fertiggerichte/Snacks | Tramezzini, Sushi/Nigiri, Salate fertig, Knödel, Tortelloni, Nüsse als Snack |
| Backwaren/Süßes | Brot, Weckerl, Gebäck, Mehlspeisen, Torten, Blätterteig und Frischteig, Süßigkeiten, Schokolade |
| Tiefkühl | TK-Gemüse, Iglo, Bofrost, TK-Quiche |
| Kaffee/Tee | Kaffee, Tee (früher nur „Kaffee“, umbenannt) |
| Getränke | Säfte, Soda, Limonaden (Spalte kam aus einer anderen Sitzung) |
| Alkohol | Bier, Wein, Sturm |
| Grundnahrungsmittel | Reis, Nudeln, Mehl, Konserven (Thunfisch), Tofu, Gewürze, Saucen, Trockenfrüchte, Eier; außerdem Sammelzeilen für Supermarkteinkäufe ohne Bon |
| Pfand | Pfand und Pfandrückgaben (Rückgaben negativ) |
| Café/Restaurant | Gastro, Café, Heuriger, Therme-Gastronomie, Trinkgeld bei Gastro |

**Alles andere**

| Kategorie | Gehört hierher |
|---|---|
| Freizeit/Eintritt | Eintritte, Therme, Minecraft Experience |
| Abos/Digital | Apple, VPN, Handy/Telefon, Zeitung, ORF-Beitrag, Software-Abos |
| Spielzeug/Hobby | Puzzle, Zeichenkurs |
| Reise/Mobilität | Fähren, Vignette, Parken, Camping, Hotel |
| Kleidung/Schuhe | Kleidung, Schuhe |
| Gesundheit/Apotheke | Apotheke, Arzt, Zahnarzt, Nahrungsergänzung |
| Haushalt/Ersatzteile | Baumarkt, Putzmittel, Küchenpapier, Toilettenpapier, Gartenzubehör, Vogelfutter, Pflanzen |
| Haushaltsgeräte | Backofen, Mikrowelle und deren Garantieverlängerung |
| Körperpflege/Friseur | Friseur, Taschentücher, Drogerie |
| Geschenke | LEGO, BlueBrixx, Smyths, Adventskalender (Tchibo) |
| Sport/Fitness | Fitnessstudio, Probetraining |
| Spenden | Spenden (z. B. RMHC an der Kassa) |
| Auto/Werkstatt | Leasing, Tanken, Service, Reifen |
| Wohnen/Energie | WEG-Betriebskosten, Strom, Gas |
| Versicherung | Prämien (HDI, Garanta, ERGO D.A.S.) |
| Kreditkarte (Abrechnung) | Spalte vorhanden, Zeilen bewusst nicht eingetragen (Abschnitt 6) |
| Sonstiges | alles ohne passende Kategorie, z. B. Kalender/Papier, Lotterie, PayPal ohne Händler |
| Rabattmarke | globale Rabatte ohne Artikelbezug: Markerlrabatt, Rabatt-GS Marke, Barilla-Bon, Müller Blüten |

Einzelzuordnungen, die Heinrich vorgegeben oder korrigiert hat:

- „Preisb. Past.“ = Pastete mit Preiselbeeren, Fleisch/Wurst. „Pfannengemüse“ = Tiefkühl.
- Kraftlackl = Brot. Quiche und Tarteteig (Frischteig) = Backwaren/Süßes. Garnelen = Fisch.
- „Willi Dungl Immun“ = Tee = Kaffee/Tee. 10 Eier vom Biohof = Grundnahrungsmittel.
- Spar-Einkäufe ohne Bon = Grundnahrungsmittel. Schlingermarkt: Fisch = Fisch, Gemüse = Obst/Gemüse, Wein = Alkohol.
- XXXLutz (Restaurant) = Café/Restaurant. Libro Kalender = Sonstiges.

## 5. Konventionen beim Eintragen

- **Bon-ID:** Eurospar `JJJJMMTT-Kassa-Bon` (z. B. `20261029-001-2311`), Billa `Filiale-JJJJMMTT-Kassa-Bon` (Re-Nr. vom Bon), Hofer `JJJJMMTT-Hofer-<Fiskalsequenz oder Trace>`, andere `JJJJMMTT-<Händler>-<Belegnr>`, PayPal `PayPal-<Transaktions-ID>`, Bankbuchung `Bank-<Buchungsnr>`, ohne Beleg `ohne-Beleg-JJJJMMTT-<n>`. Reine Zifferngruppen in Anführungszeichen mit führendem Apostroph schreiben, sonst wird die Bon-ID als Zahl gelesen.
- **Rabatte:** Listenpreis in I, Rabatt (negativ) in J, Endpreis ergibt sich. Als Rabatt gelten „Aktionsersparnis“, „App-Joker“, „EXTREM AKTION“, „NIMM MEHR“, „GRATIS AKTION“, Rabatt-Gutschein, Preiskorrektur. Ist der Bon-Preis schon reduziert, wird der Listenpreis aus der Aktionsersparnis rückgerechnet.
- **Gewichtsware:** Menge in kg, Preis in I. Bei Billa steht die Gewichtszeile auf dem Bon vor dem Artikelnamen.
- **Gleiche Artikel:** mehrfach gekaufte gleiche Artikel in einer Zeile mit Menge > 1 zusammenfassen.
- **Trinkgeld:** eigene Zeile in der Kategorie des Besuchs; Betrag = gezahlte Summe minus Rechnung.
- **Ohne Beleg:** eine Sammelzeile pro Händler und Kategorie, MwSt leer, Bontext „(ohne Beleg) …“.
- **Zahlungsart:** `x` in Spalte N bei Karte, Bluecode oder PayPal; bar bleibt leer.
- **Datenschutz:** keine Kundennummern, Adressen, Kartennummern oder Kontonummern speichern. Medikamente nur als „Rezeptmedikament“ oder „Apothekenprodukt (rezeptfrei)“, ohne Produktnamen.
- **Karten:** Heinrichs Karte endet auf 2053. Karte 4234 gehört der Ehefrau (anderes Konto), diese Bons stehen nicht im Kontoauszug.

## 6. Kontoauszug-Abgleich (Bank-Import)

- Quelle: Datei `Konto_Umsätze.xlsx`, ausgewertet ab 03.08.2026. Alle daraus erzeugten Zeilen haben `X` in Spalte O und `x` in Spalte N.
- Doppelte vermeiden: Kartenzahlungen, Bluecode- und PayPal-Buchungen, zu denen es schon einen Bon oder PayPal-Eintrag gibt (gleicher Betrag, gleiches Datum), nicht neu anlegen.
- Nicht erfasst: Bargeldabhebungen, Überweisungen auf eigene Konten, Sparplan-Zahlungen, Einnahmen. Kreditkartenabrechnungen (easybank, card complete) sind vorerst ignoriert und aus der Tabelle gelöscht, damit Käufe nicht doppelt zählen.
- Beim nächsten Import erkennt man noch ausstehende Bon-Zahlungen am Betrag (z. B. Müller 37,51 €, Hofer 14,13 €, Englischer Reiter 95,00 €, Billa 132,76 € Bluecode).
- PayPal: Die Abbuchung vom Bankkonto erscheint zusätzlich als eigene Buchung, nicht doppelt zählen.

## 7. Empfohlener Ablauf für ein aufsetzendes Programm

1. Beleg (Foto, PDF, Text) lesen und Summen prüfen: Positionen minus Rabatte gleich Bon-Summe, MwSt-Blöcke stimmen.
2. Tabelle mit Artikel, Kategorie, Preis zeigen und Unsicherheiten benennen (Abkürzungen, neue Kategorie nötig).
3. Nach Bestätigung unten in „Positionen“ anhängen, Formeln in K und M mit passender Zeilennummer setzen.
4. Danach `Monatsübersicht!B<Monatszeile>` lesen und gegen die erwartete Summe prüfen.
5. Bei neuer Kategorie zuerst die Spalte in „Monatsübersicht“ anlegen, dann die Zeilen eintragen.

## 8. Technische Stolperfallen

- Locale ist Deutsch: Formeln über die API mit Semikolon als Trenner schreiben (`=SUMIFS(A;B;C)`). Funktionsnamen bleiben englisch (`EOMONTH`, `SUMIFS`).
- Datum als ISO-Text `2026-11-06` schreiben, Google macht daraus ein Datum.
- Lesequote: etwa 60 Leseaufrufe pro Minute. Nicht Zelle für Zelle lesen, besser gezielt Bereiche (z. B. `A2:A700`).
- Das Blatt hat Ränder: Zeile 1 = Kopf, keine Leerzeilen zwischen den Daten.
- Spalte P enthält in P2 eine `ARRAYFORMULA`. Nicht in P3 oder tiefer schreiben, sonst gibt es einen Konflikt. Weitere Bon-IDs der Karte der Ehefrau in der Formel ergänzen.
- Die ersten Monate (April bis Mitte September 2026) enthalten nur PayPal- und Bank-Buchungen, keine Bons. Ersparnisquoten und Kategorieanteile sind dort nicht mit den Bon-Monaten vergleichbar.
- Monatsübersicht endet im März 2027. Danach zusätzliche Monatszeilen anfügen oder den Anfangsmonat verschieben.
