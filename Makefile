SHELL := /bin/bash

MINIKUBE_CPUS ?= 4
MINIKUBE_MEM  ?= 8192

# ima
PROJECT_ID ?= flight-analyser-365424
REGION ?= europe-west1
ZONE ?= europe-west1-b
REPO ?= flight-analyser

REGISTRY := $(REGION)-docker.pkg.dev/$(PROJECT_ID)/$(REPO)

BACKEND_IMAGE   := $(REGISTRY)/backend:latest
FRONTEND_IMAGE  := $(REGISTRY)/frontend:latest
PRODUCER_IMAGE  := $(REGISTRY)/producer:latest
CONSUMER_IMAGE  := $(REGISTRY)/consumer:latest
DB_INIT_IMAGE   := $(REGISTRY)/db_init:latest


BACKEND_DIR ?= "./backend"
FRONTEND_DIR    ?= "./frontend/Flight Analyser-Frontend"
TRAITEMENT_DIR ?= "./traitement/"
PRODUCER_DIR ?= "${TRAITEMENT_DIR}etape1_Kafka"
CONSUMER_DIR ?= "${TRAITEMENT_DIR}etape2_Dask"
DB_INIT_DIR ?= "${TRAITEMENT_DIR}etape3_MongoDB"

INFRA_DIR ?= "./infra"

NAMESPACE ?= flight-analyser
K8S_DIR   ?= k8s



# Variables Monitoring
MONITORING_NAMESPACE ?= monitoring
HELM_RELEASE_NAME    ?= monitoring-stack
K8S_SRE_DIR          ?= k8s/sre

.PHONY: help start start-minikube build-images build-backend build-frontend minikube-load deploy undeploy 	\
		stop-minikube delete-minikube clean status port-forward logs stop  \
		install-sre-tools deploy-sre port-forward-sre status-sre

help:
	@echo "Usage:"
	@echo "  make start           		# start minikube, build images, load and deploy" #and port-forward"
	@echo "  make stop            		# undeploy stop minikube"
	@echo "  make start-minikube  		# start minikube"
	@echo "  make start-server"			# start the application on gcp
	@echo "  make setup"				# connect to gcp and init terraform
	@echo "  make unsetup"				# unplug the application from gcp
	@echo "  make build-images    		# build backend and frontend docker images"
	@echo "  make push-images"			# push the images to the container registry
	@echo "  make minikube-load   		# load images into minikube"
	@echo "  make deploy          		# kubectl apply -n $(NAMESPACE) -f $(K8S_DIR)/"
	@echo "  make undeploy        		# kubectl delete -f $(K8S_DIR)/ (and delete namespace)"
	@echo "  make clean           		# undeploy + stop + delete minikube + remove local images"
	@echo "  make status          		# kubectl get all -n $(NAMESPACE)"
	@echo "  make port-forward    		# forward frontend svc to localhost:3000"
	@echo "  make logs-zookeeper		# follow zookeeper logs
	@echo "  make logs-kafka			# follow kafka logs
	@echo "  make logs-backend			# follow backend logs
	@echo "  make logs-mongodb			# follow mongodb logs
	@echo "  make logs-consumer			# follow consumer logs
	@echo "  make logs-producer			# follow producer logs
	@echo "  make logs-frontend			# follow frontend logs

start: start-minikube build-images minikube-load deploy status #port-forward

backend: start-minikube build-backend
	minikube image load $(BACKEND_IMAGE) || true

	kubectl apply -f $(K8S_DIR)/namespace.yaml || true
	kubectl apply -n $(NAMESPACE) -f $(K8S_DIR)/backend.yaml || true
	kubectl apply -n $(NAMESPACE) -f $(K8S_DIR)/db-init.yaml || true
	kubectl apply -n $(NAMESPACE) -f $(K8S_DIR)/mongodb.yaml || true

stop: undeploy stop-minikube 

resume: start-minikube deploy

start-minikube:
	@echo "[Make] Starting minikube..."
	minikube start --cpus=$(MINIKUBE_CPUS) --memory=$(MINIKUBE_MEM) --driver=docker


build-backend:
	@echo "[Make] Building backend image: $(BACKEND_IMAGE)"
	docker build -t $(BACKEND_IMAGE) $(BACKEND_DIR)

