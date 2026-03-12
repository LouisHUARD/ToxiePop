export class InputManager {
    private keys: string[] = [];

    constructor() {
        window.addEventListener('keydown', (e) => {
            if (this.keys.indexOf(e.key) === -1) {
                this.keys.push(e.key);
            }
        });

        window.addEventListener('keyup', (e) => {
            const index = this.keys.indexOf(e.key);
            if (index !== -1) {
                this.keys.splice(index, 1);
            }
        });
    }

    private isPressed(keyName: string): boolean {
        return this.keys.indexOf(keyName) !== -1;
    }

    public getInputs() {
        let vx = 0;
        let vy = 0;

        if (this.isPressed('ArrowUp') || this.isPressed('z') || this.isPressed('Z')) vy = -1;
        if (this.isPressed('ArrowDown') || this.isPressed('s') || this.isPressed('S')) vy = 1;
        if (this.isPressed('ArrowLeft') || this.isPressed('q') || this.isPressed('Q')) vx = -1;
        if (this.isPressed('ArrowRight') || this.isPressed('d') || this.isPressed('D')) vx = 1;

        return {
            vx: vx,
            vy: vy,
            shooting: this.isPressed(' ') 
        };
    }
}