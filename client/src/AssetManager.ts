//https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise


export class AssetManager {
    private static images: Map<string, HTMLImageElement> = new Map();

    public static async loadAll(): Promise<void> {
        const assets = [
            { name: 'perso0', url: '/image/perso1.png' },
            { name: 'perso1', url: '/image/perso2.png' },
            { name: 'perso2', url: '/image/perso3.png' },
            { name: 'enemy', url: '/image/monster.png' },
            { name: 'heart', url: '/image/heart.png' },
            { name: 'bullet1', url: '/image/bulletn1.png' },
            { name: 'bullet2', url: '/image/bulletn2.png' },
            { name: 'monster', url: '/image/Mechant.png' },
            { name: 'badbullet', url: '/image/badbullet.png' },
            { name: 'background', url: '/image/Sprite-0002.png' },
            { name: 'mouche', url: '/image/Mouche-animation.png' },
            { name: 'toxie', url: '/image/Bubule-animation.png' },
            { name: 'toxie_evo2', url: '/image/Bubule-Evo2.png' },
            { name: 'toxie_evo3', url: '/image/Bubule-Evo3.png' },
            { name: 'toxie2_evo2', url: '/image/Bubule2-Evo2.png' }, 
            { name: 'toxie2_evo3', url: '/image/Bubule2-Evo3.png' },
            { name: 'toxie3_evo2', url: '/image/Bubule3-Evo2.png' },
            { name: 'toxie3_evo3', url: '/image/Bubule3-Evo3.png' },
            { name: 'toxie2', url: '/image/Bubule2-animation.png' },
            { name: 'toxie3', url: '/image/Bubule3-animation.png' },
            {name: 'boss', url: '/image/prof.png' },
            ];

        const tickets = assets.map(asset => {
            return new Promise<void>((resolve) => {
                const img = new Image();
                img.src = asset.url;
                img.onload = () => {
                    this.images.set(asset.name, img);
                    resolve(); 
                };
            });
        });

        await Promise.all(tickets);
    }

    public static getImage(name: string): HTMLImageElement {
        return this.images.get(name)!;
    }
}