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
