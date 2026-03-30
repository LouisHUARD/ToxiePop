# Installation et Lancement

Ce projet necessite Node.js (version 20 ou superieure) pour fonctionner correctement, afin de supporter Vite et le module de test natif de Node.

## 1. Prerequis
Assurez-vous de disposer de Node 20+. 

## 2. Installation des dependances
Clonez le depot, placez-vous a la racine du projet et executez :

```bash
npm i
npm install sqlite3
npm i -D @types/node
```

## 3. Lancement du jeu
Il est necessaire d'executer le serveur et le client en parallele dans deux terminaux separes.

Terminal 1 (Serveur) :
```bash
npm run server:watch
```

Terminal 2 (Client) :
```bash
npm run client:start
```

## 4. Lancement des Tests Unitaires
Le projet suit l'approche TDD. Pour executer la suite de tests unitaires :
```bash
npm run test
```

---

**[🏠 ACCUEIL (README)](../README.md)**  | **[🕹️ GAMEPLAY](GAMEPLAY.md)** | **[⚙️ ARCHITECTURE](ARCHITECTURE.md)** | **[📜 CRÉDITS](CREDITS.md)** | **[📝 RÉTROSPECTIVE](RETROSPECTIVE.md)**

---