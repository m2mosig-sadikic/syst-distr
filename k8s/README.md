# Kubernetes manifests for Flight Analyser project

This folder contains example Kubernetes manifests to deploy the local project components.

Included:

- `namespace.yaml` — Namespace `flight-analyser` to isolate resources.
- `mongodb-pvc.yaml` — A PVC example (10Gi). The `mongodb-statefulset.yaml` includes a VolumeClaimTemplate so you can keep this or omit it depending on your cluster.
- `mongodb-statefulset.yaml` — Headless Service + StatefulSet for a single-replica MongoDB.
- `kafka-deployments.yaml` — Zookeeper Deployment + Service and Kafka Deployment + Service. Kafka is deployed as a single broker (per requirements: do not scale Kafka).
- `dask-deployments.yaml` — Dask scheduler (Deployment + Service) and Dask worker Deployment (replicas configurable).
- `dask-hpa.yaml` — HPA for Dask workers (requires metrics-server in the cluster).
- `backend-deployment.yaml` — Backend Deployment + NodePort Service (replace image with your built backend image).
- `frontend-deployment.yaml` — Frontend Deployment + NodePort Service (replace image with your built frontend image).

Quick steps to use locally (minikube / kind recommended):

1. Build images for `backend` and `frontend` (and any custom images you use):

   # Example with docker

   ```bash
   docker build -t backend:latest ./backend
   docker build -t frontend:latest "./frontend/Flight Analyser-Frontend"
   ```

   # If using kind, load images into kind cluster:

   # kind load docker-image backend:latest

   # kind load docker-image frontend:latest

2. Apply manifests:

   kubectl apply -f k8s/namespace.yaml
   kubectl apply -n flight-analyser -f k8s/

3. Notes / tips:

- The Dask HPA requires `metrics-server` to be installed in the cluster.
- For production-grade Kafka/MongoDB use operators (Kafka operator, MongoDB ReplicaSet/Operator) and proper persistence and backup.
- Adjust `storageClassName`, resource limits and nodePorts to match your environment.

If you want, I can:

- adapt manifests to a specific cluster type (minikube / kind / GKE / AKS)
- create Kustomize overlays or Helm charts
- add readiness/liveness probes and resource tuning
- wire a simple Ingress for HTTP access

## Run locally with Minikube or any Kubernetes cluster

This section explains how to run the manifests locally using Minikube and gives generic steps for any Kubernetes cluster (kubectl-accessible).

Prerequisites

- Docker (or Podman)
- minikube (if using Minikube) or a running Kubernetes cluster and `kubectl` configured
- kubectl
- (optional) kind if you prefer `kind` instead of Minikube

Notes

- The Dask HPA requires a metrics provider (metrics-server) in the cluster.
- `mongodb-statefulset.yaml` uses `volumeClaimTemplates` which is the recommended approach for StatefulSets. If your cluster needs a specific `StorageClass`, edit the YAML and set `storageClassName`.

1. Start Minikube (recommended for local)

```bash
# Give minikube enough resources for Dask/MongoDB/Kafka
minikube start --cpus=4 --memory=8192 --driver=docker

# Optional: enable ingress if you want to use an Ingress instead of NodePort
minikube addons enable ingress
```

2. Prepare images

```bash
docker build -t backend:latest ./backend
docker build -t frontend:latest "./frontend/Flight Analyser-Frontend"
minikube image load backend:latest
minikube image load frontend:latest
```

3. Install metrics-server (required for HPA)

```bash
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
```

4. Apply manifests

```bash
kubectl apply -f k8s/namespace.yaml || true
kubectl apply -n flight-analyser -f k8s/
```

5. Verify resources

```bash
kubectl -n flight-analyser get pods
kubectl -n flight-analyser get deployments
kubectl -n flight-analyser get statefulsets
kubectl -n flight-analyser get svc
kubectl -n flight-analyser get hpa
```

6. Access the frontend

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

- Using Ingress (if enabled):

1. Create a simple ingress resource pointing to `frontend-service` (example):

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
   name: frontend-ingress
   namespace: flight-analyser
spec:
   rules:
      - host: flight-analyser.local
         http:
            paths:
               - path: /
                  pathType: Prefix
                  backend:
                     service:
                        name: frontend-service
                        port:
                           number: 3000
```

2. Add an entry to `/etc/hosts` mapping `flight-analyser.local` to your Minikube IP (or local host if using port-forward).

3. Troubleshooting

- Pod Pending due to PVC/storage: set `storageClassName` for your cluster or provision a PV.
- HPA not scaling: ensure `metrics-server` is installed and running.
- Image not found: ensure images are loaded into Minikube (Option A/B) or pushed to the registry and manifests reference correct image names.

8. Optional: GitLab Agent (CI ⇒ cluster integration)

If you configured GitLab Agent (`.gitlab/agents/my-agent/config.yaml`), the pipeline will deploy via the agent and you won't need to provide `KUBE_CONFIG` in CI variables. See the repo `docs/GITLAB_KUBERNETES_SETUP.md` for details.

9. Cleanup

```bash
kubectl -n flight-analyser delete -f k8s/
minikube stop
minikube delete
```

If you want, I can add a small `make` or shell script to automate these steps (`make minikube-start build-images deploy`) — veux-tu que je le crée ?
