import sys, os
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.abspath(os.path.join(CURRENT_DIR, "..", ".."))
if ROOT_DIR not in sys.path:
    sys.path.append(ROOT_DIR)

sys.path.append(os.path.dirname(__file__))
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

import pandas as pd
import dask.dataframe as dd
from metrics_carriers import compute_metrics_carriers

csv_path = "D:\\Projet SDTD\\etape1_Kafka\\2007.csv"
pdf = pd.read_csv(csv_path, nrows=100000)
ddf = dd.from_pandas(pdf, npartitions=4)

print("🚀 Calcul des statistiques compagnies...")
results = compute_metrics_carriers(ddf)

print(f"\n📊 {len(results)} compagnies trouvées :")
for r in results:
    print(f"  • {r['carrier']} : total={r['total']}, annulés={r['cancelled']}, retardés={r['delayed']}")

print("\n✅ Test terminé avec succès.")
