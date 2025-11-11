"""
===========================================================
Nettoyage complet des compteurs MongoDB
-----------------------------------------------------------
Vide toutes les collections de la base 'flights'
sans supprimer leur structure ni leurs index.
===========================================================
"""

import os
import sys
from pymongo import MongoClient

# 🔧 Ajout du dossier parent pour retrouver config/
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from config.settings import MONGO_URI, MONGO_DB


def main():
    print(f"🧹 Connexion à MongoDB ({MONGO_URI}) ...")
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

    print(f"⚙️  Base ciblée : {MONGO_DB}")
    confirm = input("⚠️  Confirmer la suppression de tous les documents ? (o/n) : ")
    if confirm.lower() != "o":
        print("❌ Opération annulée.")
        client.close()
        return

    total_deleted = 0

    for col in collections:
        if col in db.list_collection_names():
            result = db[col].delete_many({})
            print(f"🗑️  Collection '{col}' vidée ({result.deleted_count} documents supprimés).")
            total_deleted += result.deleted_count
        else:
            print(f"⚠️  Collection '{col}' introuvable — ignorée.")

    client.close()
    print(f"\n✅ Nettoyage terminé ({total_deleted} documents supprimés au total).")


if __name__ == "__main__":
    main()
