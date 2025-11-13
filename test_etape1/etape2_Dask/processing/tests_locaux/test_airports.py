import os, sys
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.abspath(os.path.join(CURRENT_DIR, "..", ".."))
if ROOT_DIR not in sys.path:
    sys.path.append(ROOT_DIR)

sys.path.append(os.path.dirname(__file__))
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

import pandas as pd
import dask.dataframe as dd
from metrics_airports import compute_metrics_airports

csv_path = "D:\\Projet SDTD\\etape1_Kafka\\2007.csv"
pdf = pd.read_csv(csv_path, nrows=500)
ddf = dd.from_pandas(pdf, npartitions=4)

print("🚀 Calcul du nombre de vols entrants par aéroport et par mois...")
results = compute_metrics_airports(ddf)

print(f"\n📊 {len(results)} combinaisons (année, mois, aéroport) trouvées :")
for r in results[:10]:  # afficher seulement les 10 premiers
    print(f"  • {r['airport']} ({r['year']}-{r['month']}) : {r['arrivals']} vols")

print("\n✅ Test terminé avec succès.")
