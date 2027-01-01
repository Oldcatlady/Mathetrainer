// Adapter: überführt die lesbaren Fragen in das interne Quizformat.
// Die ursprünglichen IDs und Antwortpositionen bleiben erhalten.
const topics = themen;
const bank = fragen.map(frage => ({
    id: frage.id,
    t: frage.thema,
    k: frage.lernziel,
    q: frage.frage,
    a: frage.antworten,
    c: frage.richtigeAntworten,
    e: frage.erklaerung
})).sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
