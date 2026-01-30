# Étape 1 — Mise en place de Kafka pour le flux de données de vols

## Objectif
Cette première étape du projet consiste à mettre en place une infrastructure de streaming basée sur **Apache Kafka** et **Zookeeper**, afin de simuler un flux de données issu d’un dataset de vols.  
Les données sont produites et consommées en continu, simulant ainsi un scénario de traitement distribué en temps réel.

---

## Environnement mis en place
Deux services sont déployés via **Docker Compose** :  
- **Zookeeper** : service de coordination du cluster Kafka.  
- **Kafka Broker** : gère le topic `flights`, sur lequel transitent les messages produits et consommés.  

Les échanges se font localement sur les ports `2181` (Zookeeper) et `9092` (Kafka).

---

## Producteur
Le producteur lit un fichier CSV contenant des données de vols (`test.csv`) et envoie chaque ligne sous forme de message JSON vers le topic **`flights`**.  
L’envoi est réalisé à intervalles réguliers afin de simuler un flux de données continu.  
Cet intervalle (actuellement de 5 secondes) peut être modifié pour **tester la scalabilité** du système dans les prochaines étapes du projet.

---

## Consommateur
Le consommateur se connecte au broker Kafka, écoute le topic `flights`, et affiche les messages reçus au fur et à mesure.  
À ce stade, il sert à **vérifier le bon fonctionnement du flux de données**.  
Dans les prochaines étapes, il sera remplacé par un **consumer Dask** chargé de traiter les données distribuées.

---

## Dataset utilisé
Le dataset correspond à un sous-ensemble du jeu de données public sur les **vols commerciaux américains (1987–2008)**.  
Chaque enregistrement représente un vol, et contient **29 attributs** décrivant ses caractéristiques et retards éventuels.

| N° | Nom | Description |
|----|-----|-------------|
| 1 | Year | 1987–2008 |
| 2 | Month | 1–12 |
| 3 | DayofMonth | 1–31 |
| 4 | DayOfWeek | 1 (Lundi) – 7 (Dimanche) |
| 5 | DepTime | Heure réelle de départ (local, hhmm) |
| 6 | CRSDepTime | Heure prévue de départ (local, hhmm) |
| 7 | ArrTime | Heure réelle d’arrivée (local, hhmm) |
| 8 | CRSArrTime | Heure prévue d’arrivée (local, hhmm) |
| 9 | UniqueCarrier | Code unique de la compagnie aérienne |
| 10 | FlightNum | Numéro de vol |
| 11 | TailNum | Numéro de queue de l’avion |
| 12 | ActualElapsedTime | Durée réelle du vol (minutes) |
| 13 | CRSElapsedTime | Durée prévue du vol (minutes) |
| 14 | AirTime | Temps passé en vol (minutes) |
| 15 | ArrDelay | Retard à l’arrivée (minutes) |
| 16 | DepDelay | Retard au départ (minutes) |
| 17 | Origin | Code IATA de l’aéroport d’origine |
| 18 | Dest | Code IATA de destination |
| 19 | Distance | Distance du vol (miles) |
| 20 | TaxiIn | Durée de roulage à l’arrivée (minutes) |
| 21 | TaxiOut | Durée de roulage au départ (minutes) |
| 22 | Cancelled | Vol annulé (1 = oui, 0 = non) |
| 23 | CancellationCode | Raison d’annulation (A = compagnie, B = météo, C = NAS, D = sécurité) |
| 24 | Diverted | Vol détourné (1 = oui, 0 = non) |
| 25 | CarrierDelay | Retard dû à la compagnie (minutes) |
| 26 | WeatherDelay | Retard dû à la météo (minutes) |
| 27 | NASDelay | Retard dû au système aérien (minutes) |
| 28 | SecurityDelay | Retard dû à la sécurité (minutes) |
| 29 | LateAircraftDelay | Retard dû à l’avion précédent (minutes) |

---

## Exécution du projet

1. **Lancer Kafka et Zookeeper**
```bash
docker-compose up -d
```

2. **Vérifier les conteneurs actifs**
```bash
docker ps
```

3. **Installer les dépendances Python**
```bash
pip install kafka-python pandas
```

4. **Démarrer le consommateur**
```bash
python consumer.py
```

5. **Lancer le producteur**
```bash
python producer.py
```

Les messages produits à partir du fichier CSV sont alors transmis via Kafka et affichés par le consommateur à intervalles réguliers.