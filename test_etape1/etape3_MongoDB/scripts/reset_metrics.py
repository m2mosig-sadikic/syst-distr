"""
===========================================================
Remise à zéro des compteurs MongoDB
-----------------------------------------------------------
Ce script conserve les documents existants mais remet
tous les compteurs numériques à 0.
===========================================================
"""

import os
import sys
from pymongo import MongoClient

#  Ajout du dossier parent pour retrouver config/
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from config.settings import MONGO_URI, MONGO_DB


def main():
    print(f"🔄 Connexion à MongoDB ({MONGO_URI}) ...")
    client = MongoClient(MONGO_URI)
    db = client[MONGO_DB]

    collections = [
        "stats_global",
        "cancellations",
        "day_of_week",
        "carriers",
        "routes",
        "airports_monthly",
    ]

    confirm = input("⚠️  Confirmer la remise à zéro de tous les compteurs ? (o/n) : ")
    if confirm.lower() != "o":
        print("❌ Opération annulée.")
        client.close()
        return

    total_updated = 0

    # ================================
    # Réinitialisation des compteurs
    # ================================
    for col in collections:
        if col not in db.list_collection_names():
            print(f"⚠️  Collection '{col}' introuvable — ignorée.")
            continue

        print(f"🔧 Réinitialisation des compteurs pour '{col}'...")

        if col == "stats_global":
            result = db[col].update_many({}, {"$set": {"total_flights": 0, "cancelled": 0, "delayed": 0}})
            total_updated += result.modified_count

        elif col == "cancellations":
            result = db[col].update_many({}, {"$set": {"count": 0}})
            total_updated += result.modified_count

        elif col == "day_of_week":
            result = db[col].update_many({}, {"$set": {"count": 0}})
            total_updated += result.modified_count

        elif col == "carriers":
            result = db[col].update_many({}, {"$set": {"total": 0, "cancelled": 0, "delayed": 0}})
            total_updated += result.modified_count

        elif col == "routes":
            result = db[col].update_many({}, {"$set": {"flights": 0}})
            total_updated += result.modified_count

        elif col == "airports_monthly":
            result = db[col].update_many({}, {"$set": {"arrivals": 0}})
            total_updated += result.modified_count

        print(f"✅  {result.modified_count} documents réinitialisés dans '{col}'.")

    client.close()
    print(f"\n🎯 Réinitialisation terminée — {total_updated} documents remis à zéro.\n")


if __name__ == "__main__":
    main()
