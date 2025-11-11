import sys, os
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.abspath(os.path.join(CURRENT_DIR, "..", ".."))
if ROOT_DIR not in sys.path:
    sys.path.append(ROOT_DIR)
sys.path.append(os.path.dirname(__file__))
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

import pandas as pd
import dask.dataframe as dd
from metrics_routes import compute_metrics_routes

csv_path = "D:\\Projet SDTD\\etape1_Kafka\\2007.csv"
pdf = pd.read_csv(csv_path, nrows=500)
ddf = dd.from_pandas(pdf, npartitions=4)

print("🚀 Calcul des flux de vols entre aéroports (routes)...")
results = compute_metrics_routes(ddf)

print(f"\n📊 {len(results)} routes trouvées :")
for r in results[:10]:  # afficher les 10 premières
    print(f"  • {r['origin']} → {r['dest']} : {r['flights']} vols")

print("\n✅ Test terminé avec succès.")
