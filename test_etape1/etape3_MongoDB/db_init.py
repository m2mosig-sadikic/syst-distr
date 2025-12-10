"""
===========================================================
Initialisation de la base MongoDB : flights
-----------------------------------------------------------
Crée les collections et insère les structures de base
===========================================================
"""

import json
from pymongo import MongoClient, ASCENDING
import os

# Connexion
MONGO_URI = os.getenv("MONGO_URI")
MONGO_DB = os.getenv("MONGO_DB")
try:
    client = MongoClient(MONGO_URI)
    db = client[MONGO_DB]
    print(f" Connecté à MongoDB — Base : {MONGO_DB}")
except Exception as e:
    print(f"❌ Erreur de connexion à MongoDB : {e}")
    exit(1)

# Données initiales
INITIAL_DATA = {
    "stats_global": {"_id": "global", "total_flights": 0, "cancelled": 0, "delayed": 0},
    "cancellations": [
        {"cause": "A", "count": 0},
        {"cause": "B", "count": 0},
        {"cause": "C", "count": 0},
        {"cause": "D", "count": 0},
    ],
    "day_of_week": [{"day": i, "count": 0} for i in range(1, 8)],
    "carriers": [],
    "routes": [],
    "airports_monthly": [],
}

def init_collections():
    for name, data in INITIAL_DATA.items():
        collection = db[name]
        if collection.estimated_document_count() == 0:
            if isinstance(data, list):
                if data:
                    collection.insert_many(data)
            else:
                collection.insert_one(data)
            print(f"📦 Collection '{name}' initialisée.")
        else:
            print(f"ℹ️ Collection '{name}' existe déjà — aucune modification.")

def create_indexes():
    db.cancellations.create_index([("cause", ASCENDING)], unique=True)
    db.day_of_week.create_index([("day", ASCENDING)], unique=True)
    db.routes.create_index([("origin", ASCENDING), ("dest", ASCENDING)], unique=True)
    db.carriers.create_index([("carrier", ASCENDING)], unique=True)
    db.airports_monthly.create_index(
        [("year", ASCENDING), ("month", ASCENDING), ("airport", ASCENDING)],
        unique=True
    )
    print("🔍 Index créés avec succès.")

if __name__ == "__main__":
    print(" Initialisation de la base MongoDB en cours...\n")
    init_collections()
    create_indexes()
    print("\n✅ Initialisation terminée avec succès.")
