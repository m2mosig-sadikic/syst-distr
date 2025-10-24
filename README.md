# SRE

Objectifs du SRE : 

- Pouvoir voir des indicateurs de charge de l'application :
    - Latence moyenne du pipeline de données
    - Charge CPU/RAM des pods
    - Nombre d'instace
    - Disponibilté du cluster

- Dans les objetifs de l'application, nous avions mis de faire une application "légère favorisant la performance", donc pouvoir voir si ces objectifs sont remplis.
    - Application favorisant la performance :\
    Mesurer la durée de traversée de la pile pour une donnée au départ de l'implémentation et s'en servir de base de mesure. En améliorant l'implémentation on pourra comparer les nouveaux temps de traversé avec ce temps de base.\
    Avoir des objectifs de performences : 95% des messages traités en <2s\
    Ajouter des mesures plus précises sur chaque étape de la pile :
        - Kafka :	Temps d’ingestion, taille des topics, lag des consumers
        - Dask : Temps moyen de tâche, utilisation CPU/RAM des workers, files d’attente
        - MongoDB : Temps moyen d’écriture/lecture, taille des collections, index usage
        - Flask API :	Latence HTTP, throughput (req/s), erreurs
        - Front (React) :	Temps de rendu moyen, temps de réponse API
        - Cluster : CPU, RAM, I/O, network par pod
        
    - Application légère :\
    Efficience de l'application : combien de ressources consomme ton système pour un certain débit.
        - CPU efficiency : CPU utilisé / message traité
        - Mémoire	: RAM moyenne par worker ou pod
        - Stockage : Espace disque utilisé par rapport au volume de données
        - Densité	: Nombre de conteneurs par noeud Kubernetes
        - Déploiement : Temps de démarrage (cold start)
        - Simplicité : Nombre de dépendances, taille de l’image Docker

## Prometheus

Avoir télécharger prometheus (https://prometheus.io/download/#prometheus)
Pour le lancer : 
```
./prometheus --config.file=./fileConfig.yml
```

## Grafana

Pour se login :

    usr : ensimagairflow
    pwd : 5d@5z!Aq4aMexd3
