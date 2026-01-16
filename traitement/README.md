# Projet SDTD — Traitement Distribué de Données de Vols

## Objectifs du projet

Ce projet vise à construire une **chaîne complète de traitement distribué** pour analyser des données de vols commerciaux américains en **temps réel**, à travers **trois étapes principales** :

| Étape          | Technologie              | Objectif                                                                           |
| :------------- | :----------------------- | :--------------------------------------------------------------------------------- |
| **1. Kafka**   | Apache Kafka + Zookeeper | Simuler un flux de données en continu à partir d’un dataset CSV                    |
| **2. Dask**    | Dask Distributed         | Traiter les messages Kafka de manière parallèle et calculer des métriques globales |
| **3. MongoDB** | MongoDB NoSQL            | Stocker les résultats agrégés et assurer leur persistance                          |

---

---

## Dataset utilisé

Le dataset provient d’un jeu de données public sur les **vols commerciaux américains (1987–2007)**.  
Chaque ligne représente un vol, avec **29 attributs** décrivant ses caractéristiques et retards éventuels.

| N°  | Nom               | Description                                                           |
| --- | ----------------- | --------------------------------------------------------------------- |
| 1   | Year              | 1987–2008                                                             |
| 2   | Month             | 1–12                                                                  |
| 3   | DayofMonth        | 1–31                                                                  |
| 4   | DayOfWeek         | 1 (Lundi) – 7 (Dimanche)                                              |
| 5   | DepTime           | Heure réelle de départ (local, hhmm)                                  |
| 6   | CRSDepTime        | Heure prévue de départ (local, hhmm)                                  |
| 7   | ArrTime           | Heure réelle d’arrivée (local, hhmm)                                  |
| 8   | CRSArrTime        | Heure prévue d’arrivée (local, hhmm)                                  |
| 9   | UniqueCarrier     | Code unique de la compagnie aérienne                                  |
| 10  | FlightNum         | Numéro de vol                                                         |
| 11  | TailNum           | Numéro de queue de l’avion                                            |
| 12  | ActualElapsedTime | Durée réelle du vol (minutes)                                         |
| 13  | CRSElapsedTime    | Durée prévue du vol (minutes)                                         |
| 14  | AirTime           | Temps passé en vol (minutes)                                          |
| 15  | ArrDelay          | Retard à l’arrivée (minutes)                                          |
| 16  | DepDelay          | Retard au départ (minutes)                                            |
| 17  | Origin            | Code IATA de l’aéroport d’origine                                     |
| 18  | Dest              | Code IATA de destination                                              |
| 19  | Distance          | Distance du vol (miles)                                               |
| 20  | TaxiIn            | Durée de roulage à l’arrivée (minutes)                                |
| 21  | TaxiOut           | Durée de roulage au départ (minutes)                                  |
| 22  | Cancelled         | Vol annulé (1 = oui, 0 = non)                                         |
| 23  | CancellationCode  | Raison d’annulation (A = compagnie, B = météo, C = NAS, D = sécurité) |
| 24  | Diverted          | Vol détourné (1 = oui, 0 = non)                                       |
| 25  | CarrierDelay      | Retard dû à la compagnie (minutes)                                    |
| 26  | WeatherDelay      | Retard dû à la météo (minutes)                                        |
| 27  | NASDelay          | Retard dû au système aérien (minutes)                                 |
| 28  | SecurityDelay     | Retard dû à la sécurité (minutes)                                     |
| 29  | LateAircraftDelay | Retard dû à l’avion précédent (minutes)                               |

---

---

## Étape 1 — Kafka : Ingestion et streaming de données

### Environnement

Les services sont déployés via **Docker Compose** :

- **Zookeeper** : service de coordination du cluster Kafka
- **Kafka Broker** : gère le topic `flights`, sur lequel transitent les messages produits et consommés
- **MongoDB** : stockage des données traitées

Les échanges se font localement sur les ports :

- `2181` → Zookeeper
- `9092` → Kafka Broker
- `27017`→ MongoDB

### Producteur

Le **producteur Kafka** lit de grands fichiers CSV de vols (`XXXX.csv`) et envoie les lignes sous forme de messages JSON dans le topic `flights`.

Afin d’éviter de surcharger la mémoire, le producteur **divise le dataset en chunks de 500 lignes**.  
Chaque chunk est envoyé progressivement avec un **délai de 0.5 seconde** entre deux messages, simulant ainsi un **flux de données en temps réel**.

Le producteur gère également un **offset local** (`producer_offset.txt`) qui sauvegarde la dernière ligne envoyée.  
Ainsi, en cas d’interruption ou redémarrage, l’envoi **reprend automatiquement** au bon endroit sans dupliquer les messages.

---

---

## Étape 2 — Dask : Traitement distribué et stockage dans MongoDB

### Objectif

Cette étape assure le **traitement distribué des messages Kafka** en temps réel à l’aide de **Dask**, puis la **sauvegarde des métriques calculées** dans une base **MongoDB**.

Le consommateur Dask agit comme une **orchestration centrale** :  
il regroupe les messages Kafka en _batchs_, déclenche les calculs de métriques sur le cluster Dask, puis enregistre les résultats dans MongoDB.

### Fonctionnement général

1. **Lecture du flux Kafka**  
   Le consumer Dask reçoit en continu les messages JSON produits par Kafka.  
   Les messages sont temporairement accumulés dans un **batch** (par défaut 100 messages ou selon un délai `KAFKA_BATCH_TIMEOUT`).

2. **Transformation en DataFrame distribuée**  
   Chaque batch est converti en **DataFrame Pandas**, puis en **Dask DataFrame** (`dd.from_pandas(df, npartitions=4)`) pour permettre un **traitement parallèle**.

