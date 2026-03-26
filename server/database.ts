import sqlite3 from 'sqlite3';
import type { ScoreEntry } from '../common/fr/univlille/jsae/EventTypes.ts';

const db = new sqlite3.Database('./scores.db', (err) => {
    if (err) console.error('Erreur ouverture BDD:', err.message);
    else console.log('Connecté à la base de données SQLite');
});

db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS leaderboard (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            pseudo TEXT,
            score INTEGER,
            date DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
});

export function saveScore(pseudo: string, score: number) {
    if (score <= 0) return;
    const stmt = db.prepare("INSERT INTO leaderboard (pseudo, score) VALUES (?, ?)");
    stmt.run(pseudo, score);
    stmt.finalize();
    console.log(`Score sauvegardé : ${pseudo} - ${score} pts`);
}

export function getTopScores(filter: 'all' | 'weekly' | 'daily',callback: (err: Error | null, rows: ScoreEntry[]) => void) {
    let query = "SELECT pseudo, score, date FROM leaderboard ";
    
    if (filter === 'daily') {
        query += "WHERE date >= datetime('now', '-1 day') ";
    } 
    else if (filter === 'weekly') {
        query += "WHERE date >= datetime('now', '-7 days') ";
    }
    
    query += "ORDER BY score DESC LIMIT 10";
    
    db.all(query, callback);
}