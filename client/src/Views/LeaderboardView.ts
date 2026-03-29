import type { Socket } from 'socket.io-client';
import type { ClientToServerEvents, ServerToClientEvents, ScoreEntry } from '../../../common/fr/univlille/jsae/EventTypes.ts';

export class LeaderboardView {
    socket: Socket<ServerToClientEvents, ClientToServerEvents>;

    constructor(socket: Socket<ServerToClientEvents, ClientToServerEvents>) {
        this.socket = socket;
        this.setupListeners();
    }

    setupListeners() {
        this.socket.on('sendFullLeaderboard', (scores) => this.renderScores(scores));

        document.getElementById('btn-tab-weekly')?.addEventListener('click', () => this.loadLeaderboard('weekly', 'btn-tab-weekly'));
        document.getElementById('btn-tab-all')?.addEventListener('click', () => this.loadLeaderboard('all', 'btn-tab-all'));
        document.getElementById('btn-tab-daily')?.addEventListener('click', () => this.loadLeaderboard('daily', 'btn-tab-daily'));
    }

    loadLeaderboard(filter: 'all' | 'weekly' | 'daily', clickedBtnId: string) {
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        const activeBtn = document.getElementById(clickedBtnId);
        if (activeBtn) activeBtn.classList.add('active');
        
        this.socket.emit('requestFullLeaderboard', filter);
    }

    renderScores(scores: ScoreEntry[]) {
        const tbody = document.getElementById('leaderboard-tbody');
        if (!tbody) return;

        tbody.innerHTML = scores.map((entry: ScoreEntry, index: number) => {
            let dateStr = 'Date inconnue';

            if (entry.date) {
                // la date qu'on a dans la BDD est de format 2026-03-24 15:30:00
				// Mais nous on veut en js le format 2026-03-24T15:30:00Z c'est le format Zulu/UTC
				// Donc on remplace l'espace par T et on met Z a la fin
                const safeDate = entry.date.replace(' ', 'T') + 'Z';
                // fr-FR c'est le format francais jour/mois/année
                dateStr = new Date(safeDate).toLocaleDateString('fr-FR', {
                    day: '2-digit', month: '2-digit', year: 'numeric',
                });
            }
            // on met le toLocaleString('fr-FR') pour avoir 100 000 au lieu de 100000
            const scoreStr = entry.score.toLocaleString('fr-FR');

            return `
                <tr>
                    <td>${index + 1}</td>
                    <td>${entry.pseudo}</td>
                    <td>${scoreStr}</td>
                    <td>${dateStr}</td>
                </tr>
            `;
        }).join('');
    }
}