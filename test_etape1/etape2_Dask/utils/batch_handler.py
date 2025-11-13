# """
# ===========================================================
# Batch Handler
# -----------------------------------------------------------
# Transforme les messages Kafka (liste de dict)
# en DataFrame Dask, et vérifie leur validité avant traitement.
# ===========================================================
# """

# import pandas as pd
# import dask.dataframe as dd
# from core.logger import get_logger
# from utils.constants import FLIGHT_COLUMNS

# logger = get_logger("BatchHandler")


# def to_dask_dataframe(messages: list) -> dd.DataFrame:
#     """
#     Convertit un batch de messages Kafka en DataFrame Dask.
#     Vérifie la cohérence des clés et types de données.
#     """
#     if not messages:
#         logger.warning("⚠️ Aucun message reçu pour ce batch.")
#         return None

#     try:
#         # Transformation en DataFrame Pandas
#         pdf = pd.DataFrame(messages)

#         # Filtrage / nettoyage minimal
#         missing_cols = [col for col in FLIGHT_COLUMNS if col not in pdf.columns]
#         if missing_cols:
#             logger.warning(f"⚠️ Colonnes manquantes : {missing_cols}")

#         # On garde uniquement les colonnes connues
#         pdf = pdf[[col for col in FLIGHT_COLUMNS if col in pdf.columns]]

#         # Conversion en Dask DataFrame (4 partitions par défaut)
#         ddf = dd.from_pandas(pdf, npartitions=4)

#         logger.info(f"📄 Batch converti en Dask DataFrame ({len(pdf)} lignes, 4 partitions).")
#         return ddf

#     except Exception as e:
#         logger.error(f"❌ Erreur lors de la conversion en Dask DataFrame : {e}")
#         return None