push-backend:
	docker push $(BACKEND_IMAGE)

build-frontend:
	@echo "[Make] Building frontend image: $(FRONTEND_IMAGE)"
	docker build --build-arg REACT_APP_WS_URL=ws://backend-service:8000/ws/number -t $(FRONTEND_IMAGE) $(FRONTEND_DIR)

push-frontend:
	docker push $(FRONTEND_IMAGE)

build-producer:
	@echo "[Make] Building producer image: $(PRODUCER_IMAGE)"
	docker build -t $(PRODUCER_IMAGE) $(PRODUCER_DIR)

push-producer:
	docker push $(PRODUCER_IMAGE)

build-consumer:
	@echo "[Make] Building consumer image: $(CONSUMER_IMAGE)"
	docker build -t $(CONSUMER_IMAGE) $(CONSUMER_DIR)

push-consumer:
	docker push $(CONSUMER_IMAGE)

build-db-init:
	@echo "[Make] Building db_init image: $(DB_INIT_IMAGE)"
	docker build -t $(DB_INIT_IMAGE) $(DB_INIT_DIR)

push-db-init:
	docker push $(DB_INIT_IMAGE)

build-images: build-backend build-frontend build-producer build-consumer build-db-init

connect-docker-container-regisry:
	gcloud auth print-access-token | docker login -u oauth2accesstoken --password-stdin https://europe-west1-docker.pkg.dev

push-images: connect-docker-container-regisry push-backend push-frontend push-producer push-consumer push-db-init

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

get-ip:
	@ echo "==============================="
	@ while [[ -z $$IP || $$IP == "<pending>" ]]; do \
		sleep 1; \
	 	IP=$$(kubectl get svc -n ${NAMESPACE} | grep frontend-service | awk '{print $$4}'); \
	  done;\
	  echo "go to http://$$IP/dashboard"

# test-log:
# 	echo "waiting for frontend"
# 	@bash -c '\
# 	kubectl -n flight-analyser logs -l app=frontend -f > /dev/null & \
# 	KPID=$$!; \
# 	while read -r line; do \
# 	  if echo "$$line" | grep -q "http://localhost:3000/"; then \
# 	    kill $$KPID; \
# 	    break; \
# 	  fi; \
# 	done < <(kubectl -n flight-analyser logs -l app=frontend -f) \
	'

start-server: build-images push-images deploy status get-ip
	
resume-server: deploy status get-ip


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
# 	docker image rm -f $(BACKEND_IMAGE) $(FRONTEND_IMAGE) $(PRODUCER_IMAGE) $(CONSUMER_IMAGE) $(DB_INIT_IMAGE) || true

setup:
	gcloud auth application-default login
	cd ${INFRA_DIR}; terraform init; terraform plan; terraform apply
	gcloud container clusters get-credentials flight-analyser-gke \
			--zone ${ZONE} \
  			--project ${PROJECT_ID}


unsetup:
	gcloud container clusters delete flight-analyser-gke --zone ${ZONE} --project ${PROJECT_ID}


status:
	kubectl -n $(NAMESPACE) get all || true

port-forward:
	@echo "[Make] Waiting for frontend pod to be ready (120s)..."
	# wait for at least one frontend pod to be ready, then port-forward; tolerate failure so make doesn't abort
	kubectl -n $(NAMESPACE) wait --for=condition=ready pod -l app=frontend --timeout=120s >/dev/null 2>&1 || true
	@echo "[Make] Port-forwarding frontend svc to localhost:3000 (will keep running until you stop it)..."
	kubectl -n $(NAMESPACE) port-forward service/frontend-service 3000:80

logs-zookeeper:
	@echo "[Make] Following logs dask (consumer)"
	kubectl -n $(NAMESPACE) logs -l app=zookeeper -f || true

logs-kafka:
	@echo "[Make] Following logs dask (consumer)"
	kubectl -n $(NAMESPACE) logs -l app=kafka -f || true

logs-backend:
	@echo "[Make] Following logs dask (consumer)"
	kubectl -n $(NAMESPACE) logs -l app=backend -f || true

logs-mongodb:
	@echo "[Make] Following logs dask (consumer)"
	kubectl -n $(NAMESPACE) logs -l app=mongodb -f || true