3. **Calculs distribués des métriques**  
   Le module Dask exécute plusieurs fonctions analytiques définies dans `processing/`, notamment :

   - `compute_metrics_global` → total de vols, nombre de vols retardés / annulés
   - `compute_metrics_cancellations` → analyse des causes d’annulation (A, B, C, D)
   - `compute_metrics_dayofweek` → distribution des vols selon le jour de la semaine
   - `compute_metrics_routes` → volume de vols par route (Origin–Dest)
   - `compute_metrics_carriers` → statistiques par compagnie aérienne
   - `compute_metrics_airports` → trafic par aéroport et par mois

4. **Stockage des résultats dans MongoDB**  
   Les résultats agrégés sont ensuite envoyés vers la base MongoDB via la classe `MongoDBClient`.

---

---

## Étape 3 — MongoDB : Initialisation et stockage persistant des métriques

### Objectif

Cette dernière étape consiste à :

- **Initialiser la base MongoDB** utilisée pour stocker les résultats du traitement Dask,
- **Créer les collections et leurs index**,
- **Vérifier la persistance des métriques** issues du pipeline Kafka → Dask → MongoDB.

### Principe général

MongoDB agit comme la **couche de stockage NoSQL** du projet.  
Chaque métrique calculée par Dask est enregistrée dans une **collection dédiée** selon sa catégorie (globales, routes, compagnies, etc.).  
Les écritures se font de manière **incrémentale (`$inc`)** et avec la stratégie **`upsert`**, permettant :

- La mise à jour automatique des documents existants,
- L’ajout de nouvelles entrées sans duplication,
- Le maintien de l’historique des traitements.

### Initialisation de la base (`db_init.py`)

Le script `db_init.py` :

1. **Se connecte à MongoDB** à l’aide des paramètres de `config/settings.py`,
2. **Crée la base `flights`** si elle n’existe pas,
3. **Insère des documents de base** dans chaque collection,
4. **Met en place les index** nécessaires pour optimiser les requêtes.

#### Collections initialisées

| Collection         | Description                                      | Champ clé                                  | exemple                                                                                                     |
| ------------------ | ------------------------------------------------ | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `stats_global`     | Statistiques globales                            | `total_flights`, `cancelled`, `delayed`    | `{'_id': 'global', 'cancelled': 9, 'delayed': 620, 'total_flights': 1390}`                                  |
| `cancellations`    | Répartition des causes d’annulation              | `cause: A/B/C/D`, `count`                  | `{'_id': ObjectId('6903848b9bb02ffc824b12fe'), 'cause': 'A', 'count': 9}`                                   |
| `day_of_week`      | Nombre de vols par jour de la semaine            | `day: 1–7`, `count`                        | `{'_id': ObjectId('6903848b9bb02ffc824b12fe'), 'cause': 'A', 'count': 9}`                                   |
| `routes`           | Nombre de vols par route (origine → destination) | `origin`, `dest`,`flights`                 | `{'_id': ObjectId('690385053b587c435fea3354'),'dest': 'OAK','flights': 9,'origin': 'SNA'}`                  |
| `carriers`         | Statistiques par compagnie aérienne              | `carrier`, `cancelled`, `delayed`, `total` | `{'_id': ObjectId('690384ee3b587c435fea334b'),'cancelled': 9,'carrier': 'WN','delayed': 620,'total': 1390}` |
| `airports_monthly` | Trafic mensuel entrant par aéroport              | `year`, `month`, `airport`, `arrivals`     | `{'_id': ObjectId('690384ee3b587c435fea334d'),'airport': 'PDX','arrivals': 9,'month': 1,'year': 2007}`      |

#### Index créés automatiquement

| Collection         | Index                          |
| ------------------ | ------------------------------ |
| `cancellations`    | `("cause", ASCENDING)`         |
| `day_of_week`      | `("day", ASCENDING)`           |
| `routes`           | `("origin", "dest")`           |
| `carriers`         | `("carrier")`                  |
| `airports_monthly` | `("year", "month", "airport")` |

---

---

## Journalisation et robustesse

- Un **logger centralisé** (`core/logger.py`) trace toutes les étapes (Kafka → Dask → MongoDB).
- Le programme gère les interruptions (`SIGINT`, `SIGTERM`) pour **arrêter proprement** le flux.
- En cas d’erreur (Kafka, Dask, MongoDB), le consumer ferme les connexions de manière sécurisée.

---

---

## Exécution du projet

Depuis la racine du projet **Projet SDTD**, executez :

1. **Lancer Kafka, Zookeeper et MongoDB**

```bash
docker compose up --build -d zookeeper kafka mongo
```

2. **Vérifier les conteneurs actifs**

```bash
docker ps
```

3. **Initier la base de données _flights_**

```bash
cd etape3_MongoDB
export export MONGO_URI="mongodb://localhost:27017/"
export MONGO_DB="flights"
py db_init.py
```

4. **Démarrer le consommateur**

```bash
cd etape2_Dask
export KAFKA_BOOTSTRAP_SERVERS="localhost:9092"
export KAFKA_TOPIC="flights"
export MONGO_URI="mongodb://localhost:27017"
export MONGO_DB="flights"
python consumer_dask.py
```

5. **Lancer le producteur**

```bash
cd etape1_Kafka
export TOPIC_NAME="flights"
export BOOTSTRAP_SERVERS="kafka:9092"
python producer.py
```

### ou alors..

1. **tout lancer d'un coup**

```bash
docker compose up --build
```

2. **pour débuguer**

```bash
docker compose run --entrypoint bash <name>
```

---

---
