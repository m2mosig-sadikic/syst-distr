SHELL := /bin/bash

MINIKUBE_CPUS ?= 4
MINIKUBE_MEM  ?= 8192

BACKEND_IMAGE   ?= backend:latest
FRONTEND_IMAGE  ?= frontend:latest
PRODUCER_IMAGE ?= producer:latest
CONSUMER_IMAGE ?= consumer:latest
DB_INIT_IMAGE ?= db_init:latest

BACKEND_DIR ?= "./backend"
FRONTEND_DIR    ?= "./frontend/Flight Analyser-Frontend"
PRODUCER_DIR ?= "./test_etape1/etape1_Kafka"
CONSUMER_DIR ?= "./test_etape1/etape2_Dask"
DB_INIT_DIR ?= "./test_etape1/etape3_MongoDB"

NAMESPACE ?= flight-analyser
K8S_DIR   ?= k8s

.PHONY: help start start-minikube build-images build-backend build-frontend minikube-load deploy undeploy stop-minikube delete-minikube clean status port-forward logs stop

help:
	@echo "Usage:"
	@echo "  make start           # start minikube, build images, load and deploy" #and port-forward"
	@echo "  make stop            # undeploy stop minikube"
	@echo "  make start-minikube  # start minikube"
	@echo "  make build-images    # build backend and frontend docker images"
	@echo "  make minikube-load   # load images into minikube"
	@echo "  make deploy          # kubectl apply -n $(NAMESPACE) -f $(K8S_DIR)/"
	@echo "  make undeploy        # kubectl delete -f $(K8S_DIR)/ (and delete namespace)"
	@echo "  make clean           # undeploy + stop + delete minikube + remove local images"
	@echo "  make status          # kubectl get all -n $(NAMESPACE)"
	@echo "  make port-forward    # forward frontend svc to localhost:3000"
	@echo "  make logs            # follow backend logs (adjust selector if needed)"

start: start-minikube build-images minikube-load deploy status #port-forward

stop: undeploy stop-minikube 

resume: start-minikube deploy

start-minikube:
	@echo "[Make] Starting minikube..."
	minikube start --cpus=$(MINIKUBE_CPUS) --memory=$(MINIKUBE_MEM) --driver=docker

build-backend:
	@echo "[Make] Building backend image: $(BACKEND_IMAGE)"
	docker build -t $(BACKEND_IMAGE) ./backend

build-frontend:
	@echo "[Make] Building frontend image: $(FRONTEND_IMAGE)"
	docker build -t $(FRONTEND_IMAGE) $(FRONTEND_DIR)

build-producer:
	@echo "[Make] Building producer image: $(PRODUCER_IMAGE)"
	docker build -t $(PRODUCER_IMAGE) $(PRODUCER_DIR)

build-consumer:
	@echo "[Make] Building consumer image: $(CONSUMER_IMAGE)"
	docker build -t $(CONSUMER_IMAGE) $(CONSUMER_DIR)

build-db-init:
	@echo "[Make] Building db_init image: $(DB_INIT_IMAGE)"
	docker build -t $(DB_INIT_IMAGE) $(DB_INIT_DIR)

build-images: build-backend build-frontend build-producer build-consumer build-db-init

minikube-load:
	@echo "[Make] Loading images into minikube..."
	minikube image load $(BACKEND_IMAGE) || true
	minikube image load $(FRONTEND_IMAGE) || true
	minikube image load $(PRODUCER_IMAGE) || true
	minikube image load $(CONSUMER_IMAGE) || true
	minikube image load $(DB_INIT_IMAGE) || true

deploy:
	@echo "[Make] Applying k8s manifests in namespace $(NAMESPACE)..."
	kubectl apply -f $(K8S_DIR)/namespace.yaml || true
	kubectl apply -n $(NAMESPACE) -f $(K8S_DIR)

undeploy:
	@echo "[Make] Deleting k8s resources..."
	kubectl -n $(NAMESPACE) delete -f $(K8S_DIR)/ --ignore-not-found || true
	kubectl delete ns $(NAMESPACE) --ignore-not-found || true

stop-minikube:
	@echo "[Make] Stopping minikube..."
	minikube stop || true

delete-minikube:
	@echo "[Make] Deleting minikube..."
	minikube delete --all || true

clean: undeploy stop-minikube delete-minikube
	@echo "[Make] Removing local images..."
	docker image rm -f $(BACKEND_IMAGE) $(FRONTEND_IMAGE) $(PRODUCER_IMAGE) $(CONSUMER_IMAGE) $(DB_INIT_IMAGE) || true

status:
	kubectl -n $(NAMESPACE) get all || true

port-forward:
	@echo "[Make] Waiting for frontend pod to be ready (120s)..."
	# wait for at least one frontend pod to be ready, then port-forward; tolerate failure so make doesn't abort
	kubectl -n $(NAMESPACE) wait --for=condition=ready pod -l app=frontend --timeout=120s >/dev/null 2>&1 || true
	@echo "[Make] Port-forwarding frontend svc to localhost:3000 (will keep running until you stop it)..."
	-kubectl -n $(NAMESPACE) port-forward svc/frontend-service 3000:3000 &


	@echo "[Make] Waiting for prometheus pod to be ready (120s)..."
	# wait for at least one prometheus pod to be ready, then port-forward; tolerate failure so make doesn't abort
	kubectl -n $(NAMESPACE) wait --for=condition=ready pod -l app=prometheus --timeout=120s >/dev/null 2>&1 || true
	@echo "[Make] Port-forwarding prometheus svc to localhost:9090 (will keep running until you stop it)..."
	-kubectl -n $(NAMESPACE) port-forward svc/prometheus 9090:9090 &
	
	
	@echo "[Make] Waiting for grafana pod to be ready (120s)..."
	# wait for at least one grafana pod to be ready, then port-forward; tolerate failure so make doesn't abort
	kubectl -n $(NAMESPACE) wait --for=condition=ready pod -l app=grafana --timeout=120s >/dev/null 2>&1 || true
	@echo "[Make] Port-forwarding grafana svc to localhost:4000 (will keep running until you stop it)..."
	-kubectl -n $(NAMESPACE) port-forward svc/grafana 4000:4000 &

logs:
	@echo "[Make] Following logs dask (consumer)"
	kubectl -n $(NAMESPACE) logs -l app=consumer -f || true