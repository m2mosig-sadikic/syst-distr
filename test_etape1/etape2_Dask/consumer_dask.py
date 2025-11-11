"""
===========================================================
Consumer Dask – Orchestration principale
-----------------------------------------------------------
Lit les messages Kafka par batch, exécute les traitements
Dask distribués (métriques) et stocke les résultats dans MongoDB.
===========================================================
"""

import signal
import time
import pandas as pd
import dask.dataframe as dd

from core.kafka_client import KafkaClient
from core.dask_cluster import DaskClusterManager
from storage.db_client import MongoDBClient
from config.settings import KAFKA_BATCH_TIMEOUT, VERBOSE_BATCH_OUTPUT,KAFKA_BATCH_SIZE
from core.logger import get_logger

# === Import des métriques ===
from processing.metrics_globales import compute_metrics_global
from processing.metrics_cancellations import compute_metrics_cancellations
from processing.metrics_dayofweek import compute_metrics_dayofweek
from processing.metrics_routes import compute_metrics_routes
from processing.metrics_carriers import compute_metrics_carriers
from processing.metrics_airports import compute_metrics_airports

logger = get_logger("ConsumerDask")

# ===========================================================
#  Gestion des interruptions
# ===========================================================
running = True

def signal_handler(sig, frame):
    global running
    logger.warning("🛑 Interruption détectée — arrêt propre en cours...")
    running = False

signal.signal(signal.SIGINT, signal_handler)
signal.signal(signal.SIGTERM, signal_handler)

# ===========================================================
#  Fonction principale
# ===========================================================
def main():
    logger.info("🚀 Démarrage du consumer Dask...")

    kafka_client = KafkaClient()
    if not kafka_client.consumer:
        logger.error("❌ Échec d’initialisation du Kafka consumer.")
        return

    cluster_manager = DaskClusterManager()
    client = cluster_manager.start_cluster()
    if not client:
        logger.error("❌ Échec du lancement du cluster Dask.")
        kafka_client.close()
        return

    mongo_client = MongoDBClient()
    if mongo_client.db is None:
        logger.error("❌ Connexion à MongoDB échouée.")
        kafka_client.close()
        cluster_manager.close()
        return

    batch_messages = []
    last_flush_time = time.time()

    logger.info("📡 En attente de messages Kafka...")

    try:
        for message in kafka_client.consumer:
            if not running:
                break

            batch_messages.append(message.value)
            elapsed = time.time() - last_flush_time

            # Condition de flush du batch
            if len(batch_messages) >= KAFKA_BATCH_SIZE or elapsed >= KAFKA_BATCH_TIMEOUT:
                logger.info(f"📦 Batch de {len(batch_messages)} messages prêt pour traitement Dask.")

                # Conversion en Dask DataFrame
                df = pd.DataFrame(batch_messages)
                ddf = dd.from_pandas(df, npartitions=4)
                if VERBOSE_BATCH_OUTPUT:
                    logger.info(ddf.head())

                # === Calcul des métriques ===
                logger.info("⚙️ Exécution des traitements Dask sur le batch...")

                results = {
                    "globales": cluster_manager.run(compute_metrics_global, ddf),
                    "annulations": cluster_manager.run(compute_metrics_cancellations, ddf),
                    "day_of_week": cluster_manager.run(compute_metrics_dayofweek, ddf),
                    "routes": cluster_manager.run(compute_metrics_routes, ddf),
                    "carriers": cluster_manager.run(compute_metrics_carriers, ddf),
                    "airports": cluster_manager.run(compute_metrics_airports, ddf),
                }

                # === Enregistrement dans MongoDB ===
                logger.info("💾 Sauvegarde des métriques dans MongoDB...")

                if "globales" in results:
                    g = results["globales"]
                    mongo_client.update_stats_global(
                        g.get("total_flights", 0),
                        g.get("cancelled", 0),
                        g.get("delayed", 0)
                    )

                if "annulations" in results:
                    mongo_client.update_cancellations(results["annulations"])

                if "day_of_week" in results:
                    mongo_client.update_day_of_week(results["day_of_week"])

                if "routes" in results:
                    mongo_client.update_routes(results["routes"])

                if "carriers" in results:
                    mongo_client.update_carriers(results["carriers"])

                if "airports" in results:
                    mongo_client.update_airports_monthly(results["airports"])

                logger.info("✅ Sauvegarde MongoDB terminée avec succès.")

                # Réinitialiser le batch
                batch_messages = []
                last_flush_time = time.time()

        # Traitement du dernier batch avant arrêt
        if batch_messages:
            logger.info(f"⏳ Traitement final du batch restant ({len(batch_messages)} messages)...")
            df = pd.DataFrame(batch_messages)
            ddf = dd.from_pandas(df, npartitions=4)

            results = {
                "globales": cluster_manager.run(compute_metrics_global, ddf),
                "annulations": cluster_manager.run(compute_metrics_cancellations, ddf),
                "day_of_week": cluster_manager.run(compute_metrics_dayofweek, ddf),
                "routes": cluster_manager.run(compute_metrics_routes, ddf),
                "carriers": cluster_manager.run(compute_metrics_carriers, ddf),
                "airports": cluster_manager.run(compute_metrics_airports, ddf),
            }

            if "globales" in results:
                g = results["globales"]
                mongo_client.update_stats_global(
                    g.get("total_flights", 0),
                    g.get("cancelled", 0),
                    g.get("delayed", 0)
                )
            if "annulations" in results:
                mongo_client.update_cancellations(results["annulations"])
            if "day_of_week" in results:
                mongo_client.update_day_of_week(results["day_of_week"])
            if "routes" in results:
                mongo_client.update_routes(results["routes"])
            if "carriers" in results:
                mongo_client.update_carriers(results["carriers"])
            if "airports" in results:
                mongo_client.update_airports_monthly(results["airports"])

            logger.info("✅ Sauvegarde finale MongoDB réussie avant arrêt.")

    except Exception as e:
        logger.error(f"❌ Erreur inattendue dans la boucle principale : {e}")

    finally:
        kafka_client.close()
        cluster_manager.close()
        mongo_client.close()
        logger.info("✅ Consumer arrêté proprement.")

# ===========================================================
#  Point d’entrée
# ===========================================================
if __name__ == "__main__":
    main()