logs-consumer:
	@echo "[Make] Following logs dask (consumer)"
	kubectl -n $(NAMESPACE) logs -l app=consumer -f || true

logs-producer:
	@echo "[Make] Following logs dask (consumer)"
	kubectl -n $(NAMESPACE) logs -l app=producer -f || true

logs-frontend:
	@echo "[Make] Following logs dask (consumer)"
	kubectl -n $(NAMESPACE) logs -l app=frontend -f || true
# 	kubectl -n flight-analyser logs -l app=backend -f || true

# kubectl -n flight-analyser logs -l app=frontend -f | while read -r line; do if [ -n "$(echo $line | grep http://localhost:3000/)" ]; then echo "0"; fi; done


# kubectl -n flight-analyser logs -l app=frontend -f | while read -r line; do if [ -n "$(echo $line | grep http://localhost:3000/)" ]; then echo "0"; fi; done



# SRE =======================================================================================

.PHONY: install-sre-tools deploy-sre undeploy-sre port-forward-sre status-sre start-server-sre resume-server-sre start-all-sre stop-all-sre

# Installation de Helm et ajout du repo
install-sre-tools:
	@echo "[Make] Adding Prometheus Helm repo..."
	helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
	helm repo update

# Déploiement de la stack Prometheus/Grafana + Exporters
deploy-sre: install-sre-tools
	@echo "[Make] Deploying SRE Stack (Prometheus + Grafana)..."
	helm upgrade --install $(HELM_RELEASE_NAME) prometheus-community/kube-prometheus-stack \
		--namespace $(MONITORING_NAMESPACE) \
		--create-namespace \
		--set prometheus.prometheusSpec.serviceMonitorSelectorNilUsesHelmValues=false \
		--set grafana.adminPassword=admin \
		--set prometheus.prometheusSpec.resources.requests.cpu=50m \
		--set prometheus.prometheusSpec.resources.requests.memory=256Mi \
		--set prometheus.prometheusSpec.resources.limits.memory=512Mi \
		--set grafana.persistence.enabled=true \
		--set grafana.persistence.storageClassName=standard \
		--set grafana.persistence.size=2Gi
	@echo "[Make] Applying Exporters and Monitors..."
	kubectl apply -f k8s/sre/ || true

# Suppression de la partie SRE
undeploy-sre:
	@echo "[Make] Deleting SRE Stack and manifests..."
	helm uninstall $(HELM_RELEASE_NAME) --namespace $(MONITORING_NAMESPACE) || true
	kubectl delete -f k8s/sre/ --ignore-not-found || true
	kubectl delete ns $(MONITORING_NAMESPACE) --ignore-not-found || true


# Port-forward pour SRE
port-forward-sre:
	@echo "[Make] Waiting for Prometheus..."
	# On attend le pod avec le label spécifique à l'opérateur
	kubectl -n monitoring wait --for=condition=ready pod -l prometheus=monitoring-stack-kube-prom-prometheus --timeout=120s || true
	kubectl -n monitoring port-forward svc/monitoring-stack-kube-prom-prometheus 9090:9090 &
	
	@echo "[Make] Waiting for Grafana..."
	kubectl -n monitoring wait --for=condition=ready pod -l app.kubernetes.io/name=grafana --timeout=120s || true
	# Le nom du service généré par Helm est monitoring-stack-grafana (port 80 par défaut)
	kubectl -n monitoring port-forward svc/monitoring-stack-grafana 4000:80 &

status-sre:
	kubectl -n $(MONITORING_NAMESPACE) get pods,svc

# Lance l'appli ET le monitoring
start-all: start deploy-sre port-forward-sre

# Build, Push, Deploy App + Deploy SRE + Port Forward
start-server-sre: build-images push-images deploy deploy-sre status status-sre get-ip port-forward-sre

# Deploy App + Deploy SRE + Port Forward (sans rebuild/push)
resume-server-sre: deploy deploy-sre status status-sre get-ip port-forward-sre

# Alias pour tout démarrer (version minikube)
start-all-sre: start deploy-sre port-forward-sre

# Arrêter tout (App + SRE)
stop-all-sre: undeploy undeploy-sre
