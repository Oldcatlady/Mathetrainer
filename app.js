// ============================================================
// 1. Lernstand laden und speichern
// ============================================================
const app = document.getElementById('app');
const speicherSchluessel = 'mathetrainer-v1';
let lernstand = { stats: {}, round: null, completed: 0 };
let speichernMoeglich = true;

try {
    const gespeichert = localStorage.getItem(speicherSchluessel);
    if (gespeichert) lernstand = JSON.parse(gespeichert);
} catch (fehler) {
    speichernMoeglich = false;
}

function speichern() {
    try {
        localStorage.setItem(speicherSchluessel, JSON.stringify(lernstand));
    } catch (fehler) {
        speichernMoeglich = false;
    }
}

// ============================================================
// 2. Hilfsfunktionen für die Benutzeroberfläche
// ============================================================
function element(tag, text, klasse) {
    const knoten = document.createElement(tag);
    if (text !== undefined) knoten.textContent = text;
    if (klasse) knoten.className = klasse;
    return knoten;
}

function schaltflaeche(eltern, text, aktion, klasse) {
    const knopf = element('button', text, klasse);
    knopf.onclick = aktion;
    eltern.append(knopf);
    return knopf;
}

function neueAnsicht() {
    app.replaceChildren();
    const abschnitt = element('section');
    app.append(abschnitt);
    return abschnitt;
}

function auswahl(abschnitt, titel, werte) {
    const label = element('label', titel);
    const feld = element('select');
    for (const wert of werte) feld.append(element('option', wert));
    label.append(feld);
    abschnitt.append(label);
    return feld;
}

// Fisher-Yates: mischt eine Kopie des Arrays zufällig.
function mischen(liste) {
    const kopie = [...liste];
    for (let i = kopie.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [kopie[i], kopie[j]] = [kopie[j], kopie[i]];
    }
    return kopie;
}

// ============================================================
// 3. Startseite und Lernstatistik
// ============================================================
function uebersicht() {
    const ansicht = neueAnsicht();
    ansicht.append(element('h2', 'Was möchtest du üben?'));
    const thema = auswahl(ansicht, 'Thema', ['Alle Themen', ...topics]);
    const lernziel = auswahl(ansicht, 'Lernziel', [
        'Alles', 'Fachbegriffe', 'Operatoren', 'Formeln', 'Regeln', 'Rechenschritte'
    ]);
    const modus = auswahl(ansicht, 'Training', ['Gemischt', 'Fehler wiederholen']);
    ansicht.append(element('p', 'Eine Runde hat bis zu zehn kurze Fragen.', 'muted'));
    schaltflaeche(ansicht, 'Training starten', () => rundeStarten(thema.value, lernziel.value, modus.value), 'primary');
    if (lernstand.round) schaltflaeche(ansicht, 'Angefangene Runde fortsetzen', frageAnzeigen);

    const statistik = element('section');
    app.append(statistik);
    statistik.append(element('h2', 'Dein Lernstand'));
    const alle = Object.values(lernstand.stats);
    const anzahl = alle.reduce((summe, eintrag) => summe + eintrag.n, 0);
    const richtig = alle.reduce((summe, eintrag) => summe + eintrag.r, 0);
    statistik.append(element('p', `${anzahl} Antworten · ${anzahl ? Math.round(richtig / anzahl * 100) : 0}% richtig · ${lernstand.completed} Runden`));
    for (let i = 0; i < topics.length; i++) {
        const eintraege = bank.filter(frage => frage.t === i && lernstand.stats[frage.id])
            .map(frage => lernstand.stats[frage.id]);
        const gesamt = eintraege.reduce((summe, eintrag) => summe + eintrag.n, 0);
        const korrekt = eintraege.reduce((summe, eintrag) => summe + eintrag.r, 0);
        statistik.append(element('p', `${topics[i]}: ${gesamt ? Math.round(korrekt / gesamt * 100) + '% richtig (' + gesamt + ' Antworten)' : 'Noch nicht geübt'}`));
    }
    statistik.append(element('p', `${bank.length} Fragen im Pool. ${speichernMoeglich ? 'Lernstand wird lokal gespeichert.' : 'Speichern ist in diesem Browser nicht verfügbar.'}`, 'muted'));
    schaltflaeche(statistik, 'Lernstand zurücksetzen', () => {
        if (confirm('Wirklich alle Lernstände löschen?')) {
            lernstand = { stats: {}, round: null, completed: 0 };
            speichern();
            uebersicht();
        }
    });
}

