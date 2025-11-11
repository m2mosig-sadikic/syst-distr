import os, sys
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.abspath(os.path.join(CURRENT_DIR, "..", ".."))
if ROOT_DIR not in sys.path:
    sys.path.append(ROOT_DIR)

sys.path.append(os.path.dirname(__file__))                  # dossier courant
sys.path.append(os.path.dirname(os.path.dirname(__file__))) # dossier parent

import pandas as pd
import dask.dataframe as dd
from metrics_globales import compute_metrics_global

# Chargement d’un petit échantillon
csv_path = "D:\\Projet SDTD\\etape1_Kafka\\2007.csv"
pdf = pd.read_csv(csv_path, nrows=500)
ddf = dd.from_pandas(pdf, npartitions=4)

# Calcul
res = compute_metrics_global(ddf)
print("\n📊 Résultats calculés :")
print(res)
