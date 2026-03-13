export let map = new Map<string, HTMLImageElement>(); 

function loadImageStart() {
	const perso1 = new Image();
    perso1.src = '/images/monster.png';
    map.set("perso1",perso1);

    const perso2 = new Image();
    perso1.src = '/images/monster.png';
    map.set("perso1",perso1);

    const perso3 = new Image();
    perso1.src = '/images/monster.png';
    map.set("perso1",perso1);
}