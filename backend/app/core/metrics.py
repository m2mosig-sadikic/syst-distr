from prometheus_client import Histogram, Counter, REGISTRY

# On vérifie si la métrique existe déjà avant de la créer (évite le crash au reload)
def get_histogram(name, documentation, buckets=(0.1, 0.5, 1.0, 1.5, 2.0, 5.0)):
    if name in REGISTRY._names_to_collectors:
        return REGISTRY._names_to_collectors[name]
    return Histogram(name, documentation, buckets=buckets)

def get_counter(name, documentation):
    if name in REGISTRY._names_to_collectors:
        return REGISTRY._names_to_collectors[name]
    return Counter(name, documentation)

# Définition des métriques SRE
PIPELINE_LATENCY = get_histogram(
    "pipeline_duration_seconds", 
    "Temps total de traitement d'une donnee de bout en bout"
)

WS_MESSAGES_TOTAL = get_counter(
    "fastapi_websocket_messages_total", 
    "Nombre total de messages recus via WS"
)

WS_ERRORS_TOTAL = get_counter(
    "fastapi_websocket_errors_total", 
    "Nombre total d'erreurs en cours de traitement WS"
)