import sys, os
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.abspath(os.path.join(CURRENT_DIR, "..", ".."))
if ROOT_DIR not in sys.path:
    sys.path.append(ROOT_DIR)

sys.path.append(os.path.dirname(__file__))                  # dossier courant
sys.path.append(os.path.dirname(os.path.dirname(__file__))) # dossier parent

import pandas as pd
import dask.dataframe as dd
from metrics_cancellations import compute_metrics_cancellations

# ============================
# ⚙️ Chargement des données
# ============================
csv_path = "D:\\Projet SDTD\\etape1_Kafka\\2007.csv"

print("📂 Lecture du dataset d'exemple...")
pdf = pd.read_csv(csv_path, nrows=500)
ddf = dd.from_pandas(pdf, npartitions=4)

# ============================
# 🧮 Calcul des métriques
# ============================
print("🚀 Calcul des répartitions d’annulation (A/B/C/D)...")
results = compute_metrics_cancellations(ddf)

# ============================
# 📊 Affichage clair
# ============================
print("\n📊 Résultats obtenus :")
for cause, count in results.items():
    print(f"  • Cause {cause} : {count}")

print("\n✅ Test terminé avec succès.")
