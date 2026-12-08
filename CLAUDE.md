# Samstagsrunde

Interaktive Abende für das Jugendzentrum: Leinwand (Beamer-Laptop, `leinwand/`) führt durch den Abend, das Publikum macht per QR-Code am Handy mit (`index.html`), ohne Anmeldung. Moderationsheft zum Ausdrucken unter `heft/`.

## Inhalte (Vorgabe von Talib, 08.12.2026)

- Alle Inhalte nach Ahl as-Sunna wal-Dschamaa, Aqida maturidisch (hanafitische Tradition), oder Inhalte, die dort anerkannt sind.
- Keine salafitischen Inhalte, keine Inhalte von Hizb ut-Tahrir oder anderen Gruppierungen; keine Autoren oder Prediger aus diesen Richtungen als Quelle.
- Bei Streitfragen keine eigene Position erfinden, sondern im Heft als „bitte prüfen“ markieren.
- Philosophen wie Ibn Sina oder al-Farabi nur als Wissenschaftler (Medizin, Mathematik usw.) zeigen; im Heft darauf hinweisen, dass Gelehrte der Ahl as-Sunna (z. B. Imam al-Ghazali) ihre philosophischen Lehren kritisiert haben.
- Koranstellen mit Sure und Vers, Hadithe mit Sammlung und Nummer; alles, was nicht ganz sicher ist, bekommt `pruefen:`.
- Schwere Themen (z. B. Suizid) nie als Spiel, sondern als ruhiges Gespräch (`art:"gespraech"`) mit Hilfsnummern.
- Keine Emojis, keine Musik (nur kurze Klänge, standardmäßig aus).

## Technik

- Neuer Abend: `abende/<name>.js` nach Vorlage `abende/wissen.js`, Namen in `abende/liste.js` eintragen. Bausteine stehen oben in `wissen.js`.
- Datenbank: Supabase, Tabellen und Funktionen `runde_*`, SQL in `supabase/samstagsrunde.sql`. Adresse und Schlüssel nur in `gemeinsam.js` (`HQ_DB`).
- Räume löschen sich nach einem Tag. Gespeichert werden nur Spitznamen, Antworten und anonyme Fragen.
