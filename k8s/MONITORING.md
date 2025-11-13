# Intégration Prometheus et Grafana avec Kubernetes

## Fichiers de configuration

### 1. **prometheus-configmap.yaml**
- Configure Prometheus pour scraper les métriques
- Ajoute la découverte automatique des services Kubernetes
- Découvre automatiquement Kafka et le backend

### 2. **prometheus-deployment.yaml**
- Déploie Prometheus dans le cluster
- Crée un ServiceAccount avec les permissions RBAC nécessaires
- Expose Prometheus en tant que LoadBalancer (port 9090)

### 3. **grafana-deployment.yaml**
- Déploie Grafana dans le cluster
- Configure automatiquement Prometheus comme source de données
- Expose Grafana en tant que LoadBalancer (port 3000)

## Déploiement

### Prérequis
- Cluster Kubernetes en cours d'exécution
- `kubectl` configuré

### Installation

1. **Déployer le namespace** (si pas encore fait) :
```bash
kubectl apply -f k8s/namespace.yaml
```

2. **Déployer Prometheus** :
```bash
kubectl apply -f k8s/prometheus-configmap.yaml
kubectl apply -f k8s/prometheus-deployment.yaml
```

3. **Déployer Grafana** :
```bash
kubectl apply -f k8s/grafana-deployment.yaml
```

4. **Vérifier le déploiement** :
```bash
kubectl get pods -n flight-analyser
kubectl get services -n flight-analyser
```

## Accès aux services

### Obtenir les adresses IP externes :
```bash
kubectl get services -n flight-analyser
```

### Prometheus
- **URL** : `http://<EXTERNAL-IP>:9090`
- Accédez à Status → Targets pour vérifier que les services sont scrapés

### Grafana
- **URL** : `http://<EXTERNAL-IP>:3000`
- **Identifiants** : admin / admin
- Prometheus est pré-configuré comme source de données

## Configuration de Grafana

Une fois connecté à Grafana :

1. Allez dans **Configuration → Data Sources**
2. Vérifiez que Prometheus est connecté
3. Créez des dashboards en fonction de vos besoins

## Labels requis pour les services

Pour que Prometheus découvre automatiquement vos services, assurez-vous que :

### Pour Kafka :
```yaml
labels:
  app: kafka
ports:
  - name: metrics
    port: 9999
```

### Pour le Backend :
```yaml
labels:
  app: backend
ports:
  - name: metrics
    port: 8000
```

## Suppression

Pour supprimer les déploiements :
```bash
kubectl delete -f k8s/grafana-deployment.yaml
kubectl delete -f k8s/prometheus-deployment.yaml
kubectl delete -f k8s/prometheus-configmap.yaml
```