// ============================================================
// 4. Fragen auswählen und eine Runde vorbereiten
// ============================================================
function rundeStarten(thema, lernziel, modus) {
    if (lernstand.round && !confirm('Angefangene Runde durch eine neue ersetzen?')) return;
    const pool = bank.filter(frage =>
        (thema === 'Alle Themen' || topics[frage.t] === thema) &&
        (lernziel === 'Alles' || frage.k === lernziel) &&
        (modus !== 'Fehler wiederholen' || lernstand.stats[frage.id]?.last === false)
    );
    if (!pool.length) {
        alert('Für diese Auswahl gibt es keine Fragen. Wähle ein anderes Thema oder Lernziel.');
        return;
    }
    const gewaehlt = [];
    // Weniger häufig bearbeitete Fragen werden bevorzugt.
    function hinzufuegen(liste, anzahl) {
        const sortiert = mischen(liste.filter(frage => !gewaehlt.includes(frage)))
            .sort((a, b) => (lernstand.stats[a.id]?.n || 0) - (lernstand.stats[b.id]?.n || 0));
        gewaehlt.push(...sortiert.slice(0, anzahl));
    }
    if (thema === 'Alle Themen' && lernziel === 'Alles' && modus === 'Gemischt') {
        // Reihenfolge entspricht der Themenliste in fragen/index.js.
        const gewichtung = [0, 3, 3, 1, 1, 2];
        if (lernstand.completed % 3 === 0) {
            gewichtung[0] = 1;
            gewichtung[5] = 1;
        }
        gewichtung.forEach((anzahl, i) => hinzufuegen(pool.filter(frage => frage.t === i), anzahl));
    }
    hinzufuegen(pool, Math.max(0, 10 - gewaehlt.length));
    // IDs und Antwortreihenfolge speichern, damit die Runde fortsetzbar bleibt.
    lernstand.round = {
        items: mischen(gewaehlt).map(frage => ({
            id: frage.id,
            order: mischen(frage.a.map((_, i) => i)),
            selected: [],
            graded: false
        })),
        i: 0
    };
    speichern();
    frageAnzeigen();
}

// ============================================================
// 5. Frage anzeigen und Antwort auswählen
// ============================================================
function frageAnzeigen() {
    const runde = lernstand.round;
    if (!runde) return uebersicht();
    const eintrag = runde.items[runde.i];
    const frage = bank.find(f => f.id === eintrag.id);
    const ansicht = neueAnsicht();
    ansicht.append(element('p', `${topics[frage.t]} · ${frage.k} · Frage ${runde.i + 1} von ${runde.items.length}`, 'muted'));
    const fortschritt = element('progress');
    fortschritt.max = runde.items.length;
    fortschritt.value = runde.i + Number(eintrag.graded);
    ansicht.append(fortschritt, element('h2', frage.q, 'eq'),
        element('p', frage.c.length > 1 ? 'Mehrere Antworten sind richtig.' : 'Wähle eine Antwort.', 'muted'));

    for (const i of eintrag.order) {
        const knopf = schaltflaeche(ansicht, frage.a[i], () => {
            if (eintrag.graded) return;
            if (frage.c.length === 1) {
                eintrag.selected = [i];
            } else {
                eintrag.selected = eintrag.selected.includes(i)
                    ? eintrag.selected.filter(x => x !== i)
                    : [...eintrag.selected, i];
            }
            speichern();
            frageAnzeigen();
        }, 'answer');
        knopf.setAttribute('aria-pressed', String(eintrag.selected.includes(i)));
        if (eintrag.graded) {
            if (frage.c.includes(i)) knopf.classList.add('good');
            else if (eintrag.selected.includes(i)) knopf.classList.add('bad');
            knopf.disabled = true;
        } else if (eintrag.selected.includes(i)) {
            knopf.classList.add('selected');
        }
    }
    if (!eintrag.graded) {
        const knopf = schaltflaeche(ansicht, 'Antwort prüfen', () => antwortPruefen(eintrag, frage), 'primary');
        knopf.disabled = !eintrag.selected.length;
    } else {
        const feedback = element('div');
        feedback.id = 'feedback';
        feedback.setAttribute('role', 'status');
        feedback.append(element('strong', eintrag.correct ? 'Richtig.' : 'Noch nicht richtig.'), element('p', frage.e));
        ansicht.append(feedback);
        schaltflaeche(ansicht, runde.i + 1 === runde.items.length ? 'Auswertung' : 'Weiter', () => naechsteFrage(runde), 'primary');
    }
}

// ============================================================
// 6. Antwort auswerten und Lernstand aktualisieren
// ============================================================
function antwortPruefen(eintrag, frage) {
    eintrag.graded = true;
    eintrag.correct = eintrag.selected.length === frage.c.length && frage.c.every(i => eintrag.selected.includes(i));
    const statistik = lernstand.stats[frage.id] || { n: 0, r: 0 };
    statistik.n++;
    statistik.r += Number(eintrag.correct);
    statistik.last = eintrag.correct;
    lernstand.stats[frage.id] = statistik;
    speichern();
    frageAnzeigen();
}

// ============================================================
// 7. Nächste Frage oder Rundenauswertung
// ============================================================
function naechsteFrage(runde) {
    if (runde.i + 1 < runde.items.length) {
        runde.i++;
        speichern();
        frageAnzeigen();
        return;
    }
    const punkte = runde.items.filter(eintrag => eintrag.correct).length;
    lernstand.completed++;
    lernstand.round = null;
    speichern();
    const ansicht = neueAnsicht();
    ansicht.append(element('h2', 'Runde beendet'),
        element('p', `${punkte} von ${runde.items.length} richtig.`),
        element('p', 'Falsche Antworten kannst du im Fehlertraining wiederholen.'));
    schaltflaeche(ansicht, 'Noch eine Runde', uebersicht, 'primary');
    schaltflaeche(ansicht, 'Fehler üben', () => rundeStarten('Alle Themen', 'Alles', 'Fehler wiederholen'));
}

// ============================================================
// 8. Anwendung starten
// ============================================================
document.getElementById('home').onclick = uebersicht;
uebersicht();
