import { navigateTo } from './router.ts';
import type { Socket } from 'socket.io-client';
import type { ClientToServerEvents, ServerToClientEvents } from '../../common/fr/univlille/jsae/EventTypes.ts';

export class UIManager {
    static globalPseudo = 'JOUEUR 1';
    static globalCharIndex = 0;
    static isPlaying = false;
    static hasSpawned = false;
    static characters = ['/image/perso1.png', '/image/perso2.png', '/image/perso3.png'];

    static animateAndNavigate(buttonElement: HTMLElement, viewId: string, callback: Function | null = null) {
        buttonElement.classList.add('bubble-explode');
        buttonElement.blur(); 
        setTimeout(() => {
            if (viewId === 'view-game' && !this.isPlaying) return; 
            navigateTo(viewId);
            buttonElement.classList.remove('bubble-explode');
            if (callback) callback();
        }, 300);
    }

    static getSelectedDifficulty(): 'easy' | 'medium' | 'hard' {
        const select = document.getElementById('difficulty-select') as HTMLSelectElement;
        return (select?.value as 'easy' | 'medium' | 'hard') || 'medium';
    }

    static updateCharImage() {
        const charDisplayLogin = document.getElementById('character-display-login') as HTMLImageElement;
        const charDisplayProfil = document.getElementById('character-display-profil') as HTMLImageElement;
        if (charDisplayLogin) charDisplayLogin.src = this.characters[this.globalCharIndex];
        if (charDisplayProfil) charDisplayProfil.src = this.characters[this.globalCharIndex];
    }

    static setupCharacterSlider(nextBtnId: string, prevBtnId: string) {
        document.getElementById(nextBtnId)?.addEventListener('click', () => {
            this.globalCharIndex = (this.globalCharIndex + 1) % this.characters.length;
            this.updateCharImage();
        });
        document.getElementById(prevBtnId)?.addEventListener('click', () => {
            this.globalCharIndex = (this.globalCharIndex - 1 + this.characters.length) % this.characters.length;
            this.updateCharImage();
        });
    }

    static initEvents(socket: Socket<ServerToClientEvents, ClientToServerEvents>) {
        const inputPseudo = document.getElementById('pseudo-input') as HTMLInputElement;
        const profilPseudoInput = document.getElementById('profil-pseudo-input') as HTMLInputElement;

        this.setupCharacterSlider('btn-next-login', 'btn-prev-login');
        this.setupCharacterSlider('btn-next-profil', 'btn-prev-profil');

        document.getElementById('btn-continue')?.addEventListener('click', e => {
            if (inputPseudo.value.trim() !== '') this.globalPseudo = inputPseudo.value;
            this.animateAndNavigate(e.currentTarget as HTMLElement, 'view-accueil');
        });

        document.getElementById('btn-profil')?.addEventListener('click', e => {
            profilPseudoInput.value = this.globalPseudo;
            this.animateAndNavigate(e.currentTarget as HTMLElement, 'view-profil');
        });

        document.getElementById('btn-profile-menu')?.addEventListener('click', e => {
            if (profilPseudoInput.value.trim() !== '') this.globalPseudo = profilPseudoInput.value;
            this.animateAndNavigate(e.currentTarget as HTMLElement, 'view-accueil');
        });

        document.getElementById('btn-solo')?.addEventListener('click', e => {
            this.isPlaying = true;
            this.hasSpawned = false;
            socket.emit('requestJoiningGame', this.globalPseudo, 'perso' + this.globalCharIndex, this.getSelectedDifficulty());
            this.animateAndNavigate(e.currentTarget as HTMLElement, 'view-game');
        });

        document.getElementById('btn-multi')?.addEventListener('click', e => {
            socket.emit('requestRooms');
            this.animateAndNavigate(e.currentTarget as HTMLElement, 'view-multi');
        });

        document.getElementById('btn-menu-from-multi')?.addEventListener('click', e => {
            this.animateAndNavigate(e.currentTarget as HTMLElement, 'view-accueil');
        });

        document.getElementById('btn-create-room')?.addEventListener('click', e => {
            const max = prompt('Combien de joueurs maximum ?', '4');
            if (max) {
                this.isPlaying = true;
                this.hasSpawned = false;
                socket.emit('createRoom', this.globalPseudo, 'perso' + this.globalCharIndex, parseInt(max), this.getSelectedDifficulty());
                this.animateAndNavigate(e.currentTarget as HTMLElement, 'view-game');
            }
        });

        document.getElementById('btn-replay')?.addEventListener('click', e => {
            this.isPlaying = true;
            this.hasSpawned = false;
            socket.emit('restartGame', this.globalPseudo, 'perso' + this.globalCharIndex);
            this.animateAndNavigate(e.currentTarget as HTMLElement, 'view-game');
        });

        document.getElementById('btn-menu-from-game')?.addEventListener('click', e => {
            this.isPlaying = false;
            socket.emit('leaveGame');
            this.animateAndNavigate(e.currentTarget as HTMLElement, 'view-accueil');
        });

        document.querySelector('#btn-go-settings')?.addEventListener('click', e => {
            this.isPlaying = false;
            this.animateAndNavigate(e.currentTarget as HTMLElement, 'view-settings');
        });

        document.getElementById('btn-go-credits')?.addEventListener('click', e => {
            this.animateAndNavigate(e.currentTarget as HTMLElement, 'view-credits');
        });

        document.getElementById('btn-menu-from-credits')?.addEventListener('click', e => {
            this.animateAndNavigate(e.currentTarget as HTMLElement, 'view-accueil');
        });

        document.getElementById('btn-go-leaderboard')?.addEventListener('click', e => {
            socket.emit('requestFullLeaderboard', 'all');
            
            document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
            document.getElementById('btn-tab-all')?.classList.add('active');
            
            // On y va !
            this.animateAndNavigate(e.currentTarget as HTMLElement, 'view-leaderboard');
        });

        document.getElementById('btn-menu-from-leaderboard')?.addEventListener('click', e => {
            this.animateAndNavigate(e.currentTarget as HTMLElement, 'view-accueil');
        });

        const btnContinuePause = document.getElementById('btn-continue-pause') as HTMLButtonElement;
        const pauseView = document.getElementById('view-pause');

        btnContinuePause?.addEventListener('click', () => {
            socket.emit('requestContinue');
            btnContinuePause.innerText = 'En attente des autres...';
            btnContinuePause.disabled = true;
        });

        document.getElementById('btn-leave-pause')?.addEventListener('click', e => {
            if (pauseView) pauseView.style.display = 'none';
            this.isPlaying = false; // On n'oublie pas le this.
            socket.emit('leaveGame');
            this.animateAndNavigate(e.currentTarget as HTMLElement, 'view-accueil');
        });
    }
}