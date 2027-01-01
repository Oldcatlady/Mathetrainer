# MatheTrainer – lesbare Version

## Starten
Öffne index.html im Browser. Keine Installation erforderlich. Für GitHub Pages alle Dateien einschließlich des Ordners fragen hochladen. Settings → Pages → Deploy from a branch → main → / (root) → Save.

## Dateien
- index.html: Seitenstruktur und Reihenfolge der Skripte
- style.css: Gestaltung
- app.js: Quizlogik in acht kommentierten Abschnitten
- fragen/index.js: Themenliste und gemeinsames Array
- fragen/pool.js: Adapter für die bestehende Quizlogik
- fragen/*.js: einzelne, vollständig ausgeschriebene Fragen, nach Thema und Lernziel sortiert

## Fragen bearbeiten
Jede Frage hat eine eindeutige ID, eine Themennummer (0 bis 5), ein Lernziel, einen Fragetext, Antwortmöglichkeiten, richtige Antwortpositionen und eine Erklärung. Die Positionen beginnen bei 0. Bei mehreren richtigen Antworten werden mehrere Positionen eingetragen. Neue IDs müssen eindeutig sein (z. B. q277). Bestehende IDs nicht ändern, damit der Lernstand zugeordnet bleibt. Die Antwortreihenfolge wird im Quiz gemischt.

## Anzahl der Fragen
- Grundlagen: 42
- Quadratische Gleichungen: 72
- Wurzelgleichungen: 69
- Bruchgleichungen: 27
- Ungleichungen: 26
- Lineare Funktionen: 41

Gesamt: 277.

## Lernstand
Die Daten bleiben im Browser und sind nicht geräteübergreifend synchronisiert. Die bisherige Speicherstruktur und alle Fragen-IDs bleiben unverändert. Bei gleicher Website und gleichem Browser kann der bisherige Lernstand weiter genutzt werden.
