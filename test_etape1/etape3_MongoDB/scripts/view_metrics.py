"""
===========================================================
Visualisation des données MongoDB (compteurs bruts)
-----------------------------------------------------------
Affiche les documents existants sans agrégation.
===========================================================
"""

import os
import sys
from pymongo import MongoClient
from pprint import pprint

#  Ajout du dossier parent pour retrouver config/
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from config.settings import MONGO_URI, MONGO_DB


def main():
    client = MongoClient(MONGO_URI)
    db = client[MONGO_DB]

    print("\n📂 Base :", MONGO_DB)
    print("=" * 60)

    collections = [
        "stats_global",
        "cancellations",
        "day_of_week",
        "carriers",
        "routes",
        "airports_monthly",
    ]

    for name in collections:
        print(f"\n📊 Collection : {name}")
        print("—" * 60)
        count = db[name].count_documents({})
        print(f"Nombre de documents : {count}")
        for doc in db[name].find().limit(10):
            pprint(doc)

    client.close()
    print("\n✅ Fin de la visualisation.\n")


if __name__ == "__main__":
    main()
