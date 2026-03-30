# Equipe-2 : ToxiePop

Bienvenue sur ToxiePop, un jeu de tir (Shoot 'em up) multijoueur et solo en TypeScript.

Survivez a des vagues d'ennemis de plus en plus difficiles, ramassez des bonus, faites evoluer votre personnage et hissez-vous au sommet du classement. Ce projet met l'accent sur une architecture Client/Serveur robuste et le jeu en temps reel avec Socket.io.

## Diagramme de séquence



## Fonctionnalites Principales
* Multijoueur en temps reel : Creation de salons, choix de la difficulte et jeu en cooperation.
* Systeme d'evolution : Le personnage change visuellement et ameliore ses tirs (jusqu'a 6 balles simultanees) en fonction de ses points de vie.
* Bestiaire varie : Affrontez des vague de mouches, des ennemie rapide, des poissons "pompe", des tanks, et un Boss redoutable toutes les 5 vagues.
* Classement : Sauvegarde des scores via une base de donnees SQLite3 (Filtres Quotidien, Hebdomadaire, Global).
* Test Driven Development (TDD) : Moteur physique et logique metier couverts par des tests unitaires natifs a Node.js.

## Documentation detaillee

Pour faciliter la lecture, la documentation technique et fonctionnelle a ete decoupee en plusieurs rubriques. Consultez les liens ci-dessous :

1. [Installation et Lancement](./docs/INSTALL.md) : Requis, installation des dependances et demarrage.
2. [Gameplay et Regles](./docs/GAMEPLAY.md) : Controles, personnages, ennemis et objets.
3. [Architecture et Tests](./docs/ARCHITECTURE.md) : Structure du code, client/serveur et details du TDD.
4. [Retrospective et Bilan](./docs/RETROSPECTIVE.md) : Difficultes techniques, points d'amelioration et fiertes de l'equipe.
5. [Credits et Sources](./docs/CREDITS.md) : Membres de l'equipe et ressources utilisees.

---
Projet realise dans le cadre de la ressource JSAE - IUT de Lille.