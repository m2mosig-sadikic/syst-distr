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
## Get started

## update repos:

```bash
# optionnal
mkdir -p test_etape1
mkdir -p backend
mkdir -p frontend

git --work-tree=test_etape1 checkout test_etape1 -- .
git --work-tree=backend checkout backend -- .
git --work-tree=frontend checkout frontend -- .
```

## get startted with k8s local deployment

## Pre-requisites:

1. Install Minikube and kubectl if not already installed.
2. Start Minikube

### With makefile

```bash
make start
```

This will do the following steps:

1. Start Minikube with sufficient resources
2. Build and load Docker images into Minikube
3. Apply Kubernetes manifests

access the frontend:

1. Using NodePort (default manifests expose NodePort 30090):
   ```bash
   minikube ip
   ```
   Open in browser: `http://<MINIKUBE_IP>:30090`
2. Or use port-forward (works generically):
   ```bash
   make port-forward
   ```
   Then open `http://localhost:3000`

### Without makefile

1. Start Minikube (recommended for local)

```bash
# Give minikube enough resources for Dask/MongoDB/Kafka
minikube start --cpus=4 --memory=8192 --driver=docker
```

2. Prepare images

```bash
docker build -t backend:latest ./backend
docker build -t frontend:latest "./frontend/Flight Analyser-Frontend"
minikube image load backend:latest
minikube image load frontend:latest
```

3. Apply manifests

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -n flight-analyser -f k8s/
```

4. Access the frontend

- Using NodePort (default manifests expose NodePort 30090):

```bash
# If using Minikube
minikube ip # => 192.168.xxx.xxx
# Open in browser:
http://<MINIKUBE_IP>:30090
# Or use port-forward (works generically):
kubectl -n flight-analyser port-forward svc/frontend-service 3000:3000
# Then open http://localhost:3000
```
