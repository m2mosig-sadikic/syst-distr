# Backend - Application WebSocket

## Choix technologique

Le backend est développé avec **FastAPI**.  
Nous avons choisi FastAPI plutôt que Flask car notre application repose **à 100 % sur les WebSockets**.  
FastAPI, grâce à **Starlette**, offre une excellente gestion asynchrone et un support natif des WebSockets, tout en restant léger et très performant.  

---

## Structure de l'application

L’application suit une architecture claire en trois couches : **DAO**, **Service** et **Controller**, pour séparer les responsabilités et faciliter l’évolution du projet.

### 1. DAO (Data Access Object)
- Cette couche gère les interactions avec la base de données (MongoDB).  
- Chaque DAO expose des opérations CRUD dédiées à une entité.  

### 2. Service
- Contient la logique métier.  
- Fait le lien entre les DAO et les contrôleurs.  
- Permet de centraliser les règles fonctionnelles indépendamment des routes.

### 3. Controller
- Définit les routes FastAPI et les points d’entrée WebSocket.  
- Reçoit les connexions des clients et délègue la logique au **Service** ou au **TaskManager**.  
- Gère la communication en temps réel grâce aux WebSockets.

---

## TaskManager et SocketManager

La gestion du temps réel repose sur deux composants centraux : le **TaskManager** et le **SocketManager**.

### SocketManager
- Gère toutes les connexions WebSocket actives.  
- Maintient une liste des clients connectés pour une même fonctionnalité.  
- Permet d’envoyer des messages simultanément à tous les clients d’un même groupe.

### TaskManager
- Chaque **fonctionnalité** de l’application possède son propre **TaskManager**.  
- Le **TaskManager** contient un objet **SocketManager**.  
- Lorsqu’une nouvelle connexion WebSocket est ouverte :
  1. Le client est ajouté au **SocketManager** correspondant à la fonctionnalité.  
  2. Le **TaskManager** démarre (ou maintient) une tâche asynchrone associée à cette fonctionnalité.  
  3. Cette tâche envoie **les mêmes données mises à jour à tous les clients** abonnés à la fonctionnalité concernée.
- lorsque **toutes les connexions d’une fonctionnalité sont fermées**,  
le **TaskManager** arrête automatiquement la tâche correspondante afin **d’économiser les ressources serveur** .

Ce modèle permet d’**éviter les accès redondants à la base de données** :  
les données sont récupérées une seule fois, puis diffusées à tous les clients connectés à la même fonctionnalité.  



---

## Fonctionnalités

Pour le moment, une seule fonctionnalité est implémentée : **`global_stats`**.

- Elle fournit :
  - le **nombre total de vols** ;
  - le **nombre de vols annulés** ;
  - le **nombre de vols retardés**.  
- Ces données sont extraites de la base MongoDB et diffusées en temps réel à tous les clients connectés à cette fonctionnalité.

De nouvelles fonctionnalités pourront être ajoutées facilement, chacune avec son propre couple **TaskManager / SocketManager**.

---

## Tests unitaires

- Il n'y a que des tests unitaires sur la couche **DAO** en plus d'un test globale en JS.  
- Des tests supplémentaires seront prochainement ajoutés sur les **services**, les **contrôleurs**, et les **fonctionnalités WebSocket**.
- Pour exécuter les tests unitaires :
```bash
pytest -v
```

---

## Exécution du backend

- L’application est entièrement conteneurisée et peut être exécutée via Docker Compose.
1. Construire et lancer les conteneurs
```bash
docker compose up --build -d
```

2. Arrêter les conteneurs
```bash
docker compose down
```

2. Consulter les logs
```bash
docker compose logs -f
```