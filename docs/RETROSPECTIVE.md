## Difficultés techniques

### Mouvement

Une des difficultés principales du mouvement était de savoir unifier les traitements quel que soit le mode de déplacement choisi. En effet, le mouvement souris envoie une cible à atteindre, le mouvement clavier une direction à suivre.  
Cela s'avéra plus compliqué que prévu lorsque nous avons réalisé que, lorsque socket.io faisait transiter des objets entre le client et le serveur, il ne passait que des objets littéraux, et perdait donc le polymorhpisme. Il était donc impossible de conserver la différence entre les deux types d'objets. Pendant longtemps, il a été décidé de transformer ces inputs du joueur en vecteurs vitesse directement dans le client, afin de passer au serveur uniquement la vélocité à appliquer sur le joueur.  
Cependant, dans un effort de combattre un mouvement saccadé, nous avons opté pour une refonte de ce système, repartant d'une idée initiale d'utiliser un objet littéral MovementInput, qui contiendrait une énumération permettant de distinguer le clavier de la souris. Les calculs sont donc désormais effectuer coté serveur.

Une seconde difficulté est le passage de coordonnées client à des coordonnées serveur. Ce problème n'est pas apparu immédiatement, car nous avions commencé avec un canvas à taille réduit qui partagait sa largeur et sa hauteur avec le canvas abstrait du serveur. Cependant, au passage en mode plein écran, nous avons eu des souris avec les coordonées passées par le mouvement souris. Il a été décidé, par manque de temps, de régler le problème en normalisant directement les coordonées du curseur au niveau du client.

La dernière difficulté du mouvement a été de différencier les modifications apportés au joueur par les MovementCalculator. En effet, le système de ralentissement à la souris était déjà fait avant celui côté clavier. Pour qu'il fonctionne, il était nécessaire de mettre à (0,0) la vélocité du joueur après son mouvement. Or, le mouvement clavier avait besoin d'incrémenter la vélocité, par un système d'accélération et de friction, il fallait séparer les traitements. Ainsi, le système de calcul de mouvement souris écrase la vélocité du joueur alors que le système clavier la modifie et la met à nul si celle ci est trop petite.

### Organisation 

Louis : j'ai passé trop de temps sur la théorie du mouvement, ce qui a a créé un retard dans l'évolution du jeu, et ce pour trop peu de résutat. Cette erreur était d'autant amplifiée par le manque de temps causé par les évaluations et la seconde SAE en parallèle. Après avoir discuté de mes difficultés avec le reste de l'équipe, nous avons décidé que je mette de côté mon système pour travailler sur des tâches moins complexes et revenir dessus à la fin. J'ai aussi mal géré mes tâches git, celles-ci m'aurait aidé à garder mon organisation claire et à jour.

Ilyes : J'ai dû jongler entre la création graphique et le développement de la logique côté serveur . Pour ne pas me disperser, j'ai procédé de manière itérative : je m'assurais d'abord qu'un sprite s'affichait correctement sur le client, puis je codais son comportement spécifique côté serveur, avant de l'intégrer définitivement à la boucle de jeu.

Nathan : Sur le début, j'étais plutôt coté client. Puis je me suis rapidement penché sur la partie liaisons entre le client et le serveur avec des systèmes de room, base de données... Je me suis aussi occupé du coté HTML pour creer les vues.

## Points d'amélioration 

### Mouvement

* Unifier le calcul du mouvement souris et du mouvement clavier
* Ajouter un système d'échelle qui permet une conversion sans problème des coordonnées client aux coordonnées serveur
* Stocker une sucession de vecteurs de direction au sein des monstres pour leur décrire un patttern de mouvement.
* En général, avoir un système véritablement physique, avec inertie, friction et différentes forces d'impulsion applicables à toutes les entités. Cela rendrait le jeu plus réaliste et ajouterait 

### Gameplay et Graphismes
* Ajouter davantage de frames d'animation pour rendre les déplacements et les attaques plus fluides.
* Intégrer des effets de particules (explosions des ennemies, tirs de lasers, quand on prend des dégats) pour améliorer le retour visuel et le dynamisme des combats.

## Nos fiertés 
* Nathan : Je suis assez fier d'avoir réussi à réaliser le système de room, j'ai appris énormément de choses durant ce projet que ce soit les liaisons serveur-client mais aussi coté BDD, et tout ce qui est logique. Je me suis beaucoup amélioré en tout ce qui est logique et savoir quoi et comment faire. J'aurais aimé un peu plus factorisé les codes.
Mais sinon de mon coté j'ai pu perfectionnez mon travail d'équipe.

* Ilyes : Ce dont je suis le plus fier sur ce projet, c'est clairement la partie graphique. J'ai adoré réaliser les sprites, imaginer les évolutions de Toxie et designer tous les différents monstres (la mouche, le sniper, le tank, le boss). Donner une véritable identité visuelle et voir ses propres créations pixel-art s'animer à l'écran pour attaquer les joueurs en multijoueur est extrêmement gratifiant.

* Louis : Je suis plutôt satisfait du découpage de mon code. Même si j'ai encore du mal avec la P.O.O d'éléments web (client), je pense avoir réussi à isoler les comportements dans des classes cloisonées. Ce travail m'était important notamment à cause de la perte d'informations sur les objets au passage du serveur au client. J'ai aussi eu l'opportunité de reprendre certains systèmes établis par mes collègues pour les refactoriser, ce qui m'a poussé à identifier exactement ce que je pouvais changer tout en gardant la logique initiale. Si j'avais eu plus de temps, j'aurai aimé factoriser encore plus le code, notamment main.ts et Game.ts.



---

**[🏠 ACCUEIL (README)](../README.md)** | **[🛠️ INSTALLATION](INSTALL.md)** | **[🕹️ GAMEPLAY](GAMEPLAY.md)** | **[⚙️ ARCHITECTURE](ARCHITECTURE.md)** | **[📜 CRÉDITS](CREDITS.md)** 

---